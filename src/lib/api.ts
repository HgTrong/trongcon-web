import { clearStoredAuth, getStoredAuth } from "@/lib/auth-storage";
import { siteConfig } from "@/lib/site";

type ApiErrorBody = {
  error?: string;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const ERROR_LABELS: Record<string, string> = {
  premium_required: "This feature requires Premium. Upgrade to unlock it.",
  unauthorized: "Please sign in to continue.",
  forbidden: "You do not have permission to do that.",
  not_found: "We could not find what you were looking for.",
};

/** Map API error codes (e.g. premium_required) to user-facing copy. */
export function friendlyApiMessage(err: unknown, fallback = "Something went wrong"): string {
  if (err instanceof ApiError) {
    const key = err.message.trim().toLowerCase();
    if (ERROR_LABELS[key]) return ERROR_LABELS[key];
    // Avoid dumping snake_case codes as-is
    if (/^[a-z0-9_]+$/.test(err.message) && err.message.includes("_")) {
      return fallback;
    }
    return err.message || fallback;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export function isPremiumRequiredError(err: unknown): boolean {
  return err instanceof ApiError && err.message === "premium_required";
}

async function parseError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as ApiErrorBody;
    if (body?.error) return body.error;
  } catch {
    // ignore
  }
  return res.statusText || "Request failed";
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const session = getStoredAuth();
  const headers = new Headers(init?.headers);
  if (!headers.has("Content-Type") && init?.body) {
    headers.set("Content-Type", "application/json");
  }
  if (session?.token) {
    headers.set("Authorization", `Bearer ${session.token}`);
  }

  const res = await fetch(`${siteConfig.apiUrl}${path}`, {
    ...init,
    headers,
  });

  if (!res.ok) {
    if (res.status === 401) {
      clearStoredAuth();
    }
    throw new ApiError(await parseError(res), res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}
