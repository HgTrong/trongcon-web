"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  cancelRecurringBooking,
  createRecurringBooking,
  fetchAvailableSlots,
  fetchMyRecurringBookings,
  type PTRecurringBooking,
} from "@/lib/gym-commerce-api";
import { friendlyApiMessage } from "@/lib/api";

const WEEKDAYS = [
  { value: 1, short: "T2" },
  { value: 2, short: "T3" },
  { value: 3, short: "T4" },
  { value: 4, short: "T5" },
  { value: 5, short: "T6" },
  { value: 6, short: "T7" },
  { value: 0, short: "CN" },
] as const;

function minutesToHHMM(m: number) {
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

export default function RecurringBookingPanel({
  packageId,
  trainerProfileId,
  disabled,
}: {
  packageId: number;
  trainerProfileId: number;
  disabled?: boolean;
}) {
  const [timesByWeekday, setTimesByWeekday] = useState<Record<number, number[]>>({});
  const [mine, setMine] = useState<PTRecurringBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [selectedMinute, setSelectedMinute] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!trainerProfileId || disabled) return;
    setLoading(true);
    setError(null);
    try {
      const from = new Date();
      from.setHours(0, 0, 0, 0);
      const to = new Date(from);
      to.setDate(to.getDate() + 7);
      const [slotsRes, recurringRes] = await Promise.all([
        fetchAvailableSlots(trainerProfileId, from.toISOString(), to.toISOString()),
        fetchMyRecurringBookings("student"),
      ]);
      const byDay: Record<number, Set<number>> = {};
      for (const s of slotsRes.data || []) {
        const d = new Date(s.starts_at);
        const weekday = d.getDay();
        const minute = d.getHours() * 60 + d.getMinutes();
        (byDay[weekday] ||= new Set()).add(minute);
      }
      const asArrays: Record<number, number[]> = {};
      for (const [day, set] of Object.entries(byDay)) {
        asArrays[Number(day)] = [...set].sort((a, b) => a - b);
      }
      setTimesByWeekday(asArrays);
      setMine((recurringRes.data || []).filter((r) => r.trainer_profile_id === trainerProfileId));
    } catch (e) {
      setError(friendlyApiMessage(e, "Không tải được lịch cố định"));
    } finally {
      setLoading(false);
    }
  }, [trainerProfileId, disabled]);

  useEffect(() => {
    void load();
  }, [load]);

  const commonMinutes = useMemo<number[]>(() => {
    if (selectedDays.length === 0) return [];
    let common: number[] | null = null;
    for (const day of selectedDays) {
      const opts = timesByWeekday[day] || [];
      common = common === null ? opts : common.filter((m) => opts.includes(m));
    }
    return common || [];
  }, [selectedDays, timesByWeekday]);

  useEffect(() => {
    if (selectedMinute != null && !commonMinutes.includes(selectedMinute)) {
      setSelectedMinute(commonMinutes[0] ?? null);
    } else if (selectedMinute == null && commonMinutes.length > 0) {
      setSelectedMinute(commonMinutes[0]);
    }
  }, [commonMinutes, selectedMinute]);

  function toggleDay(value: number) {
    setSelectedDays((prev) => (prev.includes(value) ? prev.filter((d) => d !== value) : [...prev, value]));
  }

  function dayLabel(weekday: number) {
    return WEEKDAYS.find((d) => d.value === weekday)?.short || String(weekday);
  }

  async function submit() {
    if (selectedDays.length === 0 || selectedMinute == null || submitting) return;
    setSubmitting(true);
    setError(null);
    setOkMsg(null);
    const succeeded: number[] = [];
    const failed: { weekday: number; reason: string }[] = [];
    for (const weekday of selectedDays) {
      try {
        await createRecurringBooking({ user_pt_package_id: packageId, weekday, start_minute: selectedMinute });
        succeeded.push(weekday);
      } catch (e) {
        failed.push({ weekday, reason: friendlyApiMessage(e, "không rõ lý do") });
      }
    }
    setSubmitting(false);
    setSelectedDays([]);
    if (succeeded.length > 0) {
      setOkMsg(`Đã đặt lịch cố định cho: ${succeeded.map(dayLabel).join(", ")}.`);
    }
    if (failed.length > 0) {
      // Show the real reason from the server per failing day instead of
      // guessing — a small package can genuinely run out of session budget
      // after just 2-3 weekdays, since each standing booking reserves several
      // weeks of sessions up front, not just one.
      const reasons = [...new Set(failed.map((f) => f.reason))];
      setError(`Không đặt được cho: ${failed.map((f) => dayLabel(f.weekday)).join(", ")} — ${reasons.join(" · ")}`);
    }
    await load();
  }

  async function cancel(id: number) {
    try {
      await cancelRecurringBooking(id);
      setOkMsg("Đã hủy lịch cố định.");
      await load();
    } catch (e) {
      setError(friendlyApiMessage(e, "Không hủy được"));
    }
  }

  if (disabled) return null;

  return (
    <section className="mt-6 rounded-2xl border border-[#da1f27]/20 bg-[#141414] light:bg-white p-5">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-[#ff8a90]">Lịch cố định hàng tuần</h2>
      <p className="mt-1 text-xs text-zinc-500">
        Đăng ký một khung giờ lặp lại mỗi tuần (vd. mọi thứ 3 lúc 14:00) — không cần đặt lại mỗi tuần, và khung giờ
        này sẽ được giữ riêng cho bạn.
      </p>

      {error ? <p className="mt-3 text-sm text-[#ff8a90]">{error}</p> : null}
      {okMsg ? <p className="mt-3 text-sm text-emerald-300">{okMsg}</p> : null}

      {mine.length > 0 ? (
        <div className="mt-4 space-y-2">
          {mine.map((r) => {
            const day = WEEKDAYS.find((w) => w.value === r.weekday);
            return (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-white/8 light:border-black/10 bg-[#1a1a1a] light:bg-zinc-50 px-3 py-2.5"
              >
                <div className="text-sm">
                  <span className="font-semibold text-white light:text-zinc-900">{day?.short}</span>
                  <span className="ml-2 text-zinc-400 light:text-zinc-600">
                    {minutesToHHMM(r.start_minute)}–{minutesToHHMM(r.end_minute)}
                  </span>
                  {r.status === "paused" ? (
                    <span className="ml-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-300">
                      Tạm dừng — hết buổi
                    </span>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => void cancel(r.id)}
                  className="text-xs font-semibold uppercase tracking-wide text-zinc-500 hover:text-[#ff8a90]"
                >
                  Hủy
                </button>
              </div>
            );
          })}
        </div>
      ) : null}

      {loading ? (
        <div className="mt-4 h-20 animate-pulse rounded-xl bg-white/5 light:bg-black/5" />
      ) : (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map((d) => {
              const hasTimes = (timesByWeekday[d.value] || []).length > 0;
              const active = selectedDays.includes(d.value);
              return (
                <button
                  key={d.value}
                  type="button"
                  disabled={!hasTimes}
                  onClick={() => toggleDay(d.value)}
                  className={`h-9 w-9 rounded-full text-xs font-bold transition disabled:opacity-30 ${
                    active
                      ? "bg-[#da1f27] text-white"
                      : "border border-white/15 text-zinc-400 hover:border-white/30"
                  }`}
                >
                  {d.short}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSelectedDays(WEEKDAYS.map((d) => d.value).filter((v) => (timesByWeekday[v] || []).length > 0))}
              className="rounded-full border border-dashed border-white/15 px-3 text-xs font-medium text-zinc-400 hover:border-[#da1f27]/40 hover:text-[#ff8a90]"
            >
              Mọi ngày trong tuần
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedMinute ?? ""}
              disabled={commonMinutes.length === 0}
              onChange={(e) => setSelectedMinute(Number(e.target.value))}
              className="rounded-lg border border-white/10 light:border-black/10 bg-black/40 px-3 py-2 text-sm text-white light:text-zinc-900 outline-none disabled:opacity-40"
            >
              {commonMinutes.length === 0 ? (
                <option value="">Không có giờ chung</option>
              ) : (
                commonMinutes.map((m) => (
                  <option key={m} value={m}>
                    {minutesToHHMM(m)}
                  </option>
                ))
              )}
            </select>
            <button
              type="button"
              disabled={selectedDays.length === 0 || selectedMinute == null || submitting}
              onClick={() => void submit()}
              className="rounded-lg bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#e8353d] disabled:opacity-50"
            >
              {submitting ? "Đang đặt…" : "Đặt lịch cố định"}
            </button>
          </div>
          <p className="text-[11px] text-zinc-600">
            Giờ hiển thị là khung giờ còn trống chung cho các ngày đã chọn, dựa trên lịch mở của HLV.
          </p>
        </div>
      )}
    </section>
  );
}
