"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PremiumLockedCard from "@/components/premium/PremiumLockedCard";
import { useAuth } from "@/context/AuthProvider";
import { ApiError, friendlyApiMessage, isPremiumRequiredError } from "@/lib/api";
import { compareEnrollment, getThisWeekEnrollment, listSessions } from "@/lib/train-api";
import type { EnrollmentCompare, TrainingEnrollment, WorkoutSession } from "@/lib/train-types";
import { hasPremiumAccess } from "@/lib/user-utils";

export default function LiftProgressPanel() {
  const { user } = useAuth();
  const premium = hasPremiumAccess(user);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [enrollment, setEnrollment] = useState<TrainingEnrollment | null>(null);
  const [compare, setCompare] = useState<EnrollmentCompare | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!premium) {
      setLocked(true);
      setError(null);
      return;
    }

    let cancelled = false;
    async function load() {
      try {
        const [sessionRes, en] = await Promise.all([
          listSessions({ limit: 8, status: "completed" }),
          getThisWeekEnrollment().catch((err) => {
            if (err instanceof ApiError && err.status === 404) return null;
            throw err;
          }),
        ]);
        if (cancelled) return;
        setSessions(sessionRes.data);
        setEnrollment(en);
        setLocked(false);
        setError(null);
        if (en) {
          const c = await compareEnrollment(en.id);
          if (!cancelled) setCompare(c);
        }
      } catch (err) {
        if (cancelled) return;
        if (isPremiumRequiredError(err)) {
          setLocked(true);
          setError(null);
          return;
        }
        setError(friendlyApiMessage(err, "Could not load lift progress"));
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [premium]);

  if (locked) {
    return (
      <PremiumLockedCard
        title="Training progress"
        description="Completed sessions and week-over-week lift comparisons unlock with Premium."
      />
    );
  }

  if (error) {
    return (
      <p className="rounded-xl border border-[#da1f27]/25 bg-[#da1f27]/8 px-4 py-3 text-sm text-[#ff8a90]">
        {error}
      </p>
    );
  }

  const latestWeeks = compare?.weeks.filter((w) => w.exercises.length > 0).slice(-3) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Lift</p>
          <h3 className="mt-1 font-display text-2xl text-white">Training progress</h3>
          <p className="mt-1 text-sm text-zinc-500">
            {enrollment
              ? `Active: ${enrollment.title} (${enrollment.weeks} weeks)`
              : "No active N-week program"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/train/this-week"
            className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
          >
            This week
          </Link>
          <Link
            href="/train/history"
            className="rounded-md border border-white/14 px-4 py-2 text-sm text-zinc-300 hover:border-[#da1f27]/35"
          >
            Full history
          </Link>
        </div>
      </div>

      {latestWeeks.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {latestWeeks.map((w) => (
            <div key={w.week_index} className="rounded-xl border border-white/8 bg-[#111]/80 px-4 py-3">
              <p className="text-xs uppercase tracking-wide text-zinc-500">Week {w.week_index}</p>
              <p className="mt-1 font-display text-2xl text-white">{Math.round(w.total_volume)}</p>
              <p className="text-xs text-zinc-600">kg volume</p>
            </div>
          ))}
        </div>
      ) : null}

      <div className="rounded-2xl border border-white/10 bg-[#111] p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Recent sessions</p>
        {sessions.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-600">
            No completed sessions yet.{" "}
            <Link href="/train/workouts" className="text-[#da1f27]">
              Start a workout
            </Link>
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {sessions.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/train/sessions/${s.id}`}
                  className="flex justify-between gap-2 text-sm text-zinc-300 hover:text-white"
                >
                  <span>{s.title}</span>
                  <span className="text-xs text-zinc-600">
                    {new Date(s.completed_at || s.started_at).toLocaleDateString()}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
