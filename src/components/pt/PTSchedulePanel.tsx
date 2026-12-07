"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  blockMySlot,
  cancelRecurringBooking,
  fetchMyBookingSettings,
  fetchMyRecurringBookings,
  fetchMyWorkingHours,
  setMyWorkingHours,
  updateMyBookingSettings,
  type PTBookingSettings,
  type PTRecurringBooking,
  type PTWorkingHours,
} from "@/lib/gym-commerce-api";
import { friendlyApiMessage } from "@/lib/api";

const WEEKDAYS = [
  { value: 1, label: "Thứ 2", short: "T2" },
  { value: 2, label: "Thứ 3", short: "T3" },
  { value: 3, label: "Thứ 4", short: "T4" },
  { value: 4, label: "Thứ 5", short: "T5" },
  { value: 5, label: "Thứ 6", short: "T6" },
  { value: 6, label: "Thứ 7", short: "T7" },
  { value: 0, label: "Chủ nhật", short: "CN" },
] as const;

type TimeRange = { start_minute: number; end_minute: number };
type DaySchedule = {
  weekday: number;
  enabled: boolean;
  ranges: TimeRange[];
};

const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => i * 30); // 00:00 … 23:30

function minutesToHHMM(m: number) {
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

function snapToOption(m: number) {
  const snapped = Math.round(m / 30) * 30;
  return Math.max(0, Math.min(23 * 60 + 30, snapped));
}

function defaultDay(weekday: number, enabled: boolean): DaySchedule {
  return {
    weekday,
    enabled,
    ranges: [{ start_minute: 8 * 60, end_minute: 20 * 60 }],
  };
}

function buildDaysFromApi(rows: PTWorkingHours[]): DaySchedule[] {
  const byDay = new Map<number, TimeRange[]>();
  for (const row of rows) {
    if (!row.is_active) continue;
    const list = byDay.get(row.weekday) || [];
    list.push({
      start_minute: snapToOption(row.start_minute),
      end_minute: snapToOption(row.end_minute),
    });
    byDay.set(row.weekday, list);
  }
  return WEEKDAYS.map((d) => {
    const ranges = byDay.get(d.value);
    if (!ranges?.length) return defaultDay(d.value, false);
    ranges.sort((a, b) => a.start_minute - b.start_minute);
    return { weekday: d.value, enabled: true, ranges };
  });
}

function flattenDays(days: DaySchedule[]): PTWorkingHours[] {
  const out: PTWorkingHours[] = [];
  for (const day of days) {
    if (!day.enabled) continue;
    for (const r of day.ranges) {
      out.push({
        weekday: day.weekday,
        start_minute: r.start_minute,
        end_minute: r.end_minute,
        is_active: true,
      });
    }
  }
  return out;
}

function validateDays(days: DaySchedule[]): string | null {
  for (const day of days) {
    if (!day.enabled) continue;
    if (!day.ranges.length) {
      const label = WEEKDAYS.find((w) => w.value === day.weekday)?.label || "";
      return `${label}: thêm ít nhất một khoảng giờ.`;
    }
    const sorted = [...day.ranges].sort((a, b) => a.start_minute - b.start_minute);
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i].end_minute <= sorted[i].start_minute) {
        const label = WEEKDAYS.find((w) => w.value === day.weekday)?.label || "";
        return `${label}: giờ kết thúc phải sau giờ bắt đầu.`;
      }
      if (i > 0 && sorted[i].start_minute < sorted[i - 1].end_minute) {
        const label = WEEKDAYS.find((w) => w.value === day.weekday)?.label || "";
        return `${label}: các khoảng giờ không được chồng nhau.`;
      }
    }
  }
  return null;
}

function TimeSelect({
  value,
  onChange,
  disabled,
  minExclusive,
}: {
  value: number;
  onChange: (m: number) => void;
  disabled?: boolean;
  minExclusive?: number;
}) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(Number(e.target.value))}
      className="rounded-lg border border-white/10 light:border-black/10 bg-black/50 px-2.5 py-1.5 font-mono text-sm text-white light:text-zinc-900 outline-none transition focus:border-[#da1f27]/50 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {TIME_OPTIONS.filter((m) => (minExclusive == null ? true : m > minExclusive)).map((m) => (
        <option key={m} value={m}>
          {minutesToHHMM(m)}
        </option>
      ))}
      {/* allow 24:00 as end */}
      {minExclusive != null && minExclusive < 24 * 60 ? (
        <option value={24 * 60}>24:00</option>
      ) : null}
    </select>
  );
}

export default function PTSchedulePanel() {
  const [settings, setSettings] = useState<PTBookingSettings | null>(null);
  const [days, setDays] = useState<DaySchedule[]>(() =>
    WEEKDAYS.map((d) => defaultDay(d.value, d.value >= 1 && d.value <= 5)),
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [blockFrom, setBlockFrom] = useState("");
  const [blockTo, setBlockTo] = useState("");
  const [blockReason, setBlockReason] = useState("");
  const [recurring, setRecurring] = useState<PTRecurringBooking[]>([]);

  const activeSummary = useMemo(() => {
    const on = days.filter((d) => d.enabled);
    if (!on.length) return "Chưa mở ngày nào";
    return on
      .map((d) => {
        const label = WEEKDAYS.find((w) => w.value === d.weekday)?.short || "";
        const parts = d.ranges.map((r) => `${minutesToHHMM(r.start_minute)}–${minutesToHHMM(r.end_minute)}`);
        return `${label} ${parts.join(", ")}`;
      })
      .join(" · ");
  }, [days]);

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const [s, h, r] = await Promise.all([
        fetchMyBookingSettings(),
        fetchMyWorkingHours(),
        fetchMyRecurringBookings("trainer").catch(() => ({ data: [] as PTRecurringBooking[] })),
      ]);
      setSettings(s);
      if (h.data?.length) setDays(buildDaysFromApi(h.data));
      setRecurring(r.data || []);
    } catch (e) {
      setErr(friendlyApiMessage(e, "Không tải được lịch nhận khách"));
    } finally {
      setLoading(false);
    }
  }, []);

  async function cancelStudentRecurring(id: number) {
    setSaving(true);
    setErr(null);
    setMsg(null);
    try {
      await cancelRecurringBooking(id);
      setRecurring((prev) => prev.filter((r) => r.id !== id));
      setMsg("Đã hủy lịch cố định của học viên.");
    } catch (e) {
      setErr(friendlyApiMessage(e));
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    void load();
  }, [load]);

  function updateDay(weekday: number, patch: Partial<DaySchedule>) {
    setDays((prev) => prev.map((d) => (d.weekday === weekday ? { ...d, ...patch } : d)));
  }

  function updateRange(weekday: number, idx: number, patch: Partial<TimeRange>) {
    setDays((prev) =>
      prev.map((d) => {
        if (d.weekday !== weekday) return d;
        const ranges = d.ranges.map((r, i) => (i === idx ? { ...r, ...patch } : r));
        return { ...d, ranges };
      }),
    );
  }

  function addRange(weekday: number) {
    setDays((prev) =>
      prev.map((d) => {
        if (d.weekday !== weekday) return d;
        const last = d.ranges[d.ranges.length - 1];
        const start = last ? Math.min(last.end_minute + 60, 18 * 60) : 8 * 60;
        const end = Math.min(start + 4 * 60, 22 * 60);
        if (end <= start) return d;
        return {
          ...d,
          ranges: [...d.ranges, { start_minute: start, end_minute: end }],
        };
      }),
    );
  }

  function removeRange(weekday: number, idx: number) {
    setDays((prev) =>
      prev.map((d) => {
        if (d.weekday !== weekday) return d;
        if (d.ranges.length <= 1) return d;
        return { ...d, ranges: d.ranges.filter((_, i) => i !== idx) };
      }),
    );
  }

  async function saveSettings(patch: Partial<PTBookingSettings>) {
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      const next = await updateMyBookingSettings(patch);
      setSettings(next);
      setMsg("Đã cập nhật trạng thái nhận khách.");
    } catch (e) {
      setErr(friendlyApiMessage(e));
    } finally {
      setSaving(false);
    }
  }

  async function saveHours() {
    const validation = validateDays(days);
    if (validation) {
      setErr(validation);
      setMsg(null);
      return;
    }
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await setMyWorkingHours(flattenDays(days));
      if (res.data?.length) setDays(buildDaysFromApi(res.data));
      else setDays(WEEKDAYS.map((d) => defaultDay(d.value, false)));
      setMsg("Đã lưu lịch mở — slot trống sẽ được tạo theo thời lượng buổi tập.");
    } catch (e) {
      setErr(friendlyApiMessage(e));
    } finally {
      setSaving(false);
    }
  }

  async function closeSlot() {
    if (!blockFrom || !blockTo) return;
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      await blockMySlot({
        starts_at: new Date(blockFrom).toISOString(),
        ends_at: new Date(blockTo).toISOString(),
        reason: blockReason || undefined,
      });
      setBlockFrom("");
      setBlockTo("");
      setBlockReason("");
      setMsg("Đã đóng khung giờ.");
    } catch (e) {
      setErr(friendlyApiMessage(e));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="h-48 animate-pulse rounded-2xl bg-white/5 light:bg-black/5" />;
  }

  return (
    <div className="space-y-5">
      {err ? (
        <p className="rounded-xl border border-[#da1f27]/30 bg-[#da1f27]/10 px-3 py-2 text-sm text-[#ff8a90]">
          {err}
        </p>
      ) : null}
      {msg ? (
        <p className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
          {msg}
        </p>
      ) : null}

      {settings ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="group rounded-2xl border border-white/[0.07] bg-gradient-to-b from-white/[0.04] to-transparent p-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              Thời lượng buổi
            </span>
            <div className="mt-2 flex items-end gap-2">
              <input
                type="number"
                min={15}
                max={240}
                step={15}
                value={settings.session_duration_min}
                disabled={saving}
                onChange={(e) =>
                  setSettings({ ...settings, session_duration_min: Number(e.target.value) || 60 })
                }
                onBlur={() => void saveSettings({ session_duration_min: settings.session_duration_min })}
                className="w-24 rounded-lg border border-white/10 light:border-black/10 bg-black/40 px-3 py-2 text-lg font-semibold tabular-nums text-white light:text-zinc-900 outline-none focus:border-[#da1f27]/50"
              />
              <span className="pb-2 text-sm text-zinc-500">phút</span>
            </div>
          </label>

          <label className="group rounded-2xl border border-white/[0.07] bg-gradient-to-b from-white/[0.04] to-transparent p-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              Học viên active / Giới hạn tối đa
            </span>
            <div className="mt-2 flex items-end gap-2">
              <span className="text-2xl font-semibold tabular-nums text-white light:text-zinc-900">
                {settings.active_clients}
              </span>
              <span className="pb-0.5 text-lg text-zinc-600">/</span>
              <input
                type="number"
                min={0}
                value={settings.max_active_clients}
                disabled={saving}
                onChange={(e) =>
                  setSettings({ ...settings, max_active_clients: Number(e.target.value) || 0 })
                }
                onBlur={() => void saveSettings({ max_active_clients: settings.max_active_clients })}
                className="w-20 rounded-lg border border-white/10 light:border-black/10 bg-black/40 px-2.5 py-1.5 text-lg font-semibold tabular-nums text-white light:text-zinc-900 outline-none focus:border-[#da1f27]/50"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-zinc-600 light:text-zinc-500">0 = không giới hạn</p>
          </label>

          <button
            type="button"
            disabled={saving}
            onClick={() => void saveSettings({ accepting_new_clients: !settings.accepting_new_clients })}
            className={`rounded-2xl border px-4 py-3.5 text-left transition ${
              settings.accepting_new_clients
                ? "border-emerald-500/35 bg-emerald-500/[0.12] text-emerald-100"
                : "border-amber-500/35 bg-amber-500/[0.1] text-amber-50"
            }`}
          >
            <span className="block text-sm font-semibold">
              {settings.accepting_new_clients ? "Đang nhận học viên mới" : "Tạm ngừng nhận học viên mới"}
            </span>
            <span className="mt-0.5 block text-xs opacity-70">
              {settings.accepting_new_clients
                ? "Học viên mới vẫn có thể mua gói / đặt lịch"
                : "Chỉ học viên hiện tại được đặt tiếp"}
            </span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => void saveSettings({ booking_paused: !settings.booking_paused })}
            className={`rounded-2xl border px-4 py-3.5 text-left transition ${
              settings.booking_paused
                ? "border-[#da1f27]/45 bg-[#da1f27]/15 text-[#ff9aa0]"
                : "border-white/10 light:border-black/10 bg-white/[0.03] light:bg-black/5 text-zinc-200 light:text-zinc-600"
            }`}
          >
            <span className="block text-sm font-semibold">
              {settings.booking_paused ? "Đã tạm dừng toàn bộ đặt lịch" : "Tạm dừng toàn bộ lịch đặt"}
            </span>
            <span className="mt-0.5 block text-xs opacity-70">
              {settings.booking_paused
                ? "Không còn slot trống công khai cho đến khi mở lại"
                : "Đóng toàn bộ slot khi bạn bận / đi công tác"}
            </span>
          </button>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0a0a0a] light:bg-[#f6f5f3]">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] px-4 py-3.5">
          <div>
            <p className="text-sm font-semibold text-white light:text-zinc-900">Giờ làm việc / rảnh</p>
            <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-zinc-500">
              Mỗi ngày có thể mở nhiều khoảng (vd. 08:00–12:00 và 14:00–20:00). Hệ thống tạo slot trong
              các khoảng đó.
            </p>
          </div>
          <p className="max-w-xs text-right text-[11px] leading-relaxed text-zinc-600 light:text-zinc-500">{activeSummary}</p>
        </div>

        <div className="divide-y divide-white/[0.05]">
          {days.map((day) => {
            const meta = WEEKDAYS.find((w) => w.value === day.weekday)!;
            return (
              <div
                key={day.weekday}
                className={`px-4 py-3.5 transition ${day.enabled ? "bg-white/[0.015]" : "opacity-70"}`}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      if (day.enabled) updateDay(day.weekday, { enabled: false });
                      else
                        updateDay(day.weekday, {
                          enabled: true,
                          ranges: day.ranges.length
                            ? day.ranges
                            : [{ start_minute: 8 * 60, end_minute: 20 * 60 }],
                        });
                    }}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                      day.enabled
                        ? "bg-[#da1f27] text-white shadow-[0_0_0_3px_rgba(218,31,39,0.2)]"
                        : "border border-white/15 bg-transparent text-zinc-500 hover:border-white/25"
                    }`}
                    aria-pressed={day.enabled}
                    title={day.enabled ? "Tắt ngày này" : "Bật ngày này"}
                  >
                    {meta.short}
                  </button>
                  <div className="min-w-[5.5rem]">
                    <p className={`text-sm font-medium ${day.enabled ? "text-white light:text-zinc-900" : "text-zinc-500"}`}>
                      {meta.label}
                    </p>
                    <p className="text-[11px] text-zinc-600 light:text-zinc-500">
                      {day.enabled
                        ? `${day.ranges.length} khoảng giờ`
                        : "Nghỉ — không tạo slot"}
                    </p>
                  </div>

                  {day.enabled ? (
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      {day.ranges.map((r, idx) => (
                        <div key={`${day.weekday}-${idx}`} className="flex flex-wrap items-center gap-2">
                          <TimeSelect
                            value={r.start_minute}
                            disabled={saving}
                            onChange={(m) => {
                              const end =
                                r.end_minute <= m ? Math.min(m + 60, 24 * 60) : r.end_minute;
                              updateRange(day.weekday, idx, { start_minute: m, end_minute: end });
                            }}
                          />
                          <span className="text-zinc-600 light:text-zinc-500">→</span>
                          <TimeSelect
                            value={r.end_minute > 23 * 60 + 30 ? 24 * 60 : r.end_minute}
                            disabled={saving}
                            minExclusive={r.start_minute}
                            onChange={(m) => updateRange(day.weekday, idx, { end_minute: m })}
                          />
                          {day.ranges.length > 1 ? (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => removeRange(day.weekday, idx)}
                              className="rounded-lg px-2 py-1 text-xs text-zinc-500 transition hover:bg-white/5 hover:text-[#ff8a90]"
                            >
                              Xóa
                            </button>
                          ) : null}
                        </div>
                      ))}
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => addRange(day.weekday)}
                        className="w-fit rounded-lg border border-dashed border-white/15 px-2.5 py-1 text-[11px] font-medium text-zinc-400 light:text-zinc-600 transition hover:border-[#da1f27]/40 hover:text-zinc-200"
                      >
                        + Thêm khoảng giờ
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-600 light:text-zinc-500">Bật ngày để thêm khung nhận khách</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] bg-black/30 px-4 py-3">
          <p className="text-[11px] text-zinc-600 light:text-zinc-500">Giờ theo định dạng 24h · khoảng không được chồng nhau</p>
          <button
            type="button"
            disabled={saving}
            onClick={() => void saveHours()}
            className="rounded-xl bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_24px_-12px_rgba(218,31,39,0.8)] transition hover:bg-[#e8353d] disabled:opacity-50"
          >
            Lưu lịch mở
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#0a0a0a] light:bg-[#f6f5f3] p-4">
        <p className="text-sm font-semibold text-white light:text-zinc-900">Lịch cố định của học viên</p>
        <p className="mt-0.5 text-xs text-zinc-500">
          Học viên đã đăng ký khung giờ lặp lại hàng tuần — hệ thống tự tạo buổi tập theo lịch này, bạn không cần
          xác nhận từng tuần.
        </p>
        {recurring.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-600 light:text-zinc-500">Chưa có học viên nào đăng ký lịch cố định.</p>
        ) : (
          <div className="mt-3 space-y-2">
            {recurring.map((r) => {
              const meta = WEEKDAYS.find((w) => w.value === r.weekday);
              const isNew = Date.now() - new Date(r.created_at).getTime() < 48 * 60 * 60 * 1000;
              return (
                <div
                  key={r.id}
                  className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 ${
                    isNew
                      ? "border-[#da1f27]/30 bg-[#da1f27]/[0.06]"
                      : "border-white/8 light:border-black/10 bg-white/[0.02] light:bg-black/5"
                  }`}
                >
                  <div className="text-sm">
                    {isNew ? (
                      <span className="mr-2 rounded-full bg-[#da1f27]/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#ff8a90]">
                        Mới — 48h để hủy nếu không phù hợp
                      </span>
                    ) : null}
                    <span className="font-semibold text-white light:text-zinc-900">
                      {r.student_name || r.student_email || `Học viên #${r.student_user_id}`}
                    </span>
                    <span className="ml-2 text-zinc-500">
                      {meta?.short} {minutesToHHMM(r.start_minute)}–{minutesToHHMM(r.end_minute)}
                    </span>
                    {r.status === "paused" ? (
                      <span className="ml-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-300">
                        Tạm dừng — hết buổi
                      </span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void cancelStudentRecurring(r.id)}
                    className="text-xs font-semibold uppercase tracking-wide text-zinc-500 hover:text-[#ff8a90] disabled:opacity-50"
                  >
                    {isNew ? "Từ chối" : "Hủy"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#0a0a0a] light:bg-[#f6f5f3] p-4">
        <p className="text-sm font-semibold text-white light:text-zinc-900">Đóng một khung giờ cụ thể</p>
        <p className="mt-0.5 text-xs text-zinc-500">
          Nghỉ đột xuất / bận cá nhân — học viên sẽ không đặt được trong khoảng này.
        </p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label className="text-xs text-zinc-500">
            Từ
            <input
              type="datetime-local"
              value={blockFrom}
              onChange={(e) => setBlockFrom(e.target.value)}
              className="mt-1 block rounded-lg border border-white/10 light:border-black/10 bg-black/40 px-2.5 py-1.5 text-sm text-white light:text-zinc-900 outline-none focus:border-[#da1f27]/50"
            />
          </label>
          <label className="text-xs text-zinc-500">
            Đến
            <input
              type="datetime-local"
              value={blockTo}
              onChange={(e) => setBlockTo(e.target.value)}
              className="mt-1 block rounded-lg border border-white/10 light:border-black/10 bg-black/40 px-2.5 py-1.5 text-sm text-white light:text-zinc-900 outline-none focus:border-[#da1f27]/50"
            />
          </label>
          <label className="text-xs text-zinc-500">
            Lý do
            <input
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="Bận / nghỉ"
              className="mt-1 block w-40 rounded-lg border border-white/10 light:border-black/10 bg-black/40 px-2.5 py-1.5 text-sm text-white light:text-zinc-900 outline-none focus:border-[#da1f27]/50"
            />
          </label>
          <button
            type="button"
            disabled={saving || !blockFrom || !blockTo}
            onClick={() => void closeSlot()}
            className="rounded-xl border border-white/15 px-3.5 py-2 text-sm font-semibold text-zinc-200 light:text-zinc-600 transition hover:bg-white/5 disabled:opacity-40"
          >
            Đóng slot
          </button>
        </div>
      </div>
    </div>
  );
}
