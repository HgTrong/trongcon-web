"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import { ApiError } from "@/lib/api";
import { createSession, deleteMyWorkout, listMyWorkouts } from "@/lib/train-api";
import type { MyWorkout } from "@/lib/train-types";

export default function MyWorkoutsPage() {
  const router = useRouter();
  const [list, setList] = useState<MyWorkout[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);

  useEffect(() => {
    listMyWorkouts()
      .then((r) => setList(r.data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load"));
  }, []);

  async function start(w: MyWorkout) {
    setBusy(w.id);
    try {
      const session = await createSession({ workout_id: w.id });
      router.push(`/train/sessions/${session.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not start");
      setBusy(null);
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this workout?")) return;
    try {
      await deleteMyWorkout(id);
      setList((prev) => prev.filter((w) => w.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed");
    }
  }

  async function startFreestyle() {
    setBusy(0);
    try {
      const session = await createSession({ title: "Freestyle session", items: [] });
      router.push(`/train/sessions/${session.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not start");
      setBusy(null);
    }
  }

  return (
    <MemberPageShell
      title="MY WORKOUTS"
      subtitle="Build templates, then log weight & reps each time you train."
    >
      <div className="flex flex-wrap gap-3">
        <Link
          href="/train/workouts/new"
          className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
        >
          New workout
        </Link>
        <button
          type="button"
          onClick={() => void startFreestyle()}
          disabled={busy === 0}
          className="rounded-md border border-white/14 px-4 py-2 text-sm text-zinc-300 hover:border-[#da1f27]/35 disabled:opacity-50"
        >
          Empty freestyle session
        </button>
      </div>

      {error ? (
        <p className="mt-4 text-sm text-[#ff8a90]">{error}</p>
      ) : null}

      <ul className="mt-8 space-y-3">
        {list.length === 0 ? (
          <li className="rounded-xl border border-white/8 bg-[#111] px-5 py-8 text-center text-sm text-zinc-500">
            No personal workouts yet. Create one or clone from the catalog.
          </li>
        ) : (
          list.map((w) => (
            <li
              key={w.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#111] px-5 py-4"
            >
              <div>
                <Link href={`/train/workouts/${w.id}`} className="font-display text-xl text-white hover:text-[#ff8a90]">
                  {w.title}
                </Link>
                <p className="mt-1 text-xs text-zinc-500">
                  {w.exercise_count} exercises · {w.total_sets} sets · {w.difficulty} · {w.goal}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy === w.id}
                  onClick={() => void start(w)}
                  className="rounded-md bg-[#da1f27] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
                >
                  Start
                </button>
                <Link
                  href={`/train/workouts/${w.id}`}
                  className="rounded-md border border-white/14 px-3 py-1.5 text-sm text-zinc-300"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => void remove(w.id)}
                  className="rounded-md px-3 py-1.5 text-sm text-zinc-500 hover:text-[#ff8a90]"
                >
                  Delete
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </MemberPageShell>
  );
}
