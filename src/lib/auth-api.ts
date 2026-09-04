import { apiFetch } from "@/lib/api";
import type { AuthSession, LoginPayload, SignupPayload } from "@/lib/auth-types";

export async function loginUser(payload: LoginPayload): Promise<AuthSession> {
  return apiFetch<AuthSession>("/user/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function requestSignupOTP(email: string) {
  return apiFetch<{ status: string; message: string }>("/user/signup/request-otp", {
    method: "POST",
    body: JSON.stringify({ email }),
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

export async function forgotPassword(email: string) {
  return apiFetch<{ status: string; message: string }>("/user/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function verifyForgotOTP(email: string, otp: string) {
  return apiFetch<{ secret_token: string }>("/user/forgot-password/verify", {
    method: "POST",
    body: JSON.stringify({ email, otp }),
  });
}

export async function resetPassword(secretToken: string, newPassword: string) {
  return apiFetch<{ status: string }>("/user/forgot-password/reset", {
    method: "PATCH",
    body: JSON.stringify({ secret_token: secretToken, new_password: newPassword }),
  });
}
