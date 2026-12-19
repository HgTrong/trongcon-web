"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchMyTrainerCalendar, type CalendarDay } from "@/lib/gym-commerce-api";
import PTSchedulePanel from "@/components/pt/PTSchedulePanel";
import { Section } from "@/components/pt/studio-ui";

const WEEKDAY_LABELS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

function startOfWeek(d: Date) {
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function fmtDM(dateStr: string) {
  return `${dateStr.slice(8, 10)}/${dateStr.slice(5, 7)}`;
}

function slotColorCls(status: string) {
  switch (status) {
    case "booked":
      return "bg-[#da1f27]/70 text-white";
    case "blocked":
      return "bg-amber-600/50 text-white";
    case "available":
      return "bg-emerald-600/20 text-emerald-300";
    default:
      return "bg-white/[0.03] light:bg-black/[0.03] text-zinc-700 light:text-zinc-400";
  }
}

function slotKey(hour: number, minute: number) {
  return `${hour}:${String(minute).padStart(2, "0")}`;
}

function WeekCalendar() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [days, setDays] = useState<CalendarDay[]>([]);
  const [range, setRange] = useState<{ from: string; to: string } | null>(null);
  const [loadedOffset, setLoadedOffset] = useState<number | null>(null);
  const loading = loadedOffset !== weekOffset;

  useEffect(() => {
    const monday = startOfWeek(new Date());
    monday.setDate(monday.getDate() + weekOffset * 7);
    const to = new Date(monday);
    to.setDate(to.getDate() + 7);
    let cancelled = false;
    fetchMyTrainerCalendar(monday.toISOString(), to.toISOString())
      .then((res) => {
        if (cancelled) return;
        setDays(res.days);
        setRange({ from: res.from, to: res.to });
      })
      .catch(() => {
        if (!cancelled) setDays([]);
      })
      .finally(() => {
        if (!cancelled) setLoadedOffset(weekOffset);
      });
    return () => {
      cancelled = true;
    };
  }, [weekOffset]);

  const hourLabels = useMemo(() => {
    const set = new Set<string>();
    days.forEach((d) => d.slots.forEach((s) => set.add(slotKey(s.hour, s.minute))));
    return Array.from(set).sort((a, b) => {
      const [ah, am] = a.split(":").map(Number);
      const [bh, bm] = b.split(":").map(Number);
      return ah * 60 + am - (bh * 60 + bm);
    });
  }, [days]);

  const bookedCount = useMemo(
    () => days.reduce((sum, d) => sum + d.slots.filter((s) => s.status === "booked").length, 0),
    [days],
  );

  const navBtn =
    "rounded-md border border-white/12 light:border-black/10 px-2.5 py-1.5 text-xs text-zinc-300 light:text-zinc-600 hover:text-white light:hover:text-zinc-900";

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setWeekOffset((w) => w - 1)} className={navBtn}>
            ‹ Tuần trước
          </button>
          {weekOffset !== 0 ? (
            <button type="button" onClick={() => setWeekOffset(0)} className={navBtn}>
              Tuần này
            </button>
          ) : null}
          <button type="button" onClick={() => setWeekOffset((w) => w + 1)} className={navBtn}>
            Tuần sau ›
          </button>
        </div>
        <span className="text-xs text-zinc-400 light:text-zinc-600">
          {range ? `${fmtDM(range.from)} – ${fmtDM(range.to)}` : ""}
          {!loading ? ` · ${bookedCount} buổi đã đặt` : ""}
        </span>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-600 light:text-zinc-500">Đang tải lịch…</p>
      ) : hourLabels.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/10 light:border-black/10 px-4 py-6 text-center text-sm text-zinc-500">
          Chưa mở giờ làm việc cho tuần này — cài đặt ở phần bên dưới.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/8 light:border-black/10">
          <table className="w-full min-w-[640px] border-collapse text-[11px]">
            <thead>
              <tr className="bg-[#111] light:bg-black/5">
                <th className="w-14 px-2 py-2 text-left font-medium text-zinc-500"> </th>
                {days.map((d) => (
                  <th key={d.date} className="px-2 py-2 text-center font-medium text-zinc-400 light:text-zinc-600">
                    {WEEKDAY_LABELS[new Date(`${d.date}T00:00:00`).getDay()]}
                    <div className="font-normal text-zinc-600 light:text-zinc-500">{fmtDM(d.date)}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hourLabels.map((h) => (
                <tr key={h} className="border-t border-white/8 light:border-black/10">
                  <td className="px-2 py-1 text-zinc-500">{h}</td>
                  {days.map((d) => {
                    const slot = d.slots.find((s) => slotKey(s.hour, s.minute) === h);
                    return (
                      <td key={d.date + h} className="px-1 py-1">
                        <div
                          title={slot?.label || slot?.status || ""}
                          className={`truncate rounded px-1.5 py-1 text-center ${slot ? slotColorCls(slot.status) : ""}`}
                        >
                          {slot?.status === "booked" ? slot.label || "Đã đặt" : slot?.status === "blocked" ? "Đóng" : ""}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600/40" /> Còn trống
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#da1f27]/70" /> Học viên đã đặt
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-amber-600/50" /> Đóng/Nghỉ
        </span>
      </div>
    </div>
  );
}

export default function PTScheduleTab() {
  return (
    <>
      <Section title="Lịch dạy theo tuần" subtitle="Slot còn trống, đã được học viên đặt, hoặc đã đóng">
        <WeekCalendar />
      </Section>
      <Section
        title="Cài đặt nhận khách"
        subtitle="Mở giờ làm việc → hệ thống tạo slot → học viên tự đặt. Có thể đóng slot, tạm ngừng nhận học viên mới hoặc tạm dừng toàn bộ."
      >
        <PTSchedulePanel />
      </Section>
    </>
  );
}
