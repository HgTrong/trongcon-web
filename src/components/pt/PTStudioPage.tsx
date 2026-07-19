"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import RequireAuth from "@/components/auth/RequireAuth";
import MemberPageShell from "@/components/member/MemberPageShell";
import { useAuth } from "@/context/AuthProvider";
import {
  listMyWorkouts,
  listMyRoutines,
  updateMyWorkout,
  updateMyRoutine,
} from "@/lib/train-api";
import { listMyMealPlans, updateMyMealPlan } from "@/lib/ai-api";
import type { MyRoutine, MyWorkout } from "@/lib/train-types";
import type { MealPlan } from "@/lib/catalog-types";

function PublishToggle({
  published,
  busy,
  onToggle,
}: {
  published: boolean;
  busy: boolean;
  onToggle: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => onToggle(!published)}
      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition disabled:opacity-50 ${
        published
          ? "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
          : "bg-white/5 text-zinc-400 hover:bg-white/10"
      }`}
    >
      {busy ? "…" : published ? "Published" : "Publish"}
    </button>
  );
}

function StudioRow({
  title,
  meta,
  href,
  imageUrl,
  published,
  busy,
  onToggle,
  locked,
}: {
  title: string;
  meta: string;
  href: string;
  imageUrl?: string | null;
  published: boolean;
  busy: boolean;
  onToggle?: (next: boolean) => void;
  /** Catalog items are always live — no toggle. */
  locked?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 overflow-hidden rounded-xl border border-white/8 bg-[#141414]">
      <Link href={href} className="relative h-[4.5rem] w-24 shrink-0 self-stretch bg-[#0c0c0c] sm:w-28">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-wide text-zinc-700">
            No image
          </span>
        )}
      </Link>
      <div className="min-w-0 flex-1 py-3 pr-1">
        <Link href={href} className="block truncate font-semibold text-white hover:text-[#ff8a90]">
          {title}
        </Link>
        <p className="mt-0.5 truncate text-xs text-zinc-600">{meta}</p>
      </div>
      <div className="shrink-0 pr-4">
        {locked ? (
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
            Live
          </span>
        ) : (
          <PublishToggle published={published} busy={busy} onToggle={onToggle ?? (() => {})} />
        )}
      </div>
    </div>
  );
}

function Section({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle: string;
  action?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-white">{title}</h2>
          <p className="text-sm text-zinc-500">{subtitle}</p>
        </div>
        {action ? (
          <Link
            href={action.href}
            className="shrink-0 rounded-md border border-white/12 px-3 py-2 text-xs font-semibold text-zinc-300 hover:border-[#da1f27]/40 hover:text-white"
          >
            {action.label}
          </Link>
        ) : null}
      </div>
      <div className="mt-4 grid gap-2">{children}</div>
    </section>
  );
}

function StudioBody() {
  const [workouts, setWorkouts] = useState<MyWorkout[]>([]);
  const [routines, setRoutines] = useState<MyRoutine[]>([]);
  const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      listMyWorkouts({ limit: 50 }).then((r) => setWorkouts(r.data)).catch(() => {}),
      listMyRoutines({ limit: 50 }).then((r) => setRoutines(r.data)).catch(() => {}),
      listMyMealPlans({ limit: 50 }).then((r) => setMealPlans(r.data)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleWorkout = useCallback(async (w: MyWorkout, next: boolean) => {
    setBusyId(`w-${w.id}`);
    try {
      await updateMyWorkout(w.id, { is_public: next });
      setWorkouts((prev) => prev.map((x) => (x.id === w.id ? { ...x, is_public: next } : x)));
    } finally {
      setBusyId(null);
    }
  }, []);

  const toggleRoutine = useCallback(async (r: MyRoutine, next: boolean) => {
    setBusyId(`r-${r.id}`);
    try {
      await updateMyRoutine(r.id, { is_public: next });
      setRoutines((prev) => prev.map((x) => (x.id === r.id ? { ...x, is_public: next } : x)));
    } finally {
      setBusyId(null);
    }
  }, []);

  const toggleMealPlan = useCallback(async (m: MealPlan, next: boolean) => {
    setBusyId(`m-${m.id}`);
    try {
      await updateMyMealPlan(m.id, { is_public: next });
      setMealPlans((prev) => prev.map((x) => (x.id === m.id ? { ...x, is_public: next } : x)));
    } finally {
      setBusyId(null);
    }
  }, []);

  if (loading) {
    return (
      <div className="mt-8 grid gap-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl bg-white/5" />
        ))}
      </div>
    );
  }

  const publishedCount =
    workouts.filter((w) => w.is_public || w.owner_user_id == null).length +
    routines.filter((r) => r.is_public).length +
    mealPlans.filter((m) => m.is_public).length;

  return (
    <>
      <div className="rounded-xl border border-[#da1f27]/20 bg-[#da1f27]/8 px-5 py-4">
        <p className="text-sm text-zinc-300">
          Publish your workouts, programs, and meal plans to the public catalog. Published content shows
          your coach card and links back to your profile.
        </p>
        <p className="mt-1 text-xs text-zinc-500">{publishedCount} item(s) currently live.</p>
      </div>

      <Section
        title="Programs"
        subtitle="Multi-day training programs"
        action={{ href: "/train", label: "Build a program" }}
      >
        {routines.length === 0 ? (
          <p className="text-sm text-zinc-600">No programs yet.</p>
        ) : (
          routines.map((r) => (
            <StudioRow
              key={r.id}
              title={r.title}
              meta={`${r.workout_count} workouts · ${r.exercise_count} exercises`}
              href={`/routines/${r.id}`}
              imageUrl={r.image_url}
              published={Boolean(r.is_public)}
              busy={busyId === `r-${r.id}`}
              onToggle={(next) => toggleRoutine(r, next)}
            />
          ))
        )}
      </Section>

      <Section
        title="Workouts"
        subtitle="Single training sessions"
        action={{ href: "/train", label: "Build a workout" }}
      >
        {workouts.length === 0 ? (
          <p className="text-sm text-zinc-600">No workouts yet.</p>
        ) : (
          workouts.map((w) => {
            const catalog = w.owner_user_id == null;
            return (
              <StudioRow
                key={w.id}
                title={w.title}
                meta={`${w.exercise_count} exercises · ${w.total_sets} sets`}
                href={`/workouts/${w.id}`}
                imageUrl={w.image_url}
                published={catalog || Boolean(w.is_public)}
                locked={catalog}
                busy={busyId === `w-${w.id}`}
                onToggle={catalog ? undefined : (next) => toggleWorkout(w, next)}
              />
            );
          })
        )}
      </Section>

      <Section
        title="Meal plans"
        subtitle="Full-day nutrition plans"
        action={{ href: "/coach", label: "Build a meal plan" }}
      >
        {mealPlans.length === 0 ? (
          <p className="text-sm text-zinc-600">No meal plans yet.</p>
        ) : (
          mealPlans.map((m) => (
            <StudioRow
              key={m.id}
              title={m.title}
              meta={`${m.meal_count} meals · ${Math.round(m.total_calories)} kcal`}
              href={`/meal-plans/${m.id}`}
              published={Boolean(m.is_public)}
              busy={busyId === `m-${m.id}`}
              onToggle={(next) => toggleMealPlan(m, next)}
            />
          ))
        )}
      </Section>
    </>
  );
}

export default function PTStudioPage() {
  const { user } = useAuth();
  const isPT = (user?.roles ?? []).includes("pt");

  return (
    <RequireAuth>
      <MemberPageShell
        title="PT STUDIO"
        subtitle="Manage and publish coaching content for the TrongCon catalog."
      >
        {isPT ? (
          <StudioBody />
        ) : (
          <div className="rounded-xl border border-white/10 bg-white/[0.02] px-6 py-16 text-center">
            <p className="text-sm text-zinc-400">
              PT Studio is available to gym trainers. Ask an admin to set up your trainer profile.
            </p>
            <Link href="/member" className="mt-4 inline-block text-sm text-[#da1f27] hover:underline">
              ← Back to member hub
            </Link>
          </div>
        )}
      </MemberPageShell>
    </RequireAuth>
  );
}
