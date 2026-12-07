"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/auth/RequireAuth";
import TrainerProfilePanel from "@/components/pt/TrainerProfilePanel";
import UserAvatar from "@/components/profile/UserAvatar";
import { useAuth } from "@/context/AuthProvider";
import { useMyStatus } from "@/hooks/useMyStatus";
import { daysLeft, formatDaysLeftLabel } from "@/lib/membership-format";
import {
  accountLabel,
  displayName,
  homePathForUser,
  isPremium,
  isPTUser,
} from "@/lib/user-utils";

function formatDate(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function genderLabel(gender: string) {
  const map: Record<string, string> = {
    male: "Nam",
    female: "Nữ",
    other: "Khác",
    prefer_not_to_say: "Không muốn tiết lộ",
  };
  return map[gender] || "—";
}

function MyPackagesSummary() {
  const { loading, gym, ptPackages } = useMyStatus();

  if (loading) return <div className="h-20 animate-pulse rounded-xl bg-white/5 light:bg-black/5" />;
  if (!gym && ptPackages.length === 0) {
    return (
      <p className="text-sm text-zinc-500">
        Chưa có gói nào đang hoạt động.{" "}
        <Link href="/membership" className="text-[#ff8a90] hover:underline">
          Xem thẻ hội viên
        </Link>{" "}
        hoặc{" "}
        <Link href="/trainers" className="text-[#ff8a90] hover:underline">
          tìm HLV
        </Link>
        .
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {gym ? (
        <li className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-3">
          <div>
            <p className="text-sm font-medium text-white light:text-zinc-900">Hội viên TrongCon</p>
            <p className="text-xs text-emerald-200/80">{formatDaysLeftLabel(daysLeft(gym.end_date))}</p>
            {gym.plan_name ? (
              <p className="text-xs text-zinc-500">Gia hạn gần nhất: {gym.plan_name}</p>
            ) : null}
          </div>
          <Link href="/membership" className="text-xs font-medium text-emerald-300 hover:text-white">
            Xem QR check-in →
          </Link>
        </li>
      ) : null}
      {ptPackages.map((p) => (
        <li
          key={p.id}
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 light:border-black/10 bg-[#141414] light:bg-white px-4 py-3"
        >
          <div>
            <p className="text-sm font-medium text-white light:text-zinc-900">{p.package_title || "Gói PT"}</p>
            <p className="text-xs text-zinc-500">
              với {p.trainer_name || "HLV"} · còn {p.session_left ?? p.session_total - p.session_used}/
              {p.session_total} buổi
            </p>
          </div>
          <Link href={`/packages/${p.id}`} className="text-xs font-medium text-[#ff8a90] hover:text-white">
            Xem chi tiết →
          </Link>
        </li>
      ))}
    </ul>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-white/6 light:border-black/10 py-4 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">{label}</dt>
      <dd className="text-sm text-zinc-200 light:text-zinc-900">{value || "—"}</dd>
    </div>
  );
}

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    setSyncing(true);
    refreshProfile().finally(() => setSyncing(false));
  }, [refreshProfile]);

  if (!user) return null;

  const premium = isPremium(user);
  const pt = isPTUser(user);
  const home = homePathForUser(user);

  return (
    <RequireAuth>
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-24 top-0 h-64 w-64 rounded-full bg-[#da1f27]/15 blur-[90px]" />

        <div className="relative mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
          <Link
            href={home}
            className="text-xs font-medium uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]"
          >
            ← {pt ? "Studio PT" : "Khu hội viên"}
          </Link>

          <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white">
            <div className="bg-gradient-to-r from-[#da1f27]/20 via-[#141414] to-[#141414] light:via-white light:to-white px-6 py-8 sm:px-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <UserAvatar user={user} size="lg" />
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#ff8a90]">
                    {pt ? "Hồ sơ HLV" : "Hồ sơ của bạn"}
                  </p>
                  <h1 className="font-display text-4xl tracking-wide text-white light:text-zinc-900">
                    {displayName(user).toUpperCase()}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {pt ? (
                      <span className="rounded-full bg-[#da1f27]/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#ff8a90]">
                        Huấn luyện viên
                      </span>
                    ) : (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          premium
                            ? "bg-[#da1f27]/20 text-[#ff8a90]"
                            : "bg-white/8 light:bg-black/5 text-zinc-400 light:text-zinc-600"
                        }`}
                      >
                        {accountLabel(user.account_type)}
                      </span>
                    )}
                    {syncing ? (
                      <span className="text-xs text-zinc-600 light:text-zinc-500">Đang đồng bộ…</span>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>

            {!pt ? (
              <div className="border-b border-white/6 light:border-black/10 p-6 sm:px-8">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Gói của tôi
                </h2>
                <div className="mt-3">
                  <MyPackagesSummary />
                </div>
              </div>
            ) : (
              <div className="border-b border-white/6 light:border-black/10 p-6 sm:px-8">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Hồ sơ HLV công khai
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Thông tin hiển thị trên hồ sơ HLV — hội viên xem trước khi mua gói.
                </p>
                <div className="mt-3">
                  <TrainerProfilePanel />
                </div>
              </div>
            )}

            <div className="grid gap-0 sm:grid-cols-2">
              <div className="border-b border-white/6 light:border-black/10 p-6 sm:border-b-0 sm:border-r">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Tài khoản
                </h2>
                <dl className="mt-2">
                  <InfoRow label="Email" value={user.email} />
                  <InfoRow label="Thành viên từ" value={formatDate(user.member_since)} />
                  <InfoRow label="Đăng nhập gần nhất" value={formatDate(user.last_login)} />
                </dl>
              </div>
              <div className="p-6">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Thông tin cá nhân
                </h2>
                <dl className="mt-2">
                  <InfoRow label="Họ" value={user.last_name} />
                  <InfoRow label="Tên" value={user.first_name} />
                  <InfoRow label="Giới tính" value={genderLabel(user.gender)} />
                  <InfoRow label="Ngôn ngữ" value={user.language?.toUpperCase() || "VI"} />
                </dl>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-white/8 light:border-black/10 bg-[#0d0d0d]/50 light:bg-white/50 px-6 py-5 sm:px-8">
              <Link
                href="/profile/edit"
                className="rounded-md bg-[#da1f27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d]"
              >
                Sửa hồ sơ
              </Link>
              <Link
                href="/profile/password"
                className="rounded-md border border-white/14 light:border-black/10 px-5 py-2.5 text-sm font-semibold text-zinc-200 light:text-zinc-900 hover:border-[#da1f27]/35"
              >
                Đổi mật khẩu
              </Link>
              {!premium && !pt ? (
                <Link
                  href="/premium"
                  className="rounded-md border border-[#da1f27]/30 px-5 py-2.5 text-sm text-[#ff8a90] hover:bg-[#da1f27]/10"
                >
                  Nâng cấp Premium
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}
