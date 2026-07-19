"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import UtilityCard from "@/components/member/UtilityCard";
import MemberProgressPanel from "@/components/member/MemberProgressPanel";
import ExerciseMedia from "@/components/exercises/ExerciseMedia";
import { useAuth } from "@/context/AuthProvider";
import { fetchExercises, fetchRoutines } from "@/lib/catalog-api";
import type { ExerciseListItem } from "@/lib/catalog-types";
import { fetchTrainers, type Trainer } from "@/lib/gym-api";
import { memberUtilities } from "@/lib/site";
import { accountLabel, displayName, isPremium, userInitials } from "@/lib/user-utils";

function trainerInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function firstSpecialty(s: string) {
  return (
    s
      .split(/[,;]/)
      .map((x) => x.trim())
      .find(Boolean) ?? ""
  );
}

export default function MemberHub() {
  const { user } = useAuth();
  const [exerciseTotal, setExerciseTotal] = useState<number | null>(null);
  const [routineTotal, setRoutineTotal] = useState<number | null>(null);
  const [topExercises, setTopExercises] = useState<ExerciseListItem[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [exercises, routines, popular, trainerRes] = await Promise.all([
          fetchExercises({ limit: 1, page: 1 }),
          fetchRoutines(),
          fetchExercises({ limit: 3, page: 1, order_by: "views", order_dir: "DESC" }),
          fetchTrainers({ limit: 12, page: 1 }),
        ]);
        if (cancelled) return;
        setExerciseTotal(exercises.total);
        setRoutineTotal(routines.total);
        setTopExercises(popular.data || []);
        setTrainers(trainerRes.data || []);
      } catch {
        // stats are optional
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!user) return null;

  const premium = isPremium(user);

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -left-32 top-0 h-72 w-72 rounded-full bg-[#da1f27]/20 blur-[100px]" />
      <div className="pointer-events-none absolute -right-20 top-40 h-56 w-56 rounded-full bg-[#da1f27]/10 blur-[80px]" />

      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#da1f27] to-[#8b1218] font-display text-2xl text-white shadow-[0_8px_32px_rgba(218,31,39,0.4)]">
              {userInitials(user)}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#da1f27]">
                Member hub
              </p>
              <h1 className="font-display text-4xl tracking-wide text-white sm:text-5xl">
                HEY, {displayName(user).toUpperCase()}
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                {accountLabel(user.account_type)} · Lookup area unlocked
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-2 rounded-md border border-white/12 px-4 py-2 text-sm text-zinc-300 transition hover:border-[#da1f27]/35 hover:text-white"
            >
              ← Home
            </Link>
            <Link
              href="/premium"
              className="inline-flex w-fit items-center gap-2 rounded-md border border-[#da1f27]/30 bg-[#da1f27]/10 px-4 py-2 text-sm text-[#ff8a90] transition hover:bg-[#da1f27]/20"
            >
              {premium ? "Premium active" : "Upgrade to Premium →"}
            </Link>
            <Link
              href="/body-map"
              className="inline-flex w-fit items-center gap-2 rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
            >
              Explore body map
            </Link>
            <Link
              href="/profile"
              className="inline-flex w-fit items-center gap-2 rounded-md border border-white/12 px-4 py-2 text-sm text-zinc-300 hover:border-[#da1f27]/35"
            >
              Edit profile
            </Link>
          </div>
        </div>

        <div className="mt-10">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl tracking-wide text-white">YOUR PROGRESS</h2>
              <p className="mt-1 text-sm text-zinc-500">Streaks and nutrition targets to stay on track.</p>
            </div>
            <Link
              href="/my/progress"
              className="text-sm font-medium text-[#ff8a90] hover:text-white"
            >
              Full progress →
            </Link>
          </div>
          <MemberProgressPanel compact />
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Exercises", value: exerciseTotal, suffix: "in library" },
            { label: "Programs", value: routineTotal, suffix: "public plans" },
            { label: "Tools", value: 3, suffix: "calculators" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/8 bg-[#111]/80 px-5 py-4 backdrop-blur-sm"
            >
              <p className="text-xs uppercase tracking-wide text-zinc-500">{item.label}</p>
              <p className="mt-1 font-display text-3xl text-white">
                {item.value ?? "—"}
              </p>
              <p className="text-xs text-zinc-600">{item.suffix}</p>
            </div>
          ))}
        </div>

        {trainers.length > 0 ? (
          <div className="mt-12">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl tracking-wide text-white">OUR COACHES</h2>
                <p className="mt-1 text-sm text-zinc-500">Personal trainers at TrongCon clubs.</p>
              </div>
              <Link href="/trainers" className="text-sm font-medium text-[#ff8a90] hover:text-white">
                All coaches →
              </Link>
            </div>
            <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:-mx-0 sm:px-0">
              {trainers.map((t) => {
                const specialty = firstSpecialty(t.specialties);
                return (
                  <Link
                    key={t.id}
                    href={`/trainers/${t.id}`}
                    className="flex w-[15.5rem] shrink-0 items-center gap-3 rounded-xl border border-white/8 bg-[#141414] px-3 py-3 transition hover:border-[#da1f27]/35"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#da1f27]/20 text-xs font-semibold text-[#ff8a90]">
                      {t.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={t.avatar_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        trainerInitials(t.display_name)
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{t.display_name}</p>
                      <p className="truncate text-xs text-zinc-500">{t.title || "Personal trainer"}</p>
                      <p className="mt-0.5 truncate text-[11px] text-zinc-600">
                        {[
                          t.branch_name,
                          specialty || (t.years_experience > 0 ? `${t.years_experience}y exp` : ""),
                        ]
                          .filter(Boolean)
                          .join(" · ") || "TrongCon coach"}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="mt-12">
          <h2 className="font-display text-2xl tracking-wide text-white">YOUR TOOLKIT</h2>
          <p className="mt-2 text-sm text-zinc-500">
            Account unlocks lookup. Gym membership unlocks analytics later.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {memberUtilities.map((item) => {
              const locked = item.membershipTier && !premium;
              return (
                <UtilityCard
                  key={item.href}
                  {...item}
                  locked={locked}
                  lockReason="Gym membership"
                  stat={
                    item.href === "/exercises" && exerciseTotal
                      ? `${exerciseTotal}+`
                      : item.href === "/routines" && routineTotal
                        ? `${routineTotal}`
                        : undefined
                  }
                />
              );
            })}
          </div>
        </div>

        {topExercises.length > 0 ? (
          <div className="mt-12">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
                  Most viewed
                </p>
                <h2 className="mt-1 font-display text-2xl tracking-wide text-white sm:text-3xl">
                  TOP EXERCISES
                </h2>
              </div>
              <Link
                href="/exercises"
                className="shrink-0 text-sm text-zinc-400 transition hover:text-white"
              >
                Full library →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {topExercises.map((ex, idx) => (
                <Link
                  key={ex.id}
                  href={`/exercises/${ex.slug}`}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-[#141414] transition hover:border-[#da1f27]/40"
                >
                  <div className="relative aspect-[4/3] bg-black/40">
                    {ex.thumbnail || ex.demo_video_1 ? (
                      <ExerciseMedia
                        src={ex.demo_video_1 || ex.thumbnail || ""}
                        alt={ex.name}
                        poster={ex.thumbnail}
                        preview
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-zinc-600">No preview</div>
                    )}
                    <span className="absolute left-3 top-3 rounded-md bg-black/70 px-2 py-1 text-xs font-semibold text-white">
                      #{idx + 1}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-lg text-white group-hover:text-[#ff8a90]">{ex.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-zinc-500">
                      {ex.summary || "Browse form cues, muscles, and equipment."}
                    </p>
                    <p className="mt-3 text-xs font-medium uppercase tracking-wide text-zinc-500">
                      {(ex.views ?? 0).toLocaleString()} views
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
