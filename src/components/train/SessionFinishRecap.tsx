"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { SessionItem, WorkoutSession } from "@/lib/train-types";

function setHasWork(s: { weight_kg: number | null; reps: number | null; completed: boolean }) {
  return s.weight_kg != null && s.reps != null;
}

function setVolume(sets: { weight_kg: number | null; reps: number | null; completed: boolean }[]) {
  return sets.reduce((sum, s) => {
    // Count any set with kg×reps (✓ preferred; still count if data present)
    if (!setHasWork(s)) return sum;
    if (!s.completed && s.weight_kg != null && s.reps != null) {
      // still include — Finish may have completed them after response
    }
    return sum + (s.weight_kg as number) * (s.reps as number);
  }, 0);
}

function bestSet(sets: { weight_kg: number | null; reps: number | null; completed: boolean }[]) {
  let best: { weight: number; reps: number } | null = null;
  for (const s of sets) {
    if (!setHasWork(s)) continue;
    if (
      !best ||
      (s.weight_kg as number) > best.weight ||
      ((s.weight_kg as number) === best.weight && (s.reps as number) > best.reps)
    ) {
      best = { weight: s.weight_kg as number, reps: s.reps as number };
    }
  }
  return best;
}

function pctDelta(current: number, previous: number): number | null {
  if (previous <= 0) return current > 0 ? null : null;
  return ((current - previous) / previous) * 100;
}

type ExerciseCompare = {
  name: string;
  volumeNow: number;
  volumePrev: number;
  deltaPct: number | null;
  isPr: boolean;
  headline: string;
};

function buildCompares(items: SessionItem[]): ExerciseCompare[] {
  return items
    .map((item) => {
      const volumeNow = setVolume(item.sets);
      const volumePrev = setVolume(item.previous ?? []);
      const nowBest = bestSet(item.sets);
      const prevBest = bestSet(item.previous ?? []);
      const deltaPct =
        volumePrev > 0 ? pctDelta(volumeNow, volumePrev) : volumeNow > 0 ? null : null;
      const isPr =
        Boolean(nowBest) &&
        (!prevBest ||
          nowBest!.weight > prevBest.weight ||
          (nowBest!.weight === prevBest.weight && nowBest!.reps > prevBest.reps));

      let headline = "Đã ghi nhận";
      if (!item.previous?.length) headline = "Buổi đầu theo dõi";
      else if (isPr) headline = "Mức tạ tốt nhất cá nhân";
      else if (deltaPct != null && deltaPct >= 8) headline = "Tăng tải rõ rệt";
      else if (deltaPct != null && deltaPct > 0) headline = "Nhích lên nhẹ";
      else if (deltaPct != null && deltaPct > -5) headline = "Giữ ổn định";
      else if (deltaPct != null) headline = "Buổi nhẹ hơn";

      return {
        name: item.exercise_name,
        volumeNow,
        volumePrev,
        deltaPct,
        isPr,
        headline,
      };
    })
    .filter((c) => c.volumeNow > 0 || c.volumePrev > 0);
}

function coachLine(overallPct: number | null, prCount: number, hasHistory: boolean): string {
  if (!hasHistory) {
    return "Đã ghi mốc khởi điểm. Lần sau sẽ đo được mức tiến bộ.";
  }
  if (prCount > 0 && (overallPct ?? 0) >= 0) {
    return prCount === 1
      ? "Có 1 bài đạt mức tạ mới — tăng tải đang hiệu quả."
      : `${prCount} bài đạt mức tạ mới. Bạn đang tăng tải rất tốt.`;
  }
  if (overallPct != null && overallPct >= 10) {
    return "Tổng khối lượng tăng mạnh. Nhớ nghỉ ngơi phục hồi tối nay.";
  }
  if (overallPct != null && overallPct >= 3) {
    return "Tiến bộ âm thầm — đây là cách để đạt mức tạ mới.";
  }
  if (overallPct != null && overallPct >= -3) {
    return "Ngang bằng lần trước. Sự đều đặn giúp giữ chuỗi tập.";
  }
  if (overallPct != null && overallPct > -12) {
    return "Giảm nhẹ so với lần trước — không sao nếu đây là buổi giảm tải có chủ đích.";
  }
  return "Buổi tập nhẹ hơn đã được ghi nhận. Coi đây là buổi hồi phục, đẩy mạnh lần sau.";
}

type Props = {
  session: WorkoutSession;
  onClose: () => void;
};

export default function SessionFinishRecap({ session, onClose }: Props) {
  const compares = useMemo(() => buildCompares(session.items), [session.items]);

  const totals = useMemo(() => {
    const now = compares.reduce((s, c) => s + c.volumeNow, 0);
    const prev = compares.reduce((s, c) => s + c.volumePrev, 0);
    const hasHistory = compares.some((c) => c.volumePrev > 0);
    const overallPct = prev > 0 ? pctDelta(now, prev) : null;
    const prCount = compares.filter((c) => c.isPr).length;
    const completedSets = session.items.reduce(
      (n, it) => n + it.sets.filter((s) => setHasWork(s)).length,
      0,
    );
    return { now, prev, hasHistory, overallPct, prCount, completedSets };
  }, [compares, session.items]);

  const tone =
    totals.overallPct == null
      ? "neutral"
      : totals.overallPct >= 3
        ? "up"
        : totals.overallPct > -3
          ? "flat"
          : "down";

  const hero =
    totals.overallPct == null
      ? totals.hasHistory
        ? "—"
        : "NEW"
      : `${totals.overallPct >= 0 ? "+" : ""}${Math.round(totals.overallPct)}%`;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center">
      <div
        role="dialog"
        aria-labelledby="recap-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/12 light:border-black/10 bg-[#111] light:bg-white shadow-[0_24px_80px_rgba(0,0,0,0.7)]"
      >
        <div
          className={`relative overflow-hidden border-b border-white/8 light:border-black/10 px-6 py-8 ${
            tone === "up"
              ? "bg-gradient-to-br from-[#2a1216] via-[#141414] to-[#111] light:from-white light:via-white light:to-white"
              : tone === "down"
                ? "bg-gradient-to-br from-[#141820] via-[#111] to-[#111] light:from-white light:via-white light:to-white"
                : "bg-gradient-to-br from-[#1a1a1a] to-[#111] light:from-white light:to-white"
          }`}
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#da1f27]">
            Đã hoàn thành buổi tập
          </p>
          <h2 id="recap-title" className="mt-2 font-display text-3xl text-white light:text-zinc-900">
            {session.title}
          </h2>
          <div className="mt-6 flex items-end gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-wide text-zinc-500">Khối lượng so với lần trước</p>
              <p
                className={`font-display text-5xl leading-none ${
                  tone === "up"
                    ? "text-[#ff8a90]"
                    : tone === "down"
                      ? "text-sky-300"
                      : "text-white light:text-zinc-900"
                }`}
              >
                {hero}
              </p>
            </div>
            <div className="pb-1 text-sm text-zinc-500">
              <p>{Math.round(totals.now)} kg khối lượng lần này</p>
              {totals.prev > 0 ? (
                <p>{Math.round(totals.prev)} kg lần trước</p>
              ) : (
                <p>Chưa có dữ liệu trước đó</p>
              )}
              <p className="mt-1 text-zinc-600 light:text-zinc-500">{totals.completedSets} set đã hoàn thành</p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-zinc-300 light:text-zinc-600">
            {coachLine(totals.overallPct, totals.prCount, totals.hasHistory)}
          </p>
        </div>

        <ul className="divide-y divide-white/6 light:divide-black/10 px-2 py-2">
          {compares.map((c) => (
            <li key={c.name} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-medium text-white light:text-zinc-900">{c.name}</p>
                  {c.isPr ? (
                    <span className="rounded bg-[#da1f27]/20 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#ff8a90]">
                      PR
                    </span>
                  ) : null}
                </div>
                <p className="text-xs text-zinc-500">{c.headline}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8 light:bg-black/5">
                  <div
                    className={`h-full rounded-full transition-all ${
                      (c.deltaPct ?? 0) >= 0 ? "bg-[#da1f27]" : "bg-sky-500/70"
                    }`}
                    style={{
                      width: `${Math.min(100, Math.max(8, 50 + (c.deltaPct ?? 0) / 2))}%`,
                    }}
                  />
                </div>
              </div>
              <div className="shrink-0 text-right">
                {c.deltaPct == null ? (
                  <p className="font-display text-lg text-zinc-400 light:text-zinc-600">—</p>
                ) : (
                  <p
                    className={`font-display text-lg ${
                      c.deltaPct >= 0 ? "text-[#ff8a90]" : "text-sky-300"
                    }`}
                  >
                    {c.deltaPct >= 0 ? "+" : ""}
                    {Math.round(c.deltaPct)}%
                  </p>
                )}
                <p className="text-[10px] text-zinc-600 light:text-zinc-500">{Math.round(c.volumeNow)} kg</p>
              </div>
            </li>
          ))}
        </ul>

        {compares.length === 0 ? (
          <p className="px-6 py-6 text-center text-sm text-zinc-500">
            Chưa có set nào ghi đủ kg × số lần — tick hoàn thành set ở lần sau để tính được mức tăng tải.
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2 border-t border-white/8 light:border-black/10 p-4">
          <Link
            href="/train/this-week"
            className="flex-1 rounded-lg bg-[#da1f27] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-[#e8353d]"
          >
            Tuần này
          </Link>
          <Link
            href="/train/history"
            className="flex-1 rounded-lg border border-white/12 light:border-black/10 px-4 py-2.5 text-center text-sm text-zinc-300 light:text-zinc-600 hover:border-white/25"
          >
            Lịch sử tập
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg px-4 py-2 text-sm text-zinc-500 hover:text-white light:hover:text-zinc-900 sm:w-auto"
          >
            Ở lại buổi tập
          </button>
        </div>
      </div>
    </div>
  );
}
