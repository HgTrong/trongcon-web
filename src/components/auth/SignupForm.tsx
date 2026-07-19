"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  AuthError,
  AuthField,
  AuthLink,
  AuthSelect,
  AuthShell,
  AuthSubmit,
} from "@/components/auth/AuthForm";
import { useAuth } from "@/context/AuthProvider";
import { ApiError } from "@/lib/api";

const genderOptions = [
  { value: "", label: "Prefer not to say" },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

export default function SignupForm() {
  const router = useRouter();
  const { signup, user, loading: authLoading } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/member");
    }
  }, [authLoading, user, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await signup({
        email: email.trim(),
        password,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        gender: gender || undefined,
      });
      router.push("/member");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign up failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center text-sm text-zinc-500">
        Loading…
      </div>
    );
  }

  return (
    <AuthShell
      title="CREATE ACCOUNT"
      subtitle="Free account unlocks the lookup area. Premium gym features may require membership later."
      footer={
        <>
          Already have an account? <AuthLink href="/login">Sign in</AuthLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthError message={error} />
        <div className="grid gap-4 sm:grid-cols-2">
          <AuthField
            id="first_name"
            label="First name"
            value={firstName}
            onChange={setFirstName}
            placeholder="Alex"
            autoComplete="given-name"
          />
          <AuthField
            id="last_name"
            label="Last name"
            value={lastName}
            onChange={setLastName}
            placeholder="Nguyen"
            autoComplete="family-name"
          />
        </div>
        <AuthField
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
        <AuthSelect
          id="gender"
          label="Gender"
          value={gender}
          onChange={setGender}
          options={genderOptions}
        />
        <AuthField
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="At least 6 characters"
          autoComplete="new-password"
          required
          minLength={6}
        />
        <AuthField
          id="confirm_password"
          label="Confirm password"
          type="password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Repeat password"
          autoComplete="new-password"
          required
          minLength={6}
        />
        <AuthSubmit label="Create account" loading={submitting} />
      </form>
    </AuthShell>
  );
}
