import type { User } from "@/lib/auth-types";

export function displayName(user: Pick<User, "name" | "first_name" | "email">) {
  const name = user.name?.trim() || user.first_name?.trim();
  return name || user.email.split("@")[0];
}

export function userInitials(user: Pick<User, "name" | "first_name" | "email">) {
  const name = displayName(user);
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function isPremium(user: Pick<User, "account_type"> | null | undefined) {
  return user?.account_type === "premium";
}

export function isPTUser(user: Pick<User, "roles"> | null | undefined) {
  return (user?.roles ?? []).includes("pt");
}

/** Paid Premium or PT role — trainers never need to buy Premium. */
export function hasPremiumAccess(user: Pick<User, "account_type" | "roles"> | null | undefined) {
  return isPremium(user) || isPTUser(user);
}

/** Default landing path after login / logo home. */
export function homePathForUser(user: Pick<User, "roles"> | null | undefined) {
  return isPTUser(user) ? "/pt" : "/member";
}

export function accountLabel(accountType: string) {
  return accountType === "premium" ? "Tài khoản Premium" : "Tài khoản miễn phí";
}
