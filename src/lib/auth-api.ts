import { apiFetch } from "@/lib/api";
import type { AuthSession, LoginPayload, SignupPayload } from "@/lib/auth-types";

export async function loginUser(payload: LoginPayload): Promise<AuthSession> {
  return apiFetch<AuthSession>("/user/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function signupUser(payload: SignupPayload): Promise<AuthSession> {
  return apiFetch<AuthSession>("/user/signup", {
    method: "POST",
    body: JSON.stringify({
      ...payload,
      language: payload.language ?? "en",
    }),
  });
}
