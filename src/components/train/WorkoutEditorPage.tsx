"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import { ApiError } from "@/lib/api";
import { fetchExercises } from "@/lib/catalog-api";
import type { ExerciseListItem } from "@/lib/catalog-types";
import { createMyWorkout, getMyWorkout, updateMyWorkout } from "@/lib/train-api";

type DraftItem = {
  exercise_id: number;
  exercise_name: string;
  sets: number;
  reps: string;
};

type Props = {
  workoutId?: number;
};

export default function WorkoutEditorPage({ workoutId }: Props) {
  const router = useRouter();
  const isEdit = Boolean(workoutId);
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState("novice");
  const [goal, setGoal] = useState("gain_muscle");
  const [items, setItems] = useState<DraftItem[]>([]);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<ExerciseListItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!workoutId) return;
    getMyWorkout(workoutId)
      .then((w) => {
        setTitle(w.title);
        setDifficulty(w.difficulty);
        setGoal(w.goal);
        setItems(
          w.items.map((it) => ({
            exercise_id: it.exercise_id,
            exercise_name: it.exercise_name,
            sets: it.sets,
            reps: it.reps,
          })),
        );
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Load failed"));
  }, [workoutId]);

  useEffect(() => {
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    const t = setTimeout(() => {
      fetchExercises({ q: q.trim(), limit: 10 })
        .then((r) => setResults(r.data))
        .catch(() => setResults([]));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  function addExercise(ex: ExerciseListItem) {
    if (items.some((i) => i.exercise_id === ex.id)) return;
    setItems((prev) => [...prev, { exercise_id: ex.id, exercise_name: ex.name, sets: 3, reps: "10" }]);
    setQ("");
    setResults([]);
  }

  async function save() {
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setSaving(true);
    setError(null);
    const body = {
      title: title.trim(),
      difficulty,
      goal,
      items: items.map((i) => ({
        exercise_id: i.exercise_id,
        sets: i.sets,
        reps: i.reps,
      })),
    };
    try {
      const w = isEdit && workoutId ? await updateMyWorkout(workoutId, body) : await createMyWorkout(body);
      router.push(`/train/workouts`);
      router.refresh();
      void w;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <MemberPageShell title={isEdit ? "EDIT WORKOUT" : "NEW WORKOUT"} subtitle="Pick exercises and target sets/reps.">
      <div className="mx-auto max-w-2xl space-y-5">
        <Link href="/train/workouts" className="text-xs uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]">
          ← My workouts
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

        <div className="grid gap-4 sm:grid-cols-2">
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
          <label className="block text-sm text-zinc-400">
            Goal
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="mt-1 w-full rounded-md border border-white/12 bg-black/40 px-3 py-2 text-white"
            >
              <option value="gain_muscle">Gain muscle</option>
              <option value="gain_strength">Gain strength</option>
              <option value="lose_weight">Lose weight</option>
            </select>
          </label>
        </div>

        <div>
          <p className="text-sm text-zinc-400">Add exercise</p>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search catalog…"
            className="mt-1 w-full rounded-md border border-white/12 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#da1f27]/50"
          />
          {results.length > 0 ? (
            <ul className="mt-1 max-h-48 overflow-auto rounded-md border border-white/10 bg-[#0a0a0a]">
              {results.map((ex) => (
                <li key={ex.id}>
                  <button
                    type="button"
                    onClick={() => addExercise(ex)}
                    className="w-full px-3 py-2 text-left text-sm text-zinc-300 hover:bg-white/5"
                  >
                    {ex.name}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <ul className="space-y-2">
          {items.map((it, idx) => (
            <li key={it.exercise_id} className="flex flex-wrap items-center gap-2 rounded-lg border border-white/8 bg-[#111] px-3 py-2">
              <span className="min-w-0 flex-1 text-sm text-white">{it.exercise_name}</span>
              <input
                type="number"
                min={1}
                value={it.sets}
                onChange={(e) => {
                  const v = Number(e.target.value) || 1;
                  setItems((prev) => prev.map((p, i) => (i === idx ? { ...p, sets: v } : p)));
                }}
                className="w-16 rounded border border-white/10 bg-black/30 px-2 py-1 text-sm text-white"
                title="Sets"
              />
              <input
                value={it.reps}
                onChange={(e) => {
                  const v = e.target.value;
                  setItems((prev) => prev.map((p, i) => (i === idx ? { ...p, reps: v } : p)));
                }}
                className="w-20 rounded border border-white/10 bg-black/30 px-2 py-1 text-sm text-white"
                title="Reps"
              />
              <button
                type="button"
                onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                className="text-xs text-zinc-500 hover:text-[#ff8a90]"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          disabled={saving}
          onClick={() => void save()}
          className="rounded-md bg-[#da1f27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save workout"}
        </button>
      </div>
    </MemberPageShell>
  );
}
