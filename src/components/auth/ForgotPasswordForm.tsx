"use client";

import { FormEvent, useState } from "react";
import {
  AuthError,
  AuthField,
  AuthLink,
  AuthShell,
  AuthSubmit,
} from "@/components/auth/AuthForm";
import { friendlyApiMessage } from "@/lib/api";
import { forgotPassword, resetPassword, verifyForgotOTP } from "@/lib/auth-api";

type Step = "email" | "otp" | "password" | "done";

export default function ForgotPasswordForm() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [secretToken, setSecretToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onRequestCode(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      const res = await forgotPassword(email.trim());
      setInfo(res.message || "Hãy kiểm tra email để lấy mã xác minh.");
      setStep("otp");
    } catch (err) {
      setError(friendlyApiMessage(err, "Không gửi được mã."));
    } finally {
      setSubmitting(false);
    }
  }

  async function onVerify(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await verifyForgotOTP(email.trim(), otp.trim());
      setSecretToken(res.secret_token);
      setStep("password");
    } catch (err) {
      setError(friendlyApiMessage(err, "Mã không hợp lệ hoặc đã hết hạn."));
    } finally {
      setSubmitting(false);
    }
  }

  async function onReset(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }
    if (password !== confirm) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(secretToken, password);
      setStep("done");
    } catch (err) {
      setError(friendlyApiMessage(err, "Không đổi được mật khẩu."));
    } finally {
      setSubmitting(false);
    }
  }

  if (step === "done") {
    return (
      <AuthShell
        title="ĐÃ CẬP NHẬT MẬT KHẨU"
        subtitle="Bạn có thể đăng nhập bằng mật khẩu mới."
        footer={
          <>
            <AuthLink href="/login">Quay lại đăng nhập</AuthLink>
          </>
        }
      >
        <p className="text-sm text-zinc-400">Đặt lại mật khẩu thành công.</p>
        <div className="mt-6">
          <AuthLink href="/login">Đăng nhập</AuthLink>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="QUÊN MẬT KHẨU"
      subtitle={
        step === "email"
          ? "Nhập email tài khoản. Chúng tôi sẽ gửi mã OTP."
          : step === "otp"
            ? "Nhập mã 6 số từ email."
            : "Chọn mật khẩu mới."
      }
      footer={
        <>
          Nhớ lại rồi? <AuthLink href="/login">Đăng nhập</AuthLink>
        </>
      }
    >
      {step === "email" ? (
        <form onSubmit={onRequestCode} className="space-y-4">
          <AuthError message={error} />
          {info ? <p className="text-sm text-emerald-400/90">{info}</p> : null}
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
          <AuthSubmit label="Gửi mã" loading={submitting} />
        </form>
      ) : null}

      {step === "otp" ? (
        <form onSubmit={onVerify} className="space-y-4">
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
          <AuthSubmit label="Xác minh" loading={submitting} />
          <button
            type="button"
            className="text-xs text-zinc-500 underline-offset-2 hover:text-[#ff8a90] hover:underline"
            onClick={() => {
              setStep("email");
              setOtp("");
              setError(null);
            }}
          >
            Dùng email khác
          </button>
        </form>
      ) : null}

      {step === "password" ? (
        <form onSubmit={onReset} className="space-y-4">
          <AuthError message={error} />
          <AuthField
            id="password"
            label="Mật khẩu mới"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="Ít nhất 6 ký tự"
            autoComplete="new-password"
            required
            minLength={6}
          />
          <AuthField
            id="confirm"
            label="Xác nhận mật khẩu"
            type="password"
            value={confirm}
            onChange={setConfirm}
            placeholder="Nhập lại mật khẩu"
            autoComplete="new-password"
            required
            minLength={6}
          />
          <AuthSubmit label="Đặt lại mật khẩu" loading={submitting} />
        </form>
      ) : null}
    </AuthShell>
  );
}
