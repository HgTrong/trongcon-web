"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import ApplyEnrollmentButton from "@/components/train/ApplyEnrollmentButton";
import MemberPageShell from "@/components/member/MemberPageShell";
import { ApiError } from "@/lib/api";
import { fetchRoutines, fetchWorkouts } from "@/lib/catalog-api";
import type { Routine, Workout } from "@/lib/catalog-types";
import {
  cancelEnrollment,
  compareEnrollment,
  getEnrollment,
  getThisWeekEnrollment,
  startSlot,
} from "@/lib/train-api";
import type { EnrollmentCompare, EnrollmentSlot, TrainingEnrollment } from "@/lib/train-types";

function enrollmentStatusLabel(status: string) {
  switch (status) {
    case "active":
      return "Đang hoạt động";
    case "completed":
      return "Đã hoàn thành";
    case "canceled":
    case "cancelled":
      return "Đã hủy";
    default:
      return status;
  }
}

function slotStatusLabel(status: string | undefined) {
  switch (status) {
    case "completed":
      return "Đã hoàn thành";
    case "in_progress":
      return "Đang diễn ra";
    case "pending":
      return "Chưa bắt đầu";
    default:
      return status || "Chưa bắt đầu";
  }
}

function currentWeekIndex(en: TrainingEnrollment): number {
  const start = new Date(en.start_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  start.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((today.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
  if (diffDays < 0) return 1;
  const week = Math.floor(diffDays / 7) + 1;
  return Math.min(Math.max(week, 1), en.weeks);
}

export default function ThisWeekPage() {
  const router = useRouter();
  const [en, setEn] = useState<TrainingEnrollment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [publicRoutines, setPublicRoutines] = useState<Routine[]>([]);
  const [publicWorkouts, setPublicWorkouts] = useState<Workout[]>([]);

  useEffect(() => {
    getThisWeekEnrollment()
      .then(setEn)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) {
          setEn(null);
          setError(null);
        } else {
          setError(err instanceof ApiError ? err.message : "Không tải được dữ liệu");
        }
      });
  }, []);

  useEffect(() => {
    if (en) return;
    Promise.all([
      fetchRoutines(),
      fetchWorkouts({ limit: 12, order_by: "title", order_dir: "ASC" }),
    ])
      .then(([routines, workouts]) => {
        setPublicRoutines(routines.data.slice(0, 6));
        setPublicWorkouts(workouts.data.slice(0, 8));
      })
      .catch(() => {});
  }, [en]);

  const week = en ? currentWeekIndex(en) : 1;
  const slots = useMemo(
    () => (en ? en.slots.filter((s) => s.week_index === week) : []),
    [en, week],
  );

  async function logSlot(slot: EnrollmentSlot) {
    setBusy(slot.id);
    try {
      if (slot.session_id) {
        router.push(`/train/sessions/${slot.session_id}`);
        return;
      }
      const session = await startSlot(slot.id);
      router.push(`/train/sessions/${session.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không thể bắt đầu buổi tập");
      setBusy(null);
    }
  }

  return (
    <MemberPageShell title="TUẦN NÀY" subtitle="Ghi nhận buổi tập được lên kế hoạch hôm nay từ chương trình đang theo.">
      {error ? <p className="text-sm text-[#ff8a90]">{error}</p> : null}

      {!en ? (
        <div className="mt-6 space-y-8">
          <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#111] light:bg-white px-5 py-8 text-center">
            <p className="text-sm text-zinc-400 light:text-zinc-600">Chưa có chương trình đang theo.</p>
            <p className="mt-1 text-sm text-zinc-600 light:text-zinc-500">
              Áp dụng một workout/chương trình công khai dưới đây, hoặc tự tạo chương trình của riêng bạn.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Link
                href="/train/routines/new"
                className="inline-flex rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white"
              >
                Tạo chương trình của tôi
              </Link>
              <Link
                href="/train/routines"
                className="inline-flex rounded-md border border-white/14 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600"
              >
                Chương trình của tôi
              </Link>
            </div>
          </div>

          <section>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
              Áp dụng một chương trình công khai
            </h2>
            <ul className="mt-3 space-y-2">
              {publicRoutines.length === 0 ? (
                <li className="text-sm text-zinc-600 light:text-zinc-500">Chưa có chương trình công khai nào.</li>
              ) : (
                publicRoutines.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-white light:text-zinc-900">{r.title}</p>
                      <p className="text-xs text-zinc-500">
                        {r.workout_count} ngày · {r.difficulty}
                      </p>
                    </div>
                    <ApplyEnrollmentButton routineId={r.id} onError={setError} />
                  </li>
                ))
              )}
            </ul>
          </section>

          <section>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
              Hoặc áp dụng một workout công khai
            </h2>
            <p className="mt-1 text-xs text-zinc-600">Lên lịch buổi tập đó mỗi tuần một lần, kéo dài trong N tuần.</p>
            <ul className="mt-3 space-y-2">
              {publicWorkouts.length === 0 ? (
                <li className="text-sm text-zinc-600 light:text-zinc-500">Chưa có workout công khai nào.</li>
              ) : (
                publicWorkouts.map((w) => (
                  <li
                    key={w.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white px-4 py-3"
                  >
                    <div>
                      <Link href={`/workouts/${w.id}`} className="text-sm font-medium text-white light:text-zinc-900 hover:text-[#ff8a90]">
                        {w.title}
                      </Link>
                      <p className="text-xs text-zinc-500">
                        {w.exercise_count} bài tập · {w.difficulty}
                      </p>
                    </div>
                    <ApplyEnrollmentButton workoutId={w.id} onError={setError} />
                  </li>
                ))
              )}
            </ul>
          </section>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-[#da1f27]">{en.title}</p>
              <p className="font-display text-2xl text-white light:text-zinc-900">
                Tuần {week} / {en.weeks}
              </p>
              <p className="text-xs text-zinc-500">
                Bắt đầu {en.start_date.slice(0, 10)} · trạng thái {enrollmentStatusLabel(en.status)}
              </p>
            </div>
            <Link href={`/train/enrollments/${en.id}`} className="text-sm text-[#ff8a90] hover:text-white light:hover:text-zinc-900">
              Xem toàn bộ lịch & so sánh →
            </Link>
          </div>

          <ul className="space-y-2">
            {slots.map((slot) => {
              const done = slot.session_status === "completed";
              const started = Boolean(slot.session_id);
              return (
                <li
                  key={slot.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-white light:text-zinc-900">
                      Ngày {slot.day_index + 1}: {slot.workout_title}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {done ? "Đã hoàn thành" : started ? "Đang diễn ra" : "Chưa bắt đầu"}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy === slot.id}
                    onClick={() => void logSlot(slot)}
                    className="rounded-md bg-[#da1f27] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
                  >
                    {done ? "Xem lịch sử" : started ? "Tiếp tục" : "Ghi nhận"}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </MemberPageShell>
  );
}

export function EnrollmentDetailPage({ enrollmentId }: { enrollmentId: number }) {
  const router = useRouter();
  const [en, setEn] = useState<TrainingEnrollment | null>(null);
  const [compare, setCompare] = useState<EnrollmentCompare | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);

  useEffect(() => {
    getEnrollment(enrollmentId)
      .then(setEn)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Tải dữ liệu thất bại"));
    compareEnrollment(enrollmentId)
      .then(setCompare)
      .catch(() => setCompare(null));
  }, [enrollmentId]);

  async function logSlot(slot: EnrollmentSlot) {
    setBusy(slot.id);
    try {
      if (slot.session_id) {
        router.push(`/train/sessions/${slot.session_id}`);
        return;
      }
      const session = await startSlot(slot.id);
      router.push(`/train/sessions/${session.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không thể bắt đầu buổi tập");
      setBusy(null);
    }
  }

  async function onCancel() {
    if (!confirm("Hủy chương trình này?")) return;
    try {
      const updated = await cancelEnrollment(enrollmentId);
      setEn(updated);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Hủy thất bại");
    }
  }

  if (!en && !error) {
    return (
      <MemberPageShell title="CHƯƠNG TRÌNH" subtitle="Đang tải…">
        <p className="text-sm text-zinc-500">Đang tải…</p>
      </MemberPageShell>
    );
  }

  if (!en) {
    return (
      <MemberPageShell title="CHƯƠNG TRÌNH" subtitle="Không tìm thấy">
        <p className="text-sm text-[#ff8a90]">{error}</p>
      </MemberPageShell>
    );
  }

  const byWeek = new Map<number, EnrollmentSlot[]>();
  for (const slot of en.slots) {
    const arr = byWeek.get(slot.week_index) ?? [];
    arr.push(slot);
    byWeek.set(slot.week_index, arr);
  }

  return (
    <MemberPageShell title={en.title} subtitle={`${en.weeks} tuần · ${enrollmentStatusLabel(en.status)}`}>
      <div className="flex flex-wrap gap-3">
        <Link href="/train/this-week" className="text-xs uppercase text-zinc-500 hover:text-[#da1f27]">
          ← Tuần này
        </Link>
        {en.status === "active" ? (
          <button type="button" onClick={() => void onCancel()} className="text-xs text-zinc-500 hover:text-[#ff8a90]">
            Hủy chương trình
          </button>
        ) : null}
      </div>

      {error ? <p className="mt-3 text-sm text-[#ff8a90]">{error}</p> : null}

      <div className="mt-8 space-y-8">
        {Array.from(byWeek.entries()).map(([week, weekSlots]) => (
          <section key={week}>
            <h2 className="font-display text-xl text-white light:text-zinc-900">Tuần {week}</h2>
            <ul className="mt-3 space-y-2">
              {weekSlots.map((slot) => (
                <li
                  key={slot.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/8 light:border-black/10 bg-[#111] light:bg-white px-4 py-3"
                >
                  <span className="text-sm text-zinc-300 light:text-zinc-600">
                    Ngày {slot.day_index + 1}: {slot.workout_title}
                    <span className="ml-2 text-xs text-zinc-600 light:text-zinc-500">{slotStatusLabel(slot.session_status)}</span>
                  </span>
                  <button
                    type="button"
                    disabled={busy === slot.id || en.status !== "active"}
                    onClick={() => void logSlot(slot)}
                    className="rounded-md border border-white/14 light:border-black/10 px-3 py-1 text-xs text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/35 disabled:opacity-40"
                  >
                    {slot.session_id ? "Mở" : "Ghi nhận"}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {compare && compare.weeks.some((w) => w.exercises.length > 0) ? (
        <section className="mt-12">
          <h2 className="font-display text-2xl text-white light:text-zinc-900">Khối lượng tập theo từng tuần</h2>
          <p className="mt-1 text-sm text-zinc-500">Khối lượng = Σ (kg × số lần lặp) trên các set đã hoàn thành.</p>
          <div className="mt-4 space-y-4">
            {compare.weeks.map((w) => (
              <div key={w.week_index} className="rounded-xl border border-white/8 light:border-black/10 bg-[#111] light:bg-white p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-white light:text-zinc-900">Tuần {w.week_index}</span>
                  <span className="text-zinc-500">{Math.round(w.total_volume)} kg khối lượng</span>
                </div>
                <ul className="mt-2 space-y-1">
                  {w.exercises.map((ex) => (
                    <li key={ex.exercise_id} className="flex flex-wrap justify-between gap-2 text-xs text-zinc-400 light:text-zinc-600">
                      <span>{ex.exercise_name}</span>
                      <span>
                        {Math.round(ex.volume)}
                        {ex.delta_volume != null ? (
                          <span className={ex.delta_volume >= 0 ? "text-emerald-400" : "text-[#ff8a90]"}>
                            {" "}
                            ({ex.delta_volume >= 0 ? "+" : ""}
                            {Math.round(ex.delta_volume)})
                          </span>
                        ) : null}
                        {ex.best_weight != null ? ` · tốt nhất ${ex.best_weight}kg×${ex.best_reps ?? "—"}` : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </MemberPageShell>
  );
}
