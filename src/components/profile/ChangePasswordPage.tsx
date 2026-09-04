"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AuthError, AuthField, AuthSubmit } from "@/components/auth/AuthForm";
import RequireAuth from "@/components/auth/RequireAuth";
import { ApiError } from "@/lib/api";
import { changePassword } from "@/lib/profile-api";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => router.push("/profile"), 1200);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not change password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <RequireAuth>
      <div className="mx-auto max-w-lg px-4 py-12 sm:px-6 sm:py-16">
        <Link
          href="/profile"
          className="text-xs font-medium uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]"
        >
          ← Back to profile
        </Link>

        <div className="mt-6 rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white p-6 sm:p-8">
          <h1 className="font-display text-3xl tracking-wide text-white light:text-zinc-900">CHANGE PASSWORD</h1>
          <p className="mt-2 text-sm text-zinc-400 light:text-zinc-600">
            Use a strong password you do not reuse elsewhere.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <AuthError message={error} />
            {success ? (
              <p className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400">
                Password updated! Redirecting…
              </p>
            ) : null}

            <AuthField
              id="current_password"
              label="Current password"
              type="password"
              value={currentPassword}
              onChange={setCurrentPassword}
              autoComplete="current-password"
              required
            />
            <AuthField
              id="new_password"
              label="New password"
              type="password"
              value={newPassword}
              onChange={setNewPassword}
              autoComplete="new-password"
              required
              minLength={6}
            />
            <AuthField
              id="confirm_password"
              label="Confirm new password"
              type="password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
              required
              minLength={6}
            />

            <div className="flex flex-wrap gap-3 pt-2">
              <AuthSubmit label="Update password" loading={submitting} />
              <Link
                href="/profile"
                className="inline-flex items-center rounded-md border border-white/14 light:border-black/10 px-5 py-3 text-sm font-semibold text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/35"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </RequireAuth>
  );
}
