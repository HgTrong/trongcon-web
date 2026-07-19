"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  fetchTrainer,
  fetchTrainerMealPlans,
  fetchTrainerRoutines,
  fetchTrainerWorkouts,
  type Trainer,
} from "@/lib/gym-api";
import type { MealPlan, Routine, Workout } from "@/lib/catalog-types";

export default function TrainerProfilePage({ trainerId }: { trainerId: number }) {
  const [trainer, setTrainer] = useState<Trainer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);

  useEffect(() => {
    fetchTrainer(trainerId)
      .then(setTrainer)
      .catch(() => setError("Trainer not found"));
    fetchTrainerWorkouts(trainerId).then((r) => setWorkouts(r.data)).catch(() => {});
    fetchTrainerRoutines(trainerId).then((r) => setRoutines(r.data)).catch(() => {});
    fetchTrainerMealPlans(trainerId).then((r) => setMealPlans(r.data)).catch(() => {});
  }, [trainerId]);

  if (error && !trainer) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-sm text-[#ff8a90]">{error}</p>
        <Link href="/trainers" className="mt-4 inline-block text-sm text-[#da1f27]">
          ← Coaches
        </Link>
      </div>
    );
  }

  if (!trainer) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-sm text-zinc-500">Loading profile…</p>
      </div>
    );
  }

  const specialties = trainer.specialties
    .split(/[,;]/)
    .map((x) => x.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <Link href="/trainers" className="text-xs uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]">
        ← Coaches
      </Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <div className="flex flex-col items-center rounded-xl border border-white/8 bg-white/[0.02] p-6 text-center lg:items-stretch lg:text-left">
          <div className="mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl bg-[#da1f27]/20 text-2xl font-semibold text-[#ff8a90] lg:mx-0">
            {trainer.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={trainer.avatar_url} alt="" className="h-full w-full object-cover" />
            ) : (
              trainer.display_name.slice(0, 2).toUpperCase()
            )}
          </div>
          <h1 className="mt-4 font-display text-3xl text-white">{trainer.display_name}</h1>
          <p className="mt-1 text-sm text-zinc-400">{trainer.title || "Personal trainer"}</p>
          {trainer.branch_name ? (
            <p className="mt-3 text-xs uppercase tracking-wide text-zinc-500">{trainer.branch_name}</p>
          ) : null}
          {trainer.years_experience > 0 ? (
            <p className="mt-2 text-sm text-zinc-400">{trainer.years_experience}+ years coaching</p>
          ) : null}
        </div>

        <div className="space-y-6">
          {trainer.bio ? (
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">About</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">{trainer.bio}</p>
            </section>
          ) : null}

          {specialties.length > 0 ? (
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Specialties</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {specialties.map((s) => (
                  <span key={s} className="rounded-md border border-white/10 px-2.5 py-1 text-xs text-zinc-300">
                    {s}
                  </span>
                ))}
              </div>
            </section>
          ) : null}

          {trainer.certifications ? (
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Certifications</h2>
              <p className="mt-2 text-sm text-zinc-400">{trainer.certifications}</p>
            </section>
          ) : null}

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/#clubs"
              className="rounded-md border border-white/12 px-4 py-2 text-sm text-zinc-300 hover:border-white/25"
            >
              Find a club
            </Link>
            <Link href="/signup" className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white">
              Join TrongCon
            </Link>
          </div>
        </div>
      </div>

      <PublishedContent workouts={workouts} routines={routines} mealPlans={mealPlans} />
    </div>
  );
}

function ContentGrid({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">{title}</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

function PublishedContent({
  workouts,
  routines,
  mealPlans,
}: {
  workouts: Workout[];
  routines: Routine[];
  mealPlans: MealPlan[];
}) {
  const empty = workouts.length === 0 && routines.length === 0 && mealPlans.length === 0;
  if (empty) return null;

  return (
    <div className="mt-8 border-t border-white/8 pt-6">
      <h2 className="font-display text-2xl text-white">Published by this coach</h2>

      {routines.length > 0 ? (
        <ContentGrid title="Programs">
          {routines.map((r) => (
            <Link
              key={r.id}
              href={`/routines/${r.id}`}
              className="group overflow-hidden rounded-xl border border-white/8 bg-[#141414] transition hover:border-[#da1f27]/30"
            >
              <div className="relative aspect-[16/9] bg-[#0c0c0c]">
                {r.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={r.image_url}
                    alt=""
                    className="h-full w-full object-cover opacity-85 transition group-hover:scale-[1.02] group-hover:opacity-95"
                  />
                ) : null}
              </div>
              <div className="p-4">
                <p className="font-semibold text-white group-hover:text-[#ff8a90]">{r.title}</p>
                <p className="mt-2 text-xs text-zinc-600">
                  {r.workout_count} workouts · {r.exercise_count} exercises
                </p>
              </div>
            </Link>
          ))}
        </ContentGrid>
      ) : null}

      {workouts.length > 0 ? (
        <ContentGrid title="Workouts">
          {workouts.map((w) => (
            <Link
              key={w.id}
              href={`/workouts/${w.id}`}
              className="group overflow-hidden rounded-xl border border-white/8 bg-[#141414] transition hover:border-[#da1f27]/30"
            >
              <div className="relative aspect-[16/9] bg-[#0c0c0c]">
                {w.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={w.image_url}
                    alt=""
                    className="h-full w-full object-cover opacity-85 transition group-hover:scale-[1.02] group-hover:opacity-95"
                  />
                ) : null}
              </div>
              <div className="p-4">
                <p className="font-semibold text-white group-hover:text-[#ff8a90]">{w.title}</p>
                <p className="mt-2 text-xs text-zinc-600">
                  {w.exercise_count} exercises · {w.total_sets} sets
                </p>
              </div>
            </Link>
          ))}
        </ContentGrid>
      ) : null}

      {mealPlans.length > 0 ? (
        <ContentGrid title="Meal plans">
          {mealPlans.map((m) => (
            <Link
              key={m.id}
              href={`/meal-plans/${m.id}`}
              className="group rounded-xl border border-white/8 bg-[#141414] p-4 transition hover:border-[#da1f27]/30"
            >
              <p className="font-semibold text-white group-hover:text-[#ff8a90]">{m.title}</p>
              <p className="mt-2 text-xs text-zinc-600">
                {m.meal_count} meals · {Math.round(m.total_calories)} kcal
              </p>
            </Link>
          ))}
        </ContentGrid>
      ) : null}
    </div>
  );
}
