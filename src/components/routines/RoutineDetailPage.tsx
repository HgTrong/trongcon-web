"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import { DifficultyBadge, GoalBadge } from "@/components/member/UtilityCard";
import { fetchRoutineById } from "@/lib/catalog-api";
import type { RoutineDetail } from "@/lib/catalog-types";
import { difficultyLabels, label } from "@/lib/exercise-utils";

type Props = {
  id: string;
};

export default function RoutineDetailPage({ id }: Props) {
  const [routine, setRoutine] = useState<RoutineDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchRoutineById(id)
      .then(setRoutine)
      .catch(() => setError("Program not found."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <MemberPageShell title="PROGRAM" subtitle="Loading…">
        <p className="text-sm text-zinc-500">Loading program…</p>
      </MemberPageShell>
    );
  }

  if (error || !routine) {
    return (
      <MemberPageShell title="PROGRAM" subtitle="Not found">
        <p className="text-sm text-red-300">{error}</p>
        <Link href="/routines" className="mt-4 inline-block text-sm text-[#da1f27] hover:underline">
          ← Back to programs
        </Link>
      </MemberPageShell>
    );
  }

  return (
    <MemberPageShell wide title={routine.title} subtitle={routine.description || "Training program"}>
      <div className="mx-auto max-w-4xl">
        <Link href="/routines" className="text-xs font-medium uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]">
          ← All programs
        </Link>

        <section className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#111]">
          {routine.image_url ? (
            <div className="relative h-48 w-full sm:h-64">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={routine.image_url}
                alt=""
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-[#111]/40 to-transparent" />
            </div>
          ) : null}
          <div className="border-b border-white/8 px-6 py-5 sm:px-8">
            <div className="flex flex-wrap items-center gap-3">
              <DifficultyBadge value={routine.difficulty} />
              <span className="text-xs text-zinc-500">{label(difficultyLabels, routine.difficulty)}</span>
            </div>
            <h1 className="mt-3 font-display text-3xl tracking-wide text-white sm:text-4xl">{routine.title}</h1>
            {routine.description ? (
              <p className="mt-3 text-base leading-relaxed text-zinc-400">{routine.description}</p>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-zinc-500">
              <span>{routine.workout_count} workouts</span>
              <span>{routine.exercise_count} exercises</span>
              <span>{routine.total_sets} total sets</span>
            </div>
          </div>

          <div className="px-6 py-6 sm:px-8">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Workouts in this program</h2>
            <p className="mt-2 text-sm text-zinc-500">
              Each workout opens on its own page with the full exercise list.
            </p>
            <div className="mt-4 space-y-3">
              {routine.items.map((workout, index) => (
                <Link
                  key={workout.id}
                  href={`/workouts/${workout.workout_id}`}
                  className="flex items-center justify-between gap-4 rounded-xl border border-white/8 bg-[#0d0d0d] px-4 py-4 transition hover:border-[#da1f27]/30 hover:bg-white/[0.02]"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-600">Day {index + 1}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-white">{workout.workout_title}</span>
                      {workout.goal ? <GoalBadge value={workout.goal} /> : null}
                      {workout.difficulty ? <DifficultyBadge value={workout.difficulty} /> : null}
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">
                      {workout.exercise_count} exercises · {workout.total_sets} sets
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium uppercase tracking-wide text-[#da1f27]">
                    Open →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </MemberPageShell>
  );
}
