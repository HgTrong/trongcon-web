"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import { DifficultyBadge } from "@/components/member/UtilityCard";
import AuthorBadge from "@/components/common/AuthorBadge";
import { fetchRoutines } from "@/lib/catalog-api";
import type { Routine } from "@/lib/catalog-types";

export default function RoutinesPage() {
  const [items, setItems] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRoutines()
      .then((res) => setItems(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <MemberPageShell
      title="TRAINING PROGRAMS"
      subtitle="Multi-day training plans. Each program links to individual workout sessions."
    >
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-56 animate-pulse rounded-xl bg-white/5" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="text-sm text-zinc-500">No public programs yet. Check back soon.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((r) => (
            <Link
              key={r.id}
              href={`/routines/${r.id}`}
              className="group overflow-hidden rounded-xl border border-white/8 bg-[#141414] transition hover:border-[#da1f27]/30 hover:shadow-[0_8px_32px_rgba(218,31,39,0.1)]"
            >
              <div className="relative h-40 overflow-hidden bg-gradient-to-br from-[#1a1a1a] to-[#0d0d0d]">
                {r.image_url ? (
                  <Image
                    src={r.image_url}
                    alt=""
                    fill
                    className="object-cover opacity-80 transition group-hover:scale-[1.03] group-hover:opacity-95"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    unoptimized
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                  <h2 className="line-clamp-2 font-semibold leading-snug text-white group-hover:text-[#ff8a90]">
                    {r.title}
                  </h2>
                  <DifficultyBadge value={r.difficulty} />
                </div>
              </div>
              <div className="p-5 pt-4">
                {r.description ? (
                  <p className="line-clamp-2 text-sm text-zinc-500">{r.description}</p>
                ) : null}
                <div className="mt-4 flex gap-4 text-xs text-zinc-600">
                  <span>{r.workout_count} workouts</span>
                  <span>{r.exercise_count} exercises</span>
                  <span>{r.total_sets} sets</span>
                </div>
                {r.author ? (
                  <div className="mt-4 border-t border-white/6 pt-3">
                    <AuthorBadge author={r.author} tone="dark" />
                  </div>
                ) : null}
                <p className="mt-4 text-xs font-medium uppercase tracking-wide text-[#da1f27]">View program →</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-10 rounded-xl border border-dashed border-white/10 p-6 text-center">
        <p className="text-sm text-zinc-400">Want a coach-built plan tied to your check-ins?</p>
        <Link href="/#pricing" className="mt-3 inline-block text-sm font-medium text-[#da1f27] hover:underline">
          See gym membership →
        </Link>
      </div>
    </MemberPageShell>
  );
}
