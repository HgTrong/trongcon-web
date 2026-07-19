"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import ExerciseMedia, { exercisePoster } from "@/components/exercises/ExerciseMedia";
import ExerciseMuscleMap from "@/components/exercises/ExerciseMuscleMap";
import MemberPageShell from "@/components/member/MemberPageShell";
import { DifficultyBadge, GoalBadge } from "@/components/member/UtilityCard";
import SaveWorkoutButton, { SaveWorkoutLoginHint } from "@/components/workouts/SaveWorkoutButton";
import ApplyEnrollmentButton from "@/components/train/ApplyEnrollmentButton";
import { useAuth } from "@/context/AuthProvider";
import { ApiError } from "@/lib/api";
import {
  exerciseImage,
  fetchExerciseById,
  fetchMuscles,
  fetchRoutineById,
  fetchWorkoutById,
} from "@/lib/catalog-api";
import type { Exercise, Muscle, Workout, WorkoutItem } from "@/lib/catalog-types";
import {
  buildRegionHighlights,
  difficultyLabels,
  forceLabels,
  label,
  mechanicLabels,
  muscleRoleLabels,
  musclesByRole,
  sortedSteps,
  workoutGoalLabels,
} from "@/lib/exercise-utils";
import { cloneCatalogWorkout, createSession } from "@/lib/train-api";

type Props = {
  id: string;
  routineId?: string;
};

type LoadedExercise = {
  item: WorkoutItem;
  exercise: Exercise | null;
};

function PhaseDemo({
  src,
  alt,
  caption,
  poster,
}: {
  src: string;
  alt: string;
  caption: string;
  poster?: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0a]">
      <ExerciseMedia src={src} alt={alt} preview className="aspect-[4/3] w-full object-cover" poster={poster} />
      <p className="border-t border-white/6 px-3 py-2 text-center text-[10px] uppercase tracking-wide text-zinc-500">
        {caption}
      </p>
    </div>
  );
}

export default function WorkoutDetailContent({ id, routineId }: Props) {
  const { user } = useAuth();
  const router = useRouter();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [routineTitle, setRoutineTitle] = useState<string | null>(null);
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [loaded, setLoaded] = useState<LoadedExercise[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setIndex(0);

    async function load() {
      try {
        const [w, muscleRes] = await Promise.all([fetchWorkoutById(id), fetchMuscles({ limit: 100 })]);
        if (cancelled) return;
        setWorkout(w);
        setMuscles(muscleRes.data);

        const details = await Promise.all(
          w.items.map(async (item) => {
            try {
              const exercise = await fetchExerciseById(item.exercise_id);
              return { item, exercise };
            } catch {
              return { item, exercise: null as Exercise | null };
            }
          }),
        );
        if (!cancelled) setLoaded(details);
      } catch {
        if (!cancelled) setError("Workout not found.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!routineId) {
      setRoutineTitle(null);
      return;
    }
    fetchRoutineById(routineId)
      .then((routine) => setRoutineTitle(routine.title))
      .catch(() => setRoutineTitle(null));
  }, [routineId]);

  const current = loaded[index] ?? null;
  const exercise = current?.exercise ?? null;
  const item = current?.item ?? null;

  const regionHighlights = useMemo(
    () => (exercise ? buildRegionHighlights(exercise.muscles ?? [], muscles) : []),
    [exercise, muscles],
  );
  const roleGroups = useMemo(
    () => (exercise ? musclesByRole(exercise.muscles ?? []) : null),
    [exercise],
  );
  const steps = exercise ? sortedSteps(exercise) : [];

  const go = useCallback(
    (next: number) => {
      if (loaded.length === 0) return;
      setIndex(((next % loaded.length) + loaded.length) % loaded.length);
    },
    [loaded.length],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index]);

  async function startSession() {
    if (!workout || !user) return;
    setBusy(true);
    setActionError(null);
    try {
      const session = await createSession({ workout_id: workout.id });
      router.push(`/train/sessions/${session.id}`);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not start session");
      setBusy(false);
    }
  }

  async function cloneAndEdit() {
    if (!workout || !user) return;
    setBusy(true);
    setActionError(null);
    try {
      const w = await cloneCatalogWorkout(workout.id);
      router.push(`/train/workouts/${w.id}`);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not clone");
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <MemberPageShell title="WORKOUT" subtitle="Loading…">
        <div className="mx-auto max-w-6xl animate-pulse space-y-4">
          <div className="h-8 w-48 rounded bg-white/5" />
          <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
            <div className="h-96 rounded-2xl bg-white/5" />
            <div className="h-80 rounded-2xl bg-white/5" />
          </div>
        </div>
      </MemberPageShell>
    );
  }

  if (error || !workout) {
    return (
      <MemberPageShell title="WORKOUT" subtitle="Not found">
        <p className="text-sm text-red-300">{error}</p>
        <Link href="/workouts" className="mt-4 inline-block text-sm text-[#da1f27] hover:underline">
          ← Back to workouts
        </Link>
      </MemberPageShell>
    );
  }

  const video1 = exercise?.demo_video_1;
  const video2 = exercise?.demo_video_2;
  const poster = exercise ? exercisePoster(exercise) : "";
  const fallbackImg = exercise ? exerciseImage(exercise) : "";

  return (
    <MemberPageShell wide title={workout.title} subtitle="Browse exercises · preview muscles">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
          <Link href="/workouts" className="font-medium uppercase tracking-wide hover:text-[#da1f27]">
            ← All workouts
          </Link>
          {routineId ? (
            <>
              <span>·</span>
              <Link href={`/routines/${routineId}`} className="font-medium uppercase tracking-wide hover:text-[#da1f27]">
                {routineTitle || "Program"}
              </Link>
            </>
          ) : null}
        </div>

        {/* Workout header */}
        <header className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#111]">
          {workout.image_url ? (
            <div className="relative h-44 w-full sm:h-56">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={workout.image_url} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-[#111]/40 to-transparent" />
            </div>
          ) : null}
          <div className="px-5 py-5 sm:px-7">
          <div className="flex flex-wrap items-center gap-3">
            <GoalBadge value={workout.goal} />
            <DifficultyBadge value={workout.difficulty} />
            <span className="text-xs text-zinc-500">
              {label(workoutGoalLabels, workout.goal)} · {label(difficultyLabels, workout.difficulty)}
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl tracking-wide text-white sm:text-4xl">{workout.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {user ? (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void startSession()}
                  className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
                >
                  Start & log sets
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void cloneAndEdit()}
                  className="rounded-md border border-white/14 px-4 py-2 text-sm text-zinc-300 hover:border-[#da1f27]/35 disabled:opacity-50"
                >
                  Clone to my workouts
                </button>
                <ApplyEnrollmentButton workoutId={workout.id} onError={setActionError} label="Apply N weeks" />
              </>
            ) : null}
            <SaveWorkoutButton workoutId={workout.id} variant="button" />
            <SaveWorkoutLoginHint />
          </div>
          {actionError ? <p className="mt-3 text-sm text-[#ff8a90]">{actionError}</p> : null}
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-zinc-500">
            <span>{workout.exercise_count} exercises</span>
            <span>{workout.total_sets} total sets</span>
            <span>
              Viewing {index + 1} / {loaded.length || workout.items.length}
            </span>
          </div>
          </div>
        </header>

        {/* Exercise strip */}
        {loaded.length > 0 ? (
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {loaded.map((row, i) => {
              const active = i === index;
              return (
                <button
                  key={row.item.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`shrink-0 rounded-lg border px-3 py-2 text-left transition ${
                    active
                      ? "border-[#da1f27]/50 bg-[#da1f27]/12 text-white"
                      : "border-white/8 bg-[#111] text-zinc-400 hover:border-white/20"
                  }`}
                >
                  <p className="text-[10px] uppercase tracking-wide text-zinc-500">#{i + 1}</p>
                  <p className="max-w-[9rem] truncate text-sm font-medium">{row.item.exercise_name}</p>
                  <p className="text-[10px] text-zinc-600">
                    {row.item.sets} × {row.item.reps}
                  </p>
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Main: detail + body map */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
          <div className="space-y-5">
            {item ? (
              <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111]">
                <div className="border-b border-white/8 px-5 py-4 sm:px-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
                        Exercise {index + 1} of {loaded.length}
                      </p>
                      <h2 className="mt-1 font-display text-2xl tracking-wide text-white sm:text-3xl">
                        {item.exercise_name}
                      </h2>
                      <p className="mt-2 text-sm text-zinc-400">
                        Prescription:{" "}
                        <span className="font-semibold text-white">
                          {item.sets} sets × {item.reps} reps
                        </span>
                      </p>
                    </div>
                    {exercise ? (
                      <Link
                        href={`/exercises/${exercise.slug}`}
                        className="text-xs text-[#ff8a90] hover:text-white"
                      >
                        Full guide →
                      </Link>
                    ) : null}
                  </div>
                  {exercise ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <DifficultyBadge value={exercise.difficulty} />
                      {exercise.equipment_name ? (
                        <span className="rounded bg-white/8 px-2 py-0.5 text-[10px] uppercase tracking-wide text-zinc-400">
                          {exercise.equipment_name}
                        </span>
                      ) : null}
                      <span className="rounded bg-white/8 px-2 py-0.5 text-[10px] uppercase tracking-wide text-zinc-400">
                        {label(mechanicLabels, exercise.mechanic)}
                      </span>
                      <span className="rounded bg-white/8 px-2 py-0.5 text-[10px] uppercase tracking-wide text-zinc-400">
                        {label(forceLabels, exercise.force)}
                      </span>
                    </div>
                  ) : null}
                  {exercise?.summary ? (
                    <p className="mt-3 text-sm leading-relaxed text-zinc-400">{exercise.summary}</p>
                  ) : null}
                </div>

                <div className="space-y-6 px-5 py-5 sm:px-6">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                      Movement demo
                    </h3>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {video1 ? (
                        <PhaseDemo
                          src={video1}
                          alt={`${item.exercise_name} phase 1`}
                          caption="Start position"
                          poster={poster}
                        />
                      ) : fallbackImg ? (
                        <PhaseDemo src={fallbackImg} alt={item.exercise_name} caption="Demonstration" />
                      ) : (
                        <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-white/10 text-sm text-zinc-600">
                          No demo media
                        </div>
                      )}
                      {video2 ? (
                        <PhaseDemo
                          src={video2}
                          alt={`${item.exercise_name} phase 2`}
                          caption="Mid / end position"
                          poster={poster}
                        />
                      ) : video1 ? (
                        <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-white/10 text-sm text-zinc-600">
                          Single-phase demo
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {steps.length > 0 ? (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                        How to perform
                      </h3>
                      <ol className="mt-3 space-y-2">
                        {steps.map((step, i) => (
                          <li
                            key={step.id}
                            className="flex gap-3 rounded-xl border border-white/8 bg-[#0d0d0d] p-3"
                          >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#da1f27]/15 text-sm font-semibold text-[#da1f27]">
                              {i + 1}
                            </span>
                            <p className="pt-0.5 text-sm leading-relaxed text-zinc-300">{step.content}</p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4">
                    <button
                      type="button"
                      onClick={() => go(index - 1)}
                      disabled={loaded.length < 2}
                      className="rounded-md border border-white/14 px-4 py-2 text-sm text-zinc-300 hover:border-[#da1f27]/35 disabled:opacity-40"
                    >
                      ← Previous
                    </button>
                    <p className="text-[10px] uppercase tracking-wide text-zinc-600">← → keys</p>
                    <button
                      type="button"
                      onClick={() => go(index + 1)}
                      disabled={loaded.length < 2}
                      className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-40"
                    >
                      Next exercise →
                    </button>
                  </div>
                </div>
              </section>
            ) : (
              <p className="rounded-xl border border-white/8 bg-[#111] px-5 py-8 text-center text-sm text-zinc-500">
                This workout has no exercises yet.
              </p>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                Muscles for this move
              </h3>
              <p className="mt-1 text-xs text-zinc-600">
                Highlighted from the current exercise — not the whole workout.
              </p>
              <div className="mt-4">
                <ExerciseMuscleMap highlights={regionHighlights} />
              </div>
            </div>

            {roleGroups && (roleGroups.primary.length > 0 || roleGroups.secondary.length > 0) ? (
              <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  Target muscles
                </h3>
                <div className="mt-3 space-y-3 text-sm">
                  {roleGroups.primary.length > 0 ? (
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#da1f27]">
                        Primary
                      </p>
                      <ul className="mt-1 space-y-1 text-zinc-300">
                        {roleGroups.primary.map((m) => (
                          <li key={`p-${m.muscle_id}`}>{m.muscle_name}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {roleGroups.secondary.length > 0 ? (
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#f59e0b]">
                        Secondary
                      </p>
                      <ul className="mt-1 space-y-1 text-zinc-300">
                        {roleGroups.secondary.map((m) => (
                          <li key={`s-${m.muscle_id}`}>{m.muscle_name}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {roleGroups.tertiary.length > 0 ? (
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#fbbf24]">
                        Tertiary
                      </p>
                      <ul className="mt-1 space-y-1 text-zinc-300">
                        {roleGroups.tertiary.map((m) => (
                          <li key={`t-${m.muscle_id}`}>
                            {m.muscle_name}
                            <span className="ml-1 text-zinc-600">
                              · {label(muscleRoleLabels, m.role)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-[#111] p-5 text-sm text-zinc-600">
                Muscle data unavailable for this exercise.
              </div>
            )}
          </aside>
        </div>
      </div>
    </MemberPageShell>
  );
}
