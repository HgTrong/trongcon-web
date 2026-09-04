"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  bookPTSlot,
  fetchAvailableSlots,
  type AvailableSlot,
} from "@/lib/gym-commerce-api";
import { friendlyApiMessage } from "@/lib/api";
import { readPTAttribution } from "@/lib/pt-attribution";

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDayISO(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.toISOString();
}

function endOfDayISO(d: Date) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x.toISOString();
}

export default function BookSlotPanel({
  packageId,
  trainerProfileId,
  disabled,
  onBooked,
}: {
  packageId: number;
  trainerProfileId: number;
  disabled?: boolean;
  onBooked?: () => void;
}) {
  const [dayOffset, setDayOffset] = useState(0);
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);

  const day = useMemo(() => {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setTime(d.getTime() + dayOffset * DAY_MS);
    return d;
  }, [dayOffset]);

  const load = useCallback(async () => {
    if (!trainerProfileId || disabled) {
      setSlots([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAvailableSlots(trainerProfileId, startOfDayISO(day), endOfDayISO(day));
      setSlots(res.data || []);
    } catch (e) {
      setError(friendlyApiMessage(e, "Không tải được lịch trống"));
      setSlots([]);
    } finally {
      setLoading(false);
    }
  }, [trainerProfileId, day, disabled]);

  useEffect(() => {
    void load();
  }, [load]);

  // Slots are shared across every student of this trainer — auto-refresh so
  // "vừa bị người khác đặt mất" is rare, instead of only finding out on click.
  useEffect(() => {
    const t = window.setInterval(() => void load(), 20000);
    return () => window.clearInterval(t);
  }, [load]);

  async function book(slot: AvailableSlot) {
    if (busy || disabled) return;
    setBusy(true);
    setError(null);
    setOkMsg(null);
    try {
      const attr = readPTAttribution(trainerProfileId);
      await bookPTSlot({
        user_pt_package_id: packageId,
        starts_at: slot.starts_at,
        source_content_type: attr?.content_type,
        source_content_id: attr?.content_id,
        source_title: attr?.title,
      });
      setOkMsg("Đặt lịch thành công — khung giờ đã được khóa.");
      await load();
      onBooked?.();
    } catch (e) {
      setError(friendlyApiMessage(e, "Không đặt được lịch — khung giờ này có thể vừa có người đặt trước bạn"));
      await load();
    } finally {
      setBusy(false);
    }
  }

  if (disabled) return null;

  return (
    <section className="mt-10 rounded-2xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400 light:text-zinc-600">Đặt khung giờ</h2>
          <p className="mt-1 text-xs text-zinc-500">
            Chọn slot còn trống trong lịch PT mở. Sau khi đặt, khung giờ tự khóa.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={dayOffset <= 0 || loading}
            onClick={() => setDayOffset((v) => Math.max(0, v - 1))}
            className="rounded-md border border-white/10 light:border-black/10 px-2 py-1 text-xs text-zinc-300 light:text-zinc-600 disabled:opacity-40"
          >
            ←
          </button>
          <span className="min-w-[9rem] text-center text-sm font-semibold text-white light:text-zinc-900">
            {day.toLocaleDateString("vi-VN", { weekday: "short", day: "2-digit", month: "2-digit" })}
          </span>
          <button
            type="button"
            disabled={dayOffset >= 13 || loading}
            onClick={() => setDayOffset((v) => Math.min(13, v + 1))}
            className="rounded-md border border-white/10 light:border-black/10 px-2 py-1 text-xs text-zinc-300 light:text-zinc-600 disabled:opacity-40"
          >
            →
          </button>
        </div>
      </div>

      {error ? <p className="mt-3 text-sm text-[#ff8a90]">{error}</p> : null}
      {okMsg ? <p className="mt-3 text-sm text-emerald-300">{okMsg}</p> : null}

      {loading ? (
        <div className="mt-4 h-16 animate-pulse rounded-xl bg-white/5 light:bg-black/5" />
      ) : slots.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-600 light:text-zinc-500">Không còn khung giờ trống trong ngày này.</p>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          {slots.map((s) => (
            <button
              key={s.starts_at}
              type="button"
              disabled={busy}
              onClick={() => void book(s)}
              className="rounded-lg border border-[#da1f27]/40 bg-[#da1f27]/10 px-3 py-2 text-sm font-semibold text-[#ff8a90] transition hover:bg-[#da1f27]/20 disabled:opacity-50"
            >
              {new Date(s.starts_at).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
              {" – "}
              {new Date(s.ends_at).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
