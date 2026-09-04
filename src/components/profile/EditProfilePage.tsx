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
  { value: "", label: "Không muốn tiết lộ" },
  { value: "male", label: "Nam" },
  { value: "female", label: "Nữ" },
  { value: "other", label: "Khác" },
];

const languageOptions = [
  { value: "vi", label: "Tiếng Việt" },
  { value: "en", label: "English" },
];

export default function EditProfilePage() {
  const router = useRouter();
  const { user, updateUser } = useAuth();

  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState("");
  const [language, setLanguage] = useState("vi");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    setEmail(user.email);
    setFirstName(user.first_name || "");
    setLastName(user.last_name || "");
    setGender(user.gender || "");
    setLanguage(user.language || "vi");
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
      setError(err instanceof ApiError ? err.message : "Không thể lưu hồ sơ.");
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
          ← Về hồ sơ
        </Link>

        <div className="mt-6 rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white p-6 sm:p-8">
          <h1 className="font-display text-3xl tracking-wide text-white light:text-zinc-900">SỬA HỒ SƠ</h1>
          <p className="mt-2 text-sm text-zinc-400 light:text-zinc-600">Cập nhật ảnh đại diện, thông tin tài khoản và tuỳ chọn cá nhân.</p>

          <div className="mt-8 border-b border-white/8 light:border-black/10 pb-8">
            <AvatarUpload user={user} onUpdated={updateUser} />
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <AuthError message={error} />
            {success ? (
              <p className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400">
                Đã lưu! Đang chuyển hướng…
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
                label="Tên"
                value={firstName}
                onChange={setFirstName}
                autoComplete="given-name"
              />
              <AuthField
                id="last_name"
                label="Họ"
                value={lastName}
                onChange={setLastName}
                autoComplete="family-name"
              />
            </div>
            <AuthSelect
              id="gender"
              label="Giới tính"
              value={gender}
              onChange={setGender}
              options={genderOptions}
            />
            <AuthSelect
              id="language"
              label="Ngôn ngữ"
              value={language}
              onChange={setLanguage}
              options={languageOptions}
            />

            <div className="flex flex-wrap gap-3 pt-2">
              <AuthSubmit label="Lưu thay đổi" loading={submitting} />
              <Link
                href="/profile"
                className="inline-flex items-center rounded-md border border-white/14 light:border-black/10 px-5 py-3 text-sm font-semibold text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/35"
              >
                Huỷ
              </Link>
            </div>
          </form>
        </div>
      </div>
    </RequireAuth>
  );
}
