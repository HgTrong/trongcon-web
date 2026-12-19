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
import { requestSignupOTP } from "@/lib/auth-api";

const genderOptions = [
  { value: "", label: "Không muốn nêu" },
  { value: "male", label: "Nam" },
  { value: "female", label: "Nữ" },
  { value: "other", label: "Khác" },
];

type Step = "info" | "otp";

export default function SignupForm() {
  const router = useRouter();
  const { signup, user, loading: authLoading } = useAuth();

  const [step, setStep] = useState<Step>("info");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/member");
    }
  }, [authLoading, user, router]);

  async function handleRequestOTP(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);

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
      const res = await requestSignupOTP(email.trim());
      setInfo(res.message || "Hãy kiểm tra email để lấy mã xác minh.");
      setStep("otp");
    } catch (err) {
      setError(friendlyApiMessage(err, "Không gửi được mã xác minh."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyAndSignup(e: FormEvent) {
    e.preventDefault();
    setError(null);

    setSubmitting(true);
    try {
      await signup({
        email: email.trim(),
        password,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        gender: gender || undefined,
        otp: otp.trim(),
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
      subtitle={
        step === "info"
          ? "Tài khoản miễn phí mở toàn bộ công cụ tra cứu. Premium mở khóa ghi buổi tập, nhật ký ăn và trợ lý AI."
          : "Nhập mã 6 số từ email để hoàn tất đăng ký."
      }
      footer={
        <>
          Đã có tài khoản? <AuthLink href="/login">Đăng nhập</AuthLink>
        </>
      }
    >
      {step === "info" ? (
        <form onSubmit={handleRequestOTP} className="space-y-4">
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
          <AuthSubmit label="Gửi mã xác minh" loading={submitting} />
        </form>
      ) : (
        <form onSubmit={handleVerifyAndSignup} className="space-y-4">
          <AuthError message={error} />
          {info ? <p className="text-sm text-emerald-400/90">{info}</p> : null}
          <p className="text-xs text-zinc-500">Đã gửi mã tới {email}</p>
          <AuthField
            id="otp"
            label="Mã xác minh"
            value={otp}
            onChange={setOtp}
            placeholder="Mã 6 số"
            autoComplete="one-time-code"
            required
          />
          <AuthSubmit label="Xác minh & tạo tài khoản" loading={submitting} />
          <button
            type="button"
            className="text-xs text-zinc-500 underline-offset-2 hover:text-[#ff8a90] hover:underline"
            onClick={() => {
              setStep("info");
              setOtp("");
              setError(null);
            }}
          >
            Sửa lại thông tin
          </button>
        </form>
      )}
    </AuthShell>
  );
}
