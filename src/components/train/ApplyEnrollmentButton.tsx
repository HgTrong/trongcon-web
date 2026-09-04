"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import { ApiError } from "@/lib/api";
import { createEnrollment } from "@/lib/train-api";
import { hasPremiumAccess } from "@/lib/user-utils";

const WEEK_OPTIONS = [4, 6, 8, 12] as const;

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDaysISO(iso: string, days: number) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function nextMondayISO(from = todayISO()) {
  const d = new Date(`${from}T12:00:00`);
  const day = d.getDay(); // 0 Sun
  const add = day === 1 ? 7 : (8 - day) % 7 || 7;
  return addDaysISO(from, add);
}

function formatPretty(iso: string) {
  try {
    return new Date(`${iso}T12:00:00`).toLocaleDateString("vi-VN", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

type Props = {
  routineId?: number;
  workoutId?: number;
  onError: (message: string) => void;
  label?: string;
  /** Prefill when opening (defaults to today). */
  defaultStartDate?: string;
  /** Soft-lock for free users (catalog browse stays open). */
  requirePremium?: boolean;
};

/** Apply a public/owned routine or a single catalog/personal workout for N weeks. */
export default function ApplyEnrollmentButton({
  routineId,
  workoutId,
  onError,
  label = "Áp dụng",
  defaultStartDate,
  requirePremium = false,
}: Props) {
  const router = useRouter();
  const { user } = useAuth();
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [weeks, setWeeks] = useState(8);
  const [startDate, setStartDate] = useState(() => defaultStartDate || todayISO());
  const [busy, setBusy] = useState(false);
  const [paywall, setPaywall] = useState(false);

  useEffect(() => {
    if (!open) return;
    // Always seed date when panel opens
    setStartDate(defaultStartDate || todayISO());
  }, [open, defaultStartDate]);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const endDate = useMemo(() => addDaysISO(startDate, weeks * 7 - 1), [startDate, weeks]);

  const presets = useMemo(
    () => [
      { id: "today", label: "Hôm nay", value: todayISO() },
      { id: "tomorrow", label: "Ngày mai", value: addDaysISO(todayISO(), 1) },
      { id: "monday", label: "Thứ 2 tới", value: nextMondayISO() },
    ],
    [],
  );

  async function apply() {
    setBusy(true);
    try {
      const body =
        routineId != null
          ? { routine_id: routineId, start_date: startDate, weeks }
          : { workout_id: workoutId!, start_date: startDate, weeks };
      const en = await createEnrollment(body);
      router.push(`/train/enrollments/${en.id}`);
    } catch (err) {
      onError(err instanceof ApiError ? err.message : "Áp dụng thất bại");
      setBusy(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={() => {
          if (requirePremium) {
            if (!user) {
              router.push(`/login?next=${encodeURIComponent(typeof window !== "undefined" ? window.location.pathname : "/")}`);
              return;
            }
            if (!hasPremiumAccess(user)) {
              setPaywall(true);
              setOpen(false);
              return;
            }
          }
          setPaywall(false);
          setOpen((v) => !v);
        }}
        className={`rounded-md px-3 py-1.5 text-sm font-semibold transition ${
          open
            ? "border border-[#da1f27]/40 bg-[#da1f27]/15 text-[#ff8a90]"
            : "bg-[#da1f27] text-white hover:bg-[#e8353d]"
        }`}
      >
        {label}
      </button>

      {paywall ? (
        <div className="rounded-lg border border-[#da1f27]/25 bg-[#da1f27]/10 px-3 py-2 text-xs text-zinc-400 light:text-zinc-600">
          Cần Premium để áp dụng chương trình nhiều tuần.{" "}
          <Link href="/premium" className="font-semibold text-[#ff8a90] hover:underline">
            Xem các gói
          </Link>
        </div>
      ) : null}

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div
            ref={panelRef}
            className="w-full max-w-sm overflow-hidden rounded-xl border border-white/12 light:border-black/10 bg-[#141414] light:bg-white shadow-[0_16px_48px_rgba(0,0,0,0.65)] ring-1 ring-black/40"
          >
            <div className="border-b border-white/8 light:border-black/10 bg-gradient-to-br from-[#1a1214] to-[#141414] light:from-white light:to-white px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
                Lịch trình
              </p>
              <p className="mt-0.5 text-sm text-zinc-300 light:text-zinc-600">Bạn muốn bắt đầu Tuần 1 khi nào?</p>
              <p className="mt-2 text-xs text-zinc-500">
                {formatPretty(startDate)} → ~{formatPretty(endDate)} · {weeks} tuần
              </p>
            </div>

            <div className="space-y-4 px-4 py-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                  Chọn nhanh
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {presets.map((p) => {
                    const active = startDate === p.value;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setStartDate(p.value)}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                          active
                            ? "bg-[#da1f27] text-white"
                            : "border border-white/10 light:border-black/10 bg-[#0a0a0a] light:bg-[#f6f5f3] text-zinc-400 light:text-zinc-600 hover:border-white/20 light:hover:border-black/20 hover:text-white light:hover:text-zinc-900"
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="apply-start" className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                  Ngày bắt đầu
                </label>
                <input
                  id="apply-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-white/10 light:border-black/10 bg-[#0a0a0a] light:bg-[#f6f5f3] px-3 py-2.5 text-sm text-white light:text-zinc-900 outline-none transition [color-scheme:dark] light:[color-scheme:light] focus:border-[#da1f27]/50 focus:ring-1 focus:ring-[#da1f27]/25"
                />
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">Thời lượng</p>
                <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                  {WEEK_OPTIONS.map((w) => {
                    const active = weeks === w;
                    return (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setWeeks(w)}
                        className={`rounded-lg px-1 py-2 text-center transition ${
                          active
                            ? "bg-[#da1f27] text-white shadow-[0_0_0_1px_rgba(218,31,39,0.5)]"
                            : "border border-white/10 light:border-black/10 bg-[#0a0a0a] light:bg-[#f6f5f3] text-zinc-400 light:text-zinc-600 hover:border-white/20 light:hover:border-black/20 hover:text-white light:hover:text-zinc-900"
                        }`}
                      >
                        <span className="block font-display text-lg leading-none">{w}</span>
                        <span className="mt-0.5 block text-[9px] uppercase tracking-wide opacity-80">
                          tuần
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-lg border border-white/12 light:border-black/10 px-3 py-2.5 text-sm text-zinc-400 light:text-zinc-600 transition hover:border-white/20 light:hover:border-black/20 hover:text-white light:hover:text-zinc-900"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  disabled={busy || !startDate}
                  onClick={() => void apply()}
                  className="flex-[1.4] rounded-lg bg-[#da1f27] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e8353d] disabled:opacity-45"
                >
                  {busy ? "Đang áp dụng…" : `Bắt đầu ${formatPretty(startDate)}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
