"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import { ApiError } from "@/lib/api";
import { listSessions } from "@/lib/train-api";
import type { WorkoutSession } from "@/lib/train-types";

const PAGE_SIZE = 20;

type StatusFilter = "" | "completed" | "in_progress";

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "", label: "Tất cả" },
  { value: "completed", label: "Đã hoàn thành" },
  { value: "in_progress", label: "Đang diễn ra" },
];

function computeStreak(sessions: WorkoutSession[]): number {
  const days = new Set(sessions.map((s) => new Date(s.started_at).toDateString()));
  const cursor = new Date();
  if (!days.has(cursor.toDateString())) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (days.has(cursor.toDateString())) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function monthKey(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}`;
}

function monthLabel(d: Date) {
  return `Tháng ${d.getMonth() + 1}, ${d.getFullYear()}`;
}

function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#111] light:bg-white px-4 py-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-1 font-display text-2xl text-white light:text-zinc-900">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-zinc-600 light:text-zinc-500">{hint}</p> : null}
    </div>
  );
}

function statusTone(status: string) {
  switch (status) {
    case "completed":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    case "in_progress":
      return "bg-amber-500/15 text-amber-300 border-amber-500/35";
    default:
      return "bg-white/8 light:bg-black/5 text-zinc-400 light:text-zinc-600 border-white/15 light:border-black/10";
  }
}

export default function SessionHistoryPage() {
  const [list, setList] = useState<WorkoutSession[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState<StatusFilter>("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback((filterStatus: StatusFilter, pageNum: number, append: boolean) => {
    const setBusy = append ? setLoadingMore : setLoading;
    setBusy(true);
    listSessions({ page: pageNum, limit: PAGE_SIZE, status: filterStatus || undefined })
      .then((r) => {
        setList((prev) => (append ? [...prev, ...r.data] : r.data));
        setHasMore(r.data.length === PAGE_SIZE && pageNum * PAGE_SIZE < r.total);
        setError(null);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Không tải được dữ liệu"))
      .finally(() => setBusy(false));
  }, []);

  useEffect(() => {
    load("", 1, false);
    // Only run once on mount — filter changes are triggered directly from
    // selectStatus() below, not reactively, to avoid setState-in-effect churn.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function selectStatus(next: StatusFilter) {
    setStatus(next);
    setPage(1);
    load(next, 1, false);
  }

  function loadMore() {
    const next = page + 1;
    setPage(next);
    load(status, next, true);
  }

  const stats = useMemo(() => {
    const now = new Date();
    const thisMonthCount = list.filter((s) => {
      const d = new Date(s.started_at);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    const totalExercises = list.reduce((sum, s) => sum + s.items.length, 0);
    return {
      total: list.length,
      thisMonth: thisMonthCount,
      streak: computeStreak(list),
      totalExercises,
    };
  }, [list]);

  const groups = useMemo(() => {
    const map = new Map<string, { label: string; rows: WorkoutSession[] }>();
    for (const s of list) {
      const d = new Date(s.started_at);
      const key = monthKey(d);
      if (!map.has(key)) map.set(key, { label: monthLabel(d), rows: [] });
      map.get(key)!.rows.push(s);
    }
    return Array.from(map.values());
  }, [list]);

  return (
    <MemberPageShell title="LỊCH SỬ TẬP" subtitle="Các buổi tập đã hoàn thành và đang diễn ra.">
      {error ? <p className="text-sm text-[#ff8a90]">{error}</p> : null}

      {!loading && list.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatTile label="Tổng số buổi" value={String(stats.total)} hint={hasMore ? "đã tải" : "toàn bộ"} />
          <StatTile label="Tháng này" value={String(stats.thisMonth)} />
          <StatTile
            label="Chuỗi liên tiếp"
            value={`${stats.streak} ngày`}
            hint={stats.streak > 0 ? "🔥 đang giữ chuỗi" : "tập hôm nay để bắt đầu"}
          />
          <StatTile label="Tổng bài tập" value={String(stats.totalExercises)} />
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value || "all"}
            type="button"
            onClick={() => selectStatus(f.value)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition ${
              status === f.value
                ? "bg-[#da1f27] text-white"
                : "border border-white/10 light:border-black/10 text-zinc-400 light:text-zinc-600 hover:border-[#da1f27]/30 hover:text-zinc-200 light:hover:text-zinc-900"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-6">
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl border border-white/8 light:border-black/10 bg-white/5 light:bg-black/5" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#111] light:bg-white px-5 py-8 text-center text-sm text-zinc-500">
            Chưa có buổi tập nào. Hãy bắt đầu từ Bài tập của tôi hoặc Tuần này.
          </div>
        ) : (
          groups.map((g) => (
            <div key={g.label}>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">{g.label}</p>
              <ul className="space-y-2">
                {g.rows.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={`/train/sessions/${s.id}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white px-4 py-3 transition hover:border-[#da1f27]/30"
                    >
                      <div>
                        <p className="text-sm font-medium text-white light:text-zinc-900">{s.title}</p>
                        <p className="text-xs text-zinc-500">
                          {new Date(s.started_at).toLocaleString("vi-VN")} · {sessionSourceLabel(s.source)} ·{" "}
                          {s.items.length} bài tập
                        </p>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${statusTone(s.status)}`}
                      >
                        {sessionStatusLabel(s.status)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}

        {!loading && hasMore ? (
          <div className="text-center">
            <button
              type="button"
              disabled={loadingMore}
              onClick={loadMore}
              className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/40 hover:text-white light:hover:text-zinc-900 disabled:opacity-50"
            >
              {loadingMore ? "Đang tải…" : "Tải thêm"}
            </button>
          </div>
        ) : null}
      </div>
    </MemberPageShell>
  );
}

function sessionStatusLabel(status: string) {
  switch (status) {
    case "completed":
      return "Đã hoàn thành";
    case "in_progress":
      return "Đang diễn ra";
    default:
      return status;
  }
}

function sessionSourceLabel(source: string) {
  switch (source) {
    case "routine":
      return "Từ lịch trình";
    case "workout":
      return "Từ bài tập";
    case "manual":
      return "Tự tạo";
    default:
      return source;
  }
}
