"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { hasPremiumAccess } from "@/lib/user-utils";
import PremiumLockedCard from "@/components/premium/PremiumLockedCard";
import { useAuth } from "@/context/AuthProvider";
import { friendlyApiMessage, isPremiumRequiredError } from "@/lib/api";
import { fetchMemberStats, macroPct } from "@/lib/food-log-api";
import type { MemberStats } from "@/lib/food-log-types";

type Props = {
  compact?: boolean;
};

export default function MemberProgressPanel({ compact = false }: Props) {
  const { user } = useAuth();
  const premium = hasPremiumAccess(user);
  const [stats, setStats] = useState<MemberStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!premium) {
      setLocked(true);
      setStats(null);
      setError(null);
      return;
    }

    let cancelled = false;
    async function load() {
      try {
        const res = await fetchMemberStats();
        if (!cancelled) {
          setStats(res);
          setLocked(false);
          setError(null);
        }
      } catch (err) {
        if (cancelled) return;
        if (isPremiumRequiredError(err)) {
          setLocked(true);
          setError(null);
          return;
        }
        setError(friendlyApiMessage(err, "Không tải được tiến độ"));
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [premium]);

  if (locked) {
    return (
      <PremiumLockedCard
        compact={compact}
        title="Theo dõi tiến độ"
        description="Streak nhật ký ăn, mục tiêu kcal mỗi ngày và lịch sử tập mở khóa với Premium."
      />
    );
  }

  if (error) {
    return (
      <p className="rounded-xl border border-[#da1f27]/25 bg-[#da1f27]/8 px-4 py-3 text-sm text-[#ff8a90]">
        {error}
      </p>
    );
  }

  if (!stats) {
    return (
      <div className="animate-pulse rounded-2xl border border-white/8 light:border-black/10 bg-[#111] light:bg-white p-6">
        <div className="h-4 w-32 rounded bg-white/10 light:bg-black/10" />
        <div className="mt-4 h-10 w-20 rounded bg-white/10 light:bg-black/10" />
      </div>
    );
  }

  const { streak, today, goals, goals_saved: goalsSaved } = stats;
  const caloriePct = macroPct(today.calories, today.goal_calories);

  if (compact) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#111]/80 light:bg-white px-5 py-4 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Streak nhật ký</p>
          <p className="mt-1 font-display text-3xl text-white light:text-zinc-900">{streak.current}</p>
          <p className="text-xs text-zinc-600 light:text-zinc-500">
            {streak.logged_today ? "Đã ghi hôm nay" : "Ghi hôm nay để giữ streak"} · kỷ lục {streak.longest}
          </p>
        </div>
        <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#111]/80 light:bg-white px-5 py-4 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Kcal hôm nay</p>
          <p className="mt-1 font-display text-3xl text-white light:text-zinc-900">{Math.round(today.calories)}</p>
          <p className="text-xs text-zinc-600 light:text-zinc-500">
            {caloriePct}% mục tiêu {Math.round(today.goal_calories)} kcal
          </p>
        </div>
        <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#111]/80 light:bg-white px-5 py-4 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Tuần này</p>
          <p className="mt-1 font-display text-3xl text-white light:text-zinc-900">{streak.days_this_week}/7</p>
          <p className="text-xs text-zinc-600 light:text-zinc-500">ngày đã ghi nhật ký ăn</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Streak hiện tại"
          value={`${streak.current} ngày`}
          hint={streak.logged_today ? "Đã ghi hôm nay" : "Ghi một bữa để kéo dài streak"}
          accent
        />
        <StatCard label="Kỷ lục" value={`${streak.longest} ngày`} hint="Thành tích cá nhân" />
        <StatCard
          label="Tuần này"
          value={`${streak.days_this_week} / 7`}
          hint="Ngày có ít nhất một mục"
        />
        <StatCard
          label="Mục tiêu ngày"
          value={goalsSaved ? `${Math.round(goals.daily_calories)} kcal` : "Chưa đặt"}
          hint={
            goalsSaved
              ? `${Math.round(goals.daily_protein_g)}g P · ${Math.round(goals.daily_carb_g)}g C · ${Math.round(goals.daily_fat_g)}g F`
              : "Dùng máy tính TDEE để đặt mục tiêu"
          }
        />
      </div>

      <div className="rounded-2xl border border-white/10 light:border-black/10 bg-gradient-to-br from-[#141414] to-[#111] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Hôm nay</p>
            <h3 className="mt-1 font-display text-2xl text-white light:text-zinc-900">Tiến độ dinh dưỡng</h3>
            <p className="mt-1 text-sm text-zinc-500">
              {Math.round(today.calories)} / {Math.round(today.goal_calories)} kcal ·{" "}
              {Math.round(today.protein_g)} / {Math.round(today.goal_protein_g)}g đạm
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/food-log"
              className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
            >
              {streak.logged_today ? "Xem nhật ký ăn" : "Ghi một bữa"}
            </Link>
            {!goalsSaved ? (
              <Link
                href="/tools"
                className="rounded-md border border-white/14 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/35"
              >
                Đặt mục tiêu từ TDEE
              </Link>
            ) : null}
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex justify-between text-xs text-zinc-500">
            <span>Calo</span>
            <span>{caloriePct}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/8 light:bg-black/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#da1f27] to-[#ff6b72] transition-all"
              style={{ width: `${caloriePct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border px-5 py-4 ${
        accent ? "border-[#da1f27]/25 bg-[#da1f27]/8" : "border-white/8 light:border-black/10 bg-[#111]/80 light:bg-white"
      }`}
    >
      <p className="text-xs uppercase tracking-wide text-zinc-500">{label}</p>
      <p className={`mt-1 font-display text-2xl ${accent ? "text-[#ff8a90]" : "text-white light:text-zinc-900"}`}>{value}</p>
      <p className="mt-1 text-xs text-zinc-600 light:text-zinc-500">{hint}</p>
    </div>
  );
}
