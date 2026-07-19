import { apiFetch, ApiError } from "@/lib/api";
import { getStoredAuth, clearStoredAuth } from "@/lib/auth-storage";
import { siteConfig } from "@/lib/site";
import type { User } from "@/lib/auth-types";

export type ProfileUpdatePayload = {
  email?: string;
  first_name?: string;
  last_name?: string;
  gender?: string;
  language?: string;
};

export type ChangePasswordPayload = {
  current_password: string;
  new_password: string;
};

export async function fetchProfile(): Promise<User> {
  const res = await apiFetch<{ user: User }>("/user/me");
  return res.user;
}

export async function updateProfile(payload: ProfileUpdatePayload): Promise<User> {
  const res = await apiFetch<{ user: User }>("/user/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.user;
}

export async function changePassword(payload: ChangePasswordPayload): Promise<void> {
  await apiFetch<{ status: string }>("/user/change-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function uploadAvatar(file: File): Promise<User> {
  const session = getStoredAuth();
  const form = new FormData();
  form.append("file", file);

  const headers = new Headers();
  if (session?.token) {
    headers.set("Authorization", `Bearer ${session.token}`);
  }

  const res = await fetch(`${siteConfig.apiUrl}/user/avatar`, {
    method: "PUT",
    headers,
    body: form,
  });

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      clearStoredAuth();
    }
    let message = res.statusText || "Upload failed";
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      // ignore
    }
    throw new ApiError(message, res.status);
  }

  const data = (await res.json()) as { user: User };
  return data.user;
}
