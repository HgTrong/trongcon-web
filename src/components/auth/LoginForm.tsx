"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  AuthError,
  AuthField,
  AuthLink,
  AuthShell,
  AuthSubmit,
} from "@/components/auth/AuthForm";
import { useAuth } from "@/context/AuthProvider";
import { friendlyApiMessage } from "@/lib/api";
import { homePathForUser, isPTUser } from "@/lib/user-utils";
import type { User } from "@/lib/auth-types";

function resolveNext(raw: string | null, user: User | null) {
  const home = homePathForUser(user);
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return home;
  // Default member hub is wrong for PTs
  if (raw === "/member" && isPTUser(user)) return home;
  return raw;
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, user, loading: authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const rawNext = searchParams.get("next");

  useEffect(() => {
    if (!authLoading && user) {
      router.replace(resolveNext(rawNext, user));
    }
  }, [authLoading, user, router, rawNext]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const session = await login({ email: email.trim(), password });
      router.push(resolveNext(rawNext, session.user));
    } catch (err) {
      setError(friendlyApiMessage(err, "Đăng nhập thất bại. Vui lòng thử lại."));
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
      title="ĐĂNG NHẬP"
      subtitle="Học viên vào không gian tập luyện. HLV vào Studio PT để quản lý nội dung & học viên."
      footer={
        <>
          Chưa có tài khoản? <AuthLink href="/signup">Đăng ký</AuthLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthError message={error} />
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
        <AuthField
          id="password"
          label="Mật khẩu"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="Mật khẩu của bạn"
          autoComplete="current-password"
          required
        />
        <div className="-mt-1 text-right">
          <AuthLink href="/forgot-password">Quên mật khẩu?</AuthLink>
        </div>
        <AuthSubmit label="Đăng nhập" loading={submitting} />
      </form>
    </AuthShell>
  );
}
