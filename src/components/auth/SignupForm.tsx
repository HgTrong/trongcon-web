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
import { friendlyApiMessage } from "@/lib/api";

const genderOptions = [
  { value: "", label: "Không muốn nêu" },
  { value: "male", label: "Nam" },
  { value: "female", label: "Nữ" },
  { value: "other", label: "Khác" },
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
      setError("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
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
      setError(friendlyApiMessage(err, "Đăng ký thất bại. Vui lòng thử lại."));
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center text-sm text-zinc-500">
        Đang tải…
      </div>
    );
  }

  return (
    <AuthShell
      title="TẠO TÀI KHOẢN"
      subtitle="Tài khoản miễn phí mở khu vực tra cứu. Một số tính năng phòng tập có thể cần thẻ hội viên."
      footer={
        <>
          Đã có tài khoản? <AuthLink href="/login">Đăng nhập</AuthLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthError message={error} />
        <div className="grid gap-4 sm:grid-cols-2">
          <AuthField
            id="first_name"
            label="Tên"
            value={firstName}
            onChange={setFirstName}
            placeholder="An"
            autoComplete="given-name"
          />
          <AuthField
            id="last_name"
            label="Họ"
            value={lastName}
            onChange={setLastName}
            placeholder="Nguyễn"
            autoComplete="family-name"
          />
        </div>
        <AuthField
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="ban@email.com"
          autoComplete="email"
          required
        />
        <AuthSelect
          id="gender"
          label="Giới tính"
          value={gender}
          onChange={setGender}
          options={genderOptions}
        />
        <AuthField
          id="password"
          label="Mật khẩu"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="Ít nhất 6 ký tự"
          autoComplete="new-password"
          required
          minLength={6}
        />
        <AuthField
          id="confirm_password"
          label="Xác nhận mật khẩu"
          type="password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Nhập lại mật khẩu"
          autoComplete="new-password"
          required
          minLength={6}
        />
        <AuthSubmit label="Tạo tài khoản" loading={submitting} />
      </form>
    </AuthShell>
  );
}
