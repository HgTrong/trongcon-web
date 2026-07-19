"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ApplyEnrollmentButton from "@/components/train/ApplyEnrollmentButton";
import MemberPageShell from "@/components/member/MemberPageShell";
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
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load"));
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
    if (!confirm("Delete this program?")) return;
    try {
      await deleteMyRoutine(id);
      setList((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed");
    }
  }

  return (
    <MemberPageShell
      title="MY PROGRAMS"
      subtitle="Build your own, or apply a public program / workout for N weeks."
    >
      <div className="flex flex-wrap gap-3">
        <Link
          href="/train/routines/new"
          className="inline-flex rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
        >
          New program
        </Link>
        <Link
          href="/workouts"
          className="inline-flex rounded-md border border-white/14 px-4 py-2 text-sm text-zinc-300 hover:border-[#da1f27]/35"
        >
          Browse public workouts
        </Link>
        <Link
          href="/routines"
          className="inline-flex rounded-md border border-white/14 px-4 py-2 text-sm text-zinc-300 hover:border-[#da1f27]/35"
        >
          Browse public programs
        </Link>
      </div>

      {error ? <p className="mt-4 text-sm text-[#ff8a90]">{error}</p> : null}

      <section className="mt-10">
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Yours</h2>
        <ul className="mt-4 space-y-3">
          {list.length === 0 ? (
            <li className="rounded-xl border border-white/8 bg-[#111] px-5 py-8 text-center text-sm text-zinc-500">
              No personal programs yet. Create one, or apply from the catalog below.
            </li>
          ) : (
            list.map((r) => (
              <li key={r.id} className="rounded-xl border border-white/10 bg-[#111] px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/train/routines/${r.id}`}
                      className="font-display text-xl text-white hover:text-[#ff8a90]"
                    >
                      {r.title}
                    </Link>
                    <p className="mt-1 text-xs text-zinc-500">
                      {r.workout_count} days · {r.exercise_count} exercises · {r.difficulty}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <ApplyEnrollmentButton routineId={r.id} onError={setError} />
                    <Link
                      href={`/train/routines/${r.id}`}
                      className="rounded-md border border-white/14 px-3 py-1.5 text-sm text-zinc-300"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => void remove(r.id)}
                      className="rounded-md px-3 py-1.5 text-sm text-zinc-500 hover:text-[#ff8a90]"
                    >
                      Delete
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
              Public programs
            </h2>
            <p className="mt-1 text-sm text-zinc-500">Multi-day routines from the catalog — apply as-is.</p>
          </div>
          <Link href="/routines" className="text-xs text-[#ff8a90] hover:text-white">
            See all →
          </Link>
        </div>
        <ul className="mt-4 space-y-2">
          {publicRoutines.length === 0 ? (
            <li className="text-sm text-zinc-600">No public programs published yet.</li>
          ) : (
            publicRoutines.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#111] px-4 py-3"
              >
                <div>
                  <Link href={`/routines/${r.id}`} className="text-sm font-medium text-white hover:text-[#ff8a90]">
                    {r.title}
                  </Link>
                  <p className="text-xs text-zinc-500">
                    {r.workout_count} days · {r.exercise_count} exercises · {r.difficulty}
                  </p>
                </div>
                <ApplyEnrollmentButton routineId={r.id} onError={setError} label="Apply" />
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
              Public workouts
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Single sessions — applying schedules that workout once per week for N weeks.
            </p>
          </div>
          <Link href="/workouts" className="text-xs text-[#ff8a90] hover:text-white">
            See all →
          </Link>
        </div>
        <ul className="mt-4 space-y-2">
          {publicWorkouts.length === 0 ? (
            <li className="text-sm text-zinc-600">No public workouts yet.</li>
          ) : (
            publicWorkouts.map((w) => (
              <li
                key={w.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#111] px-4 py-3"
              >
                <div>
                  <Link href={`/workouts/${w.id}`} className="text-sm font-medium text-white hover:text-[#ff8a90]">
                    {w.title}
                  </Link>
                  <p className="text-xs text-zinc-500">
                    {w.exercise_count} exercises · {w.total_sets} sets · {w.difficulty} · {w.goal}
                  </p>
                </div>
                <ApplyEnrollmentButton workoutId={w.id} onError={setError} label="Apply" />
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
  const isEdit = Boolean(routineId);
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
        setWorkoutIds(r.items.map((i) => i.workout_id));
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Load failed"));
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
      setError("Title is required");
      return;
    }
    if (workoutIds.length === 0) {
      setError("Add at least one workout");
      return;
    }
    setSaving(true);
    setError(null);
    const body = {
      title: title.trim(),
      description,
      difficulty,
      is_public: false,
      items: workoutIds.map((workout_id) => ({ workout_id })),
    };
    try {
      if (isEdit && routineId) await updateMyRoutine(routineId, body);
      else await createMyRoutine(body);
      router.push("/train/routines");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const byId = new Map(pickers.map((w) => [w.id, w]));
  const mine = pickers.filter((w) => w.source === "mine");
  const pub = pickers.filter((w) => w.source === "public");

  return (
    <MemberPageShell title={isEdit ? "EDIT PROGRAM" : "NEW PROGRAM"} subtitle="Mix your workouts and public catalog days.">
      <div className="mx-auto max-w-2xl space-y-5">
        <Link href="/train/routines" className="text-xs uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]">
          ← My programs
        </Link>
        {error ? <p className="text-sm text-[#ff8a90]">{error}</p> : null}

        <label className="block text-sm text-zinc-400">
          Title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-md border border-white/12 bg-black/40 px-3 py-2 text-white outline-none focus:border-[#da1f27]/50"
          />
        </label>
        <label className="block text-sm text-zinc-400">
          Description
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="mt-1 w-full rounded-md border border-white/12 bg-black/40 px-3 py-2 text-white outline-none focus:border-[#da1f27]/50"
          />
        </label>
        <label className="block text-sm text-zinc-400">
          Difficulty
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="mt-1 w-full rounded-md border border-white/12 bg-black/40 px-3 py-2 text-white"
          >
            <option value="novice">Novice</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>

        <div>
          <p className="text-sm text-zinc-400">Selected days (order = day index)</p>
          <ul className="mt-2 space-y-2">
            {workoutIds.map((id, i) => (
              <li key={`${id}-${i}`} className="flex items-center gap-2 rounded-lg border border-white/8 bg-[#111] px-3 py-2">
                <span className="text-xs text-zinc-500">Day {i + 1}</span>
                <span className="flex-1 text-sm text-white">
                  {byId.get(id)?.title ?? `#${id}`}
                  {byId.get(id)?.source === "public" ? (
                    <span className="ml-2 text-[10px] uppercase text-zinc-600">public</span>
                  ) : null}
                </span>
                <button type="button" onClick={() => move(id, -1)} className="text-xs text-zinc-500">
                  ↑
                </button>
                <button type="button" onClick={() => move(id, 1)} className="text-xs text-zinc-500">
                  ↓
                </button>
                <button type="button" onClick={() => toggleWorkout(id)} className="text-xs text-[#ff8a90]">
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm text-zinc-400">Your workouts</p>
          {mine.length === 0 ? (
            <p className="mt-2 text-sm text-zinc-600">
              None yet.{" "}
              <Link href="/train/workouts/new" className="text-[#da1f27]">
                Create one
              </Link>{" "}
              or pick public workouts below.
            </p>
          ) : (
            <ul className="mt-2 max-h-40 space-y-1 overflow-auto">
              {mine.map((w) => (
                <li key={w.id}>
                  <button
                    type="button"
                    disabled={workoutIds.includes(w.id)}
                    onClick={() => toggleWorkout(w.id)}
                    className="w-full rounded-md px-3 py-2 text-left text-sm text-zinc-300 hover:bg-white/5 disabled:opacity-40"
                  >
                    {w.title} · {w.exercise_count} exercises
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <p className="text-sm text-zinc-400">Public catalog workouts</p>
          {pub.length === 0 ? (
            <p className="mt-2 text-sm text-zinc-600">Catalog empty.</p>
          ) : (
            <ul className="mt-2 max-h-56 space-y-1 overflow-auto">
              {pub.map((w) => (
                <li key={w.id}>
                  <button
                    type="button"
                    disabled={workoutIds.includes(w.id)}
                    onClick={() => toggleWorkout(w.id)}
                    className="w-full rounded-md px-3 py-2 text-left text-sm text-zinc-300 hover:bg-white/5 disabled:opacity-40"
                  >
                    {w.title} · {w.exercise_count} exercises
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
          {saving ? "Saving…" : "Save program"}
        </button>
      </div>
    </MemberPageShell>
  );
}
