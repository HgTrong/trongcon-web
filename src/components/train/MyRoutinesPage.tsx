"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ApplyEnrollmentButton from "@/components/train/ApplyEnrollmentButton";
import MemberPageShell from "@/components/member/MemberPageShell";
import { useAuth } from "@/context/AuthProvider";
import { isPTUser } from "@/lib/user-utils";
import { ApiError } from "@/lib/api";
import { fetchRoutines, fetchWorkouts } from "@/lib/catalog-api";
import type { Routine, Workout } from "@/lib/catalog-types";
import {
  createMyRoutine,
  deleteMyRoutine,
  getMyRoutine,
  listMyRoutines,
  listMyWorkouts,
  updateMyRoutine,
} from "@/lib/train-api";
import type { MyRoutine, MyWorkout } from "@/lib/train-types";

export default function MyRoutinesPage() {
  const [list, setList] = useState<MyRoutine[]>([]);
  const [publicRoutines, setPublicRoutines] = useState<Routine[]>([]);
  const [publicWorkouts, setPublicWorkouts] = useState<Workout[]>([]);
  const [error, setError] = useState<string | null>(null);

  function reload() {
    listMyRoutines()
      .then((r) => setList(r.data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Không tải được dữ liệu"));
  }

  useEffect(() => {
    reload();
    Promise.all([fetchRoutines(), fetchWorkouts({ limit: 24, order_by: "title", order_dir: "ASC" })])
      .then(([routines, workouts]) => {
        setPublicRoutines(routines.data);
        setPublicWorkouts(workouts.data);
      })
      .catch(() => {});
  }, []);

  async function remove(id: number) {
    if (!confirm("Xóa lịch tập này?")) return;
    try {
      await deleteMyRoutine(id);
      setList((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Xóa thất bại");
    }
  }

  return (
    <MemberPageShell
      title="LỊCH TẬP CỦA TÔI"
      subtitle="Tự tạo lịch tập của riêng bạn, hoặc áp dụng một lịch tập / buổi tập công khai trong N tuần."
    >
      <div className="flex flex-wrap gap-3">
        <Link
          href="/train/routines/new"
          className="inline-flex rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
        >
          Tạo lịch tập mới
        </Link>
        <Link
          href="/workouts"
          className="inline-flex rounded-md border border-white/14 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/35"
        >
          Xem buổi tập công khai
        </Link>
        <Link
          href="/routines"
          className="inline-flex rounded-md border border-white/14 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/35"
        >
          Xem lịch tập công khai
        </Link>
      </div>

      {error ? <p className="mt-4 text-sm text-[#ff8a90]">{error}</p> : null}

      <section className="mt-10">
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Của bạn</h2>
        <ul className="mt-4 space-y-3">
          {list.length === 0 ? (
            <li className="rounded-xl border border-white/8 bg-[#111] px-5 py-8 text-center text-sm text-zinc-500">
              Bạn chưa có lịch tập cá nhân nào. Hãy tạo mới, hoặc áp dụng từ danh mục dưới đây.
            </li>
          ) : (
            list.map((r) => (
              <li key={r.id} className="rounded-xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/train/routines/${r.id}`}
                      className="font-display text-xl text-white light:text-zinc-900 hover:text-[#ff8a90]"
                    >
                      {r.title}
                    </Link>
                    <p className="mt-1 text-xs text-zinc-500">
                      {r.workout_count} buổi · {r.exercise_count} bài tập · {r.difficulty}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <ApplyEnrollmentButton routineId={r.id} onError={setError} />
                    <Link
                      href={`/train/routines/${r.id}`}
                      className="rounded-md border border-white/14 light:border-black/10 px-3 py-1.5 text-sm text-zinc-300 light:text-zinc-600"
                    >
                      Sửa
                    </Link>
                    <button
                      type="button"
                      onClick={() => void remove(r.id)}
                      className="rounded-md px-3 py-1.5 text-sm text-zinc-500 hover:text-[#ff8a90]"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
              Lịch tập công khai
            </h2>
            <p className="mt-1 text-sm text-zinc-500">Lịch tập nhiều buổi từ danh mục — áp dụng ngay.</p>
          </div>
          <Link href="/routines" className="text-xs text-[#ff8a90] hover:text-white">
            Xem tất cả →
          </Link>
        </div>
        <ul className="mt-4 space-y-2">
          {publicRoutines.length === 0 ? (
            <li className="text-sm text-zinc-600 light:text-zinc-500">Chưa có lịch tập công khai nào được đăng.</li>
          ) : (
            publicRoutines.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white px-4 py-3"
              >
                <div>
                  <Link href={`/routines/${r.id}`} className="text-sm font-medium text-white light:text-zinc-900 hover:text-[#ff8a90]">
                    {r.title}
                  </Link>
                  <p className="text-xs text-zinc-500">
                    {r.workout_count} buổi · {r.exercise_count} bài tập · {r.difficulty}
                  </p>
                </div>
                <ApplyEnrollmentButton routineId={r.id} onError={setError} label="Áp dụng" />
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
              Buổi tập công khai
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Buổi tập đơn — áp dụng theo lịch tập 1 lần/tuần trong N tuần.
            </p>
          </div>
          <Link href="/workouts" className="text-xs text-[#ff8a90] hover:text-white">
            Xem tất cả →
          </Link>
        </div>
        <ul className="mt-4 space-y-2">
          {publicWorkouts.length === 0 ? (
            <li className="text-sm text-zinc-600 light:text-zinc-500">Chưa có buổi tập công khai nào.</li>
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
                    {w.exercise_count} bài tập · {w.total_sets} set · {w.difficulty} · {w.goal}
                  </p>
                </div>
                <ApplyEnrollmentButton workoutId={w.id} onError={setError} label="Áp dụng" />
              </li>
            ))
          )}
        </ul>
      </section>
    </MemberPageShell>
  );
}

type EditorProps = { routineId?: number };

type PickerWorkout = { id: number; title: string; exercise_count: number; source: "mine" | "public" };

export function RoutineEditorPage({ routineId }: EditorProps) {
  const router = useRouter();
  const { user } = useAuth();
  const isPT = isPTUser(user);
  const backHref = isPT ? "/pt/content" : "/train/routines";
  const isEdit = Boolean(routineId);
  const [isPublic, setIsPublic] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("novice");
  const [workoutIds, setWorkoutIds] = useState<number[]>([]);
  const [pickers, setPickers] = useState<PickerWorkout[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      listMyWorkouts().catch(() => ({ data: [] as MyWorkout[] })),
      fetchWorkouts({ limit: 50, order_by: "title", order_dir: "ASC" }).catch(() => ({
        data: [] as Workout[],
      })),
    ]).then(([mine, pub]) => {
      const rows: PickerWorkout[] = [
        ...mine.data.map((w) => ({
          id: w.id,
          title: w.title,
          exercise_count: w.exercise_count,
          source: "mine" as const,
        })),
        ...pub.data.map((w) => ({
          id: w.id,
          title: w.title,
          exercise_count: w.exercise_count,
          source: "public" as const,
        })),
      ];
      // de-dupe by id (personal won't collide with catalog ids normally)
      const seen = new Set<number>();
      setPickers(rows.filter((r) => (seen.has(r.id) ? false : (seen.add(r.id), true))));
    });
  }, []);

  useEffect(() => {
    if (!routineId) return;
    getMyRoutine(routineId)
      .then((r) => {
        setTitle(r.title);
        setDescription(r.description || "");
        setDifficulty(r.difficulty);
        setIsPublic(Boolean(r.is_public));
        setWorkoutIds(r.items.map((i) => i.workout_id));
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Tải dữ liệu thất bại"));
  }, [routineId]);

  function toggleWorkout(id: number) {
    setWorkoutIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function move(id: number, dir: -1 | 1) {
    setWorkoutIds((prev) => {
      const idx = prev.indexOf(id);
      if (idx < 0) return prev;
      const next = [...prev];
      const j = idx + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[idx], next[j]] = [next[j], next[idx]];
      return next;
    });
  }

  async function save() {
    if (!title.trim()) {
      setError("Vui lòng nhập tiêu đề");
      return;
    }
    if (workoutIds.length === 0) {
      setError("Thêm ít nhất một buổi tập");
      return;
    }
    setSaving(true);
    setError(null);
    const body = {
      title: title.trim(),
      description,
      difficulty,
      // Keep the current visibility when editing; publishing is done from the studio.
      is_public: isEdit ? isPublic : false,
      items: workoutIds.map((workout_id) => ({ workout_id })),
    };
    try {
      if (isEdit && routineId) await updateMyRoutine(routineId, body);
      else await createMyRoutine(body);
      router.push(backHref);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Lưu thất bại");
    } finally {
      setSaving(false);
    }
  }

  const byId = new Map(pickers.map((w) => [w.id, w]));
  const mine = pickers.filter((w) => w.source === "mine");
  const pub = pickers.filter((w) => w.source === "public");

  return (
    <MemberPageShell title={isEdit ? "SỬA LỊCH TẬP" : "TẠO LỊCH TẬP MỚI"} subtitle="Kết hợp buổi tập của bạn với các buổi tập trong danh mục công khai.">
      <div className="mx-auto max-w-2xl space-y-5">
        <Link href={backHref} className="text-xs uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]">
          {isPT ? "← Nội dung của tôi" : "← Lịch tập của tôi"}
        </Link>
        {error ? <p className="text-sm text-[#ff8a90]">{error}</p> : null}

        <label className="block text-sm text-zinc-400 light:text-zinc-600">
          Tiêu đề
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-md border border-white/12 light:border-black/10 bg-black/40 px-3 py-2 text-white light:text-zinc-900 outline-none focus:border-[#da1f27]/50"
          />
        </label>
        <label className="block text-sm text-zinc-400 light:text-zinc-600">
          Mô tả
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="mt-1 w-full rounded-md border border-white/12 light:border-black/10 bg-black/40 px-3 py-2 text-white light:text-zinc-900 outline-none focus:border-[#da1f27]/50"
          />
        </label>
        <label className="block text-sm text-zinc-400 light:text-zinc-600">
          Độ khó
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="mt-1 w-full rounded-md border border-white/12 light:border-black/10 bg-black/40 px-3 py-2 text-white light:text-zinc-900"
          >
            <option value="novice">Mới bắt đầu</option>
            <option value="intermediate">Trung bình</option>
            <option value="advanced">Nâng cao</option>
          </select>
        </label>

        <div>
          <p className="text-sm text-zinc-400 light:text-zinc-600">Các buổi đã chọn (thứ tự = số thứ tự buổi)</p>
          <ul className="mt-2 space-y-2">
            {workoutIds.map((id, i) => (
              <li key={`${id}-${i}`} className="flex items-center gap-2 rounded-lg border border-white/8 light:border-black/10 bg-[#111] light:bg-white px-3 py-2">
                <span className="text-xs text-zinc-500">Buổi {i + 1}</span>
                <span className="flex-1 text-sm text-white light:text-zinc-900">
                  {byId.get(id)?.title ?? `#${id}`}
                  {byId.get(id)?.source === "public" ? (
                    <span className="ml-2 text-[10px] uppercase text-zinc-600 light:text-zinc-500">công khai</span>
                  ) : null}
                </span>
                <button type="button" onClick={() => move(id, -1)} className="text-xs text-zinc-500">
                  ↑
                </button>
                <button type="button" onClick={() => move(id, 1)} className="text-xs text-zinc-500">
                  ↓
                </button>
                <button type="button" onClick={() => toggleWorkout(id)} className="text-xs text-[#ff8a90]">
                  Xóa
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm text-zinc-400 light:text-zinc-600">Buổi tập của bạn</p>
          {mine.length === 0 ? (
            <p className="mt-2 text-sm text-zinc-600 light:text-zinc-500">
              Chưa có buổi tập nào.{" "}
              <Link href="/train/workouts/new" className="text-[#da1f27]">
                Tạo mới
              </Link>{" "}
              hoặc chọn buổi tập công khai dưới đây.
            </p>
          ) : (
            <ul className="mt-2 max-h-40 space-y-1 overflow-auto">
              {mine.map((w) => (
                <li key={w.id}>
                  <button
                    type="button"
                    disabled={workoutIds.includes(w.id)}
                    onClick={() => toggleWorkout(w.id)}
                    className="w-full rounded-md px-3 py-2 text-left text-sm text-zinc-300 light:text-zinc-600 hover:bg-white/5 light:hover:bg-black/5 disabled:opacity-40"
                  >
                    {w.title} · {w.exercise_count} bài tập
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <p className="text-sm text-zinc-400 light:text-zinc-600">Buổi tập công khai trong danh mục</p>
          {pub.length === 0 ? (
            <p className="mt-2 text-sm text-zinc-600 light:text-zinc-500">Danh mục trống.</p>
          ) : (
            <ul className="mt-2 max-h-56 space-y-1 overflow-auto">
              {pub.map((w) => (
                <li key={w.id}>
                  <button
                    type="button"
                    disabled={workoutIds.includes(w.id)}
                    onClick={() => toggleWorkout(w.id)}
                    className="w-full rounded-md px-3 py-2 text-left text-sm text-zinc-300 light:text-zinc-600 hover:bg-white/5 light:hover:bg-black/5 disabled:opacity-40"
                  >
                    {w.title} · {w.exercise_count} bài tập
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => void save()}
          className="rounded-md bg-[#da1f27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
        >
          {saving ? "Đang lưu…" : "Lưu lịch tập"}
        </button>
      </div>
    </MemberPageShell>
  );
}
