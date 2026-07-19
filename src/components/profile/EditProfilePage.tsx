"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { AuthError, AuthField, AuthSelect, AuthSubmit } from "@/components/auth/AuthForm";
import RequireAuth from "@/components/auth/RequireAuth";
import AvatarUpload from "@/components/profile/AvatarUpload";
import { useAuth } from "@/context/AuthProvider";
import { ApiError } from "@/lib/api";
import { updateProfile } from "@/lib/profile-api";

const genderOptions = [
  { value: "", label: "Prefer not to say" },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const languageOptions = [
  { value: "en", label: "English" },
  { value: "vi", label: "Vietnamese" },
];

export default function EditProfilePage() {
  const router = useRouter();
  const { user, updateUser } = useAuth();

  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState("");
  const [language, setLanguage] = useState("en");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    setEmail(user.email);
    setFirstName(user.first_name || "");
    setLastName(user.last_name || "");
    setGender(user.gender || "");
    setLanguage(user.language || "en");
  }, [user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setSubmitting(true);
    try {
      const updated = await updateProfile({
        email: email.trim(),
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        gender: gender || undefined,
        language,
      });
      updateUser(updated);
      setSuccess(true);
      setTimeout(() => router.push("/profile"), 800);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save profile.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) return null;

  return (
    <RequireAuth>
      <div className="mx-auto max-w-lg px-4 py-12 sm:px-6 sm:py-16">
        <Link
          href="/profile"
          className="text-xs font-medium uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]"
        >
          ← Back to profile
        </Link>

        <div className="mt-6 rounded-2xl border border-white/10 bg-[#111] p-6 sm:p-8">
          <h1 className="font-display text-3xl tracking-wide text-white">EDIT PROFILE</h1>
          <p className="mt-2 text-sm text-zinc-400">Update your photo, account details and preferences.</p>

          <div className="mt-8 border-b border-white/8 pb-8">
            <AvatarUpload user={user} onUpdated={updateUser} />
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <AuthError message={error} />
            {success ? (
              <p className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400">
                Saved! Redirecting…
              </p>
            ) : null}

            <AuthField
              id="email"
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              autoComplete="email"
              required
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <AuthField
                id="first_name"
                label="First name"
                value={firstName}
                onChange={setFirstName}
                autoComplete="given-name"
              />
              <AuthField
                id="last_name"
                label="Last name"
                value={lastName}
                onChange={setLastName}
                autoComplete="family-name"
              />
            </div>
            <AuthSelect
              id="gender"
              label="Gender"
              value={gender}
              onChange={setGender}
              options={genderOptions}
            />
            <AuthSelect
              id="language"
              label="Language"
              value={language}
              onChange={setLanguage}
              options={languageOptions}
            />

            <div className="flex flex-wrap gap-3 pt-2">
              <AuthSubmit label="Save changes" loading={submitting} />
              <Link
                href="/profile"
                className="inline-flex items-center rounded-md border border-white/14 px-5 py-3 text-sm font-semibold text-zinc-300 hover:border-[#da1f27]/35"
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
