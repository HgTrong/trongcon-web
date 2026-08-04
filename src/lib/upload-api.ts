import { ApiError } from "@/lib/api";
import { clearStoredAuth, getStoredAuth } from "@/lib/auth-storage";
import { siteConfig } from "@/lib/site";

/** Upload an image for workouts / routines / common. Returns the public URL. */
export async function uploadUserFile(
  file: File,
  folder: "workouts" | "routines" | "common" = "workouts",
): Promise<string> {
  const session = getStoredAuth();
  const form = new FormData();
  form.append("file", file);

  const headers = new Headers();
  if (session?.token) {
    headers.set("Authorization", `Bearer ${session.token}`);
  }

  const res = await fetch(
    `${siteConfig.apiUrl}/user/upload?folder=${encodeURIComponent(folder)}`,
    { method: "POST", headers, body: form },
  );

  if (!res.ok) {
    if (res.status === 401) {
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

  const data = (await res.json()) as { url: string };
  if (!data.url) {
    throw new ApiError("Missing upload URL", res.status);
  }
  return data.url;
}
