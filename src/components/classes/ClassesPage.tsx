"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import RequireAuth from "@/components/auth/RequireAuth";
import {
  bookClassSession,
  fetchMyClassBookings,
  fetchMyGymMemberships,
  fetchUpcomingClassSessions,
  type ClassSession,
  type UserGymMembership,
} from "@/lib/gym-commerce-api";
import { ApiError } from "@/lib/api";

const HERO_IMG =
  "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=2000&q=80";

type BookingRow = {
  id: number;
  class_name?: string;
  starts_at: string;
  status: string;
};

function dayKey(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function formatDayHeading(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  if (sameDay(d, today)) return "Hôm nay";
  if (sameDay(d, tomorrow)) return "Ngày mai";
  return d.toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "long" });
}

function formatClock(iso: string) {
  return new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

function durationLabel(start: string, end: string) {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  if (!Number.isFinite(ms) || ms <= 0) return null;
  const mins = Math.round(ms / 60000);
  if (mins < 60) return `${mins} phút`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h${m}` : `${h} giờ`;
}

function categoryTone(category?: string) {
  const c = (category || "").toLowerCase();
  if (c.includes("yoga") || c.includes("pilates") || c.includes("stretch"))
    return { bar: "bg-teal-500", soft: "text-teal-300", edge: "border-teal-500/50" };
  if (c.includes("zumba") || c.includes("dance") || c.includes("nhảy"))
    return { bar: "bg-rose-400", soft: "text-rose-300", edge: "border-rose-400/50" };
  if (c.includes("hiit") || c.includes("cardio") || c.includes("spin"))
    return { bar: "bg-[#da1f27]", soft: "text-[#ff8a90]", edge: "border-[#da1f27]/55" };
  if (c.includes("strength") || c.includes("sức") || c.includes("pump"))
    return { bar: "bg-amber-500", soft: "text-amber-300", edge: "border-amber-500/50" };
  return { bar: "bg-zinc-400", soft: "text-zinc-400", edge: "border-white/20" };
}

function ClassesBody() {
  const [sessions, setSessions] = useState<ClassSession[]>([]);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [active, setActive] = useState<UserGymMembership | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [justBooked, setJustBooked] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    Promise.all([
      fetchUpcomingClassSessions(),
      fetchMyClassBookings().catch(() => ({ data: [] })),
      fetchMyGymMemberships().catch(() => ({ active: null, data: [] })),
    ])
      .then(([s, b, m]) => {
        setSessions(s.data || []);
        setBookings(b.data || []);
        setActive(m.active || null);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Không tải được"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const canBookClasses = Boolean(active && active.includes_classes !== false);
  const myBooked = useMemo(() => bookings.filter((b) => b.status === "booked"), [bookings]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    sessions.forEach((s) => {
      if (s.category?.trim()) set.add(s.category.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "vi"));
  }, [sessions]);

  const filtered = useMemo(() => {
    if (filter === "all") return sessions;
    return sessions.filter((s) => (s.category || "").trim() === filter);
  }, [sessions, filter]);

  const grouped = useMemo(() => {
    const map = new Map<string, ClassSession[]>();
    for (const s of filtered) {
      const k = dayKey(s.starts_at);
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(s);
    }
    return Array.from(map.entries()).map(([, rows]) => ({
      heading: formatDayHeading(rows[0].starts_at),
      rows: rows.sort((a, b) => +new Date(a.starts_at) - +new Date(b.starts_at)),
    }));
  }, [filtered]);

  async function book(id: number) {
    setBusyId(id);
    setError(null);
    try {
      await bookClassSession(id);
      setJustBooked(id);
      window.setTimeout(() => setJustBooked(null), 1600);
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Đặt lớp thất bại");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="relative min-h-[70vh] overflow-hidden bg-[#080808] light:bg-[#f6f5f3]">
      {/* —— Hero —— */}
      <section className="relative isolate min-h-[52vh] overflow-hidden border-b border-white/10 light:border-black/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={HERO_IMG}
          alt=""
          className="motion-kenburns absolute inset-0 h-full w-full object-cover object-[center_35%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-black/40" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-12deg, transparent, transparent 18px, rgba(218,31,39,0.35) 18px, rgba(218,31,39,0.35) 19px)",
          }}
        />

        <div className="relative mx-auto flex min-h-[52vh] max-w-6xl flex-col justify-end px-4 pb-12 pt-24 sm:px-6 sm:pb-14">
          <Link
            href="/membership"
            className="motion-fade-up mb-5 inline-flex w-fit text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-400 transition hover:text-white"
          >
            ← Thẻ hội viên
          </Link>
          <p className="motion-fade-up text-[11px] font-semibold uppercase tracking-[0.28em] text-[#da1f27]">
            TrongCon · Studio
          </p>
          <h1 className="motion-fade-up-delay mt-3 max-w-xl font-display text-5xl leading-[0.92] tracking-wide text-white sm:text-7xl">
            LỚP NHÓM
          </h1>
          <p className="motion-fade-up-delay-2 mt-4 max-w-md text-sm leading-relaxed text-zinc-300 sm:text-base">
            Yoga, HIIT, Zumba… — chọn buổi, giữ chỗ. Cần thẻ còn hạn và gói có lớp nhóm.
          </p>

          <div className="motion-fade-up-delay-2 mt-8 flex flex-wrap items-center gap-4">
            {canBookClasses ? (
              <div className="flex items-center gap-3 border-l-2 border-[#da1f27] pl-4">
                <span className="relative flex h-2 w-2">
                  <span className="coach-live-dot absolute inset-0" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-white">{active?.plan_name || "Thẻ đang dùng"}</p>
                  <p className="text-[11px] text-zinc-400">
                    Đến {active ? new Date(active.end_date).toLocaleDateString("vi-VN") : "—"} · Được đặt lớp
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <p className="max-w-sm text-sm text-zinc-300">
                  {active
                    ? "Thẻ hiện tại không gồm lớp nhóm."
                    : "Chưa có thẻ active — mở quyền đặt lớp trong vài phút."}
                </p>
                <Link
                  href="/membership"
                  className="inline-flex items-center bg-[#da1f27] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#e8353d]"
                >
                  Mua / gia hạn thẻ
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        {error ? (
          <p className="mb-6 border-l-2 border-[#da1f27] bg-[#da1f27]/10 px-4 py-3 text-sm text-[#ff8a90]">{error}</p>
        ) : null}

        {/* —— Already booked —— */}
        {myBooked.length > 0 ? (
          <section className="mb-14 motion-fade-up">
            <div className="flex items-end justify-between gap-4 border-b border-white/10 light:border-black/10 pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#da1f27]">Lịch của bạn</p>
                <h2 className="mt-1 font-display text-2xl tracking-wide text-white light:text-zinc-900 sm:text-3xl">ĐÃ GIỮ CHỖ</h2>
              </div>
              <p className="text-xs text-zinc-500">{myBooked.length} buổi</p>
            </div>
            <ul className="mt-6 grid gap-0 sm:grid-cols-2 lg:grid-cols-3">
              {myBooked.map((b, i) => (
                <li
                  key={b.id}
                  className="group relative border-b border-white/8 light:border-black/10 py-5 pr-4 sm:border-r sm:border-b-0 sm:px-5 sm:py-6 [&:nth-child(3n)]:sm:border-r-0"
                  style={{ animationDelay: `${i * 0.06}s` }}
                >
                  <p className="font-display text-3xl tabular-nums tracking-wide text-white light:text-zinc-900">
                    {formatClock(b.starts_at)}
                  </p>
                  <p className="mt-2 text-sm font-medium text-zinc-200 light:text-zinc-600">{b.class_name || "Lớp nhóm"}</p>
                  <p className="mt-1 text-xs capitalize text-zinc-500">
                    {new Date(b.starts_at).toLocaleDateString("vi-VN", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                  <span className="mt-3 inline-block text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-400/90">
                    Đã đặt
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* —— Upcoming schedule —— */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 light:border-black/10 pb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#da1f27]">Lịch studio</p>
              <h2 className="mt-1 font-display text-2xl tracking-wide text-white light:text-zinc-900 sm:text-3xl">SẮP DIỄN RA</h2>
            </div>
            {categories.length > 0 ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className={`uppercase tracking-[0.14em] transition ${
                    filter === "all" ? "text-white light:text-zinc-900" : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  Tất cả
                  {filter === "all" ? <span className="mt-1 block h-px w-full bg-[#da1f27]" /> : null}
                </button>
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setFilter(c)}
                    className={`uppercase tracking-[0.14em] transition ${
                      filter === c ? "text-white light:text-zinc-900" : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    {c}
                    {filter === c ? <span className="mt-1 block h-px w-full bg-[#da1f27]" /> : null}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {loading ? (
            <div className="mt-10 space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-24 animate-pulse bg-white/[0.04] light:bg-black/5" />
              ))}
            </div>
          ) : grouped.length === 0 ? (
            <div className="mt-12 max-w-lg">
              <p className="font-display text-3xl tracking-wide text-zinc-600 light:text-zinc-500">CHƯA CÓ LỊCH</p>
              <p className="mt-3 text-sm text-zinc-500">
                Admin sẽ mở các buổi lớp nhóm tại đây. Quay lại sau hoặc kiểm tra thẻ hội viên.
              </p>
              <Link href="/membership" className="mt-6 inline-block text-sm text-[#ff8a90] hover:text-white">
                Xem thẻ hội viên →
              </Link>
            </div>
          ) : (
            <div className="mt-2">
              {grouped.map((g) => (
                <div key={g.heading} className="border-b border-white/8 light:border-black/10 py-8 last:border-b-0">
                  <h3 className="font-display text-xl tracking-wide text-zinc-400 light:text-zinc-600 sm:text-2xl">{g.heading}</h3>
                  <ul className="mt-5 space-y-0">
                    {g.rows.map((s, idx) => {
                      const full = s.booked_count >= s.capacity;
                      const left = Math.max(0, s.capacity - s.booked_count);
                      const pct = s.capacity > 0 ? Math.min(100, (s.booked_count / s.capacity) * 100) : 0;
                      const tone = categoryTone(s.category);
                      const dur = durationLabel(s.starts_at, s.ends_at);
                      const flash = justBooked === s.id;
                      return (
                        <li
                          key={s.id}
                          className={`group grid gap-4 border-t border-white/8 light:border-black/10 py-6 transition sm:grid-cols-[5.5rem_1fr_auto] sm:items-center sm:gap-6 ${
                            flash ? "bg-[#da1f27]/10" : "hover:bg-white/[0.02]"
                          }`}
                          style={{ animation: "fadeUp 0.55s ease both", animationDelay: `${Math.min(idx, 6) * 0.05}s` }}
                        >
                          <div>
                            <p className="font-display text-3xl tabular-nums leading-none tracking-wide text-white light:text-zinc-900 sm:text-4xl">
                              {formatClock(s.starts_at)}
                            </p>
                            {dur ? <p className="mt-2 text-[11px] text-zinc-500">{dur}</p> : null}
                          </div>

                          <div className={`border-l-2 pl-4 ${tone.edge}`}>
                            <p className="text-lg font-semibold text-white light:text-zinc-900 sm:text-xl">
                              {s.class_name || `Lớp #${s.group_class_id}`}
                            </p>
                            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
                              {s.category ? <span className={tone.soft}>{s.category}</span> : null}
                              {s.category && s.branch_name ? <span className="text-zinc-600 light:text-zinc-500">·</span> : null}
                              {s.branch_name ? <span>{s.branch_name}</span> : null}
                            </p>
                            <div className="mt-4 max-w-xs">
                              <div className="flex justify-between text-[10px] uppercase tracking-wider text-zinc-500">
                                <span>
                                  {s.booked_count}/{s.capacity} chỗ
                                </span>
                                <span>{full ? "Hết chỗ" : `Còn ${left}`}</span>
                              </div>
                              <div className="mt-1.5 h-[3px] overflow-hidden bg-white/10 light:bg-black/10">
                                <div
                                  className={`h-full transition-all duration-700 ${full ? "bg-zinc-500" : tone.bar}`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="sm:justify-self-end">
                            <button
                              type="button"
                              disabled={full || busyId !== null || !canBookClasses}
                              onClick={() => void book(s.id)}
                              className="w-full min-w-[7.5rem] bg-[#da1f27] px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white transition enabled:hover:bg-[#e8353d] disabled:cursor-not-allowed disabled:bg-zinc-800 light:disabled:bg-zinc-100 disabled:text-zinc-500 sm:w-auto"
                            >
                              {!canBookClasses
                                ? "Cần thẻ"
                                : full
                                  ? "Hết chỗ"
                                  : busyId === s.id
                                    ? "Đang giữ…"
                                    : flash
                                      ? "Đã giữ!"
                                      : "Giữ chỗ"}
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function ClassesPage() {
  return (
    <RequireAuth>
      <ClassesBody />
    </RequireAuth>
  );
}
