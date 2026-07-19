"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import { ApiError } from "@/lib/api";
import { listSessions } from "@/lib/train-api";
import type { WorkoutSession } from "@/lib/train-types";

export default function SessionHistoryPage() {
  const [list, setList] = useState<WorkoutSession[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listSessions({ limit: 40 })
      .then((r) => setList(r.data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load"));
  }, []);

  return (
    <MemberPageShell title="LIFT HISTORY" subtitle="Completed and in-progress sessions.">
      {error ? <p className="text-sm text-[#ff8a90]">{error}</p> : null}
      <ul className="mt-6 space-y-2">
        {list.length === 0 ? (
          <li className="rounded-xl border border-white/8 bg-[#111] px-5 py-8 text-center text-sm text-zinc-500">
            No sessions yet. Start from My workouts or This week.
          </li>
        ) : (
          list.map((s) => (
            <li key={s.id}>
              <Link
                href={`/train/sessions/${s.id}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#111] px-4 py-3 hover:border-[#da1f27]/30"
              >
                <div>
                  <p className="text-sm font-medium text-white">{s.title}</p>
                  <p className="text-xs text-zinc-500">
                    {new Date(s.started_at).toLocaleString()} · {s.source} · {s.items.length} exercises
                  </p>
                </div>
                <span className="text-xs uppercase tracking-wide text-zinc-500">{s.status}</span>
              </Link>
            </li>
          ))
        )}
      </ul>
    </MemberPageShell>
  );
}
