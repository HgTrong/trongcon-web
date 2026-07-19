"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { fetchTrainers, type Trainer } from "@/lib/gym-api";

function specialtyList(s: string) {
  return s
    .split(/[,;]/)
    .map((x) => x.trim())
    .filter(Boolean);
}

export default function TrainersPage() {
  const search = useSearchParams();
  const branchId = useMemo(() => {
    const raw = search.get("branch_id");
    const n = raw ? Number(raw) : NaN;
    return Number.isFinite(n) && n > 0 ? n : undefined;
  }, [search]);

  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTrainers({ limit: 40, branch_id: branchId })
      .then((res) => {
        setTrainers(res.data || []);
        setError(null);
      })
      .catch(() => setError("Could not load trainers"));
  }, [branchId]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Coaches</p>
      <h1 className="mt-2 font-display text-4xl tracking-wide text-white">MEET THE TEAM</h1>
      <p className="mt-2 max-w-xl text-sm text-zinc-400">
        Personal trainers staffed at TrongCon clubs — open a profile to see bio & specialties.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/#clubs" className="text-xs uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]">
          ← Clubs
        </Link>
        {branchId ? (
          <Link href="/trainers" className="text-xs text-zinc-500 hover:text-white">
            Clear branch filter
          </Link>
        ) : null}
      </div>

      {error ? <p className="mt-6 text-sm text-[#ff8a90]">{error}</p> : null}
      {trainers.length === 0 && !error ? (
        <p className="mt-8 text-sm text-zinc-500">No public trainers yet. Create profiles in admin → Gym → Trainers.</p>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trainers.map((t) => (
            <li key={t.id}>
              <Link
                href={`/trainers/${t.id}`}
                className="block h-full rounded-xl border border-white/8 bg-white/[0.02] p-5 transition hover:border-[#da1f27]/35"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[#da1f27]/20 text-sm font-semibold text-[#ff8a90]">
                    {t.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={t.avatar_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      t.display_name.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">{t.display_name}</p>
                    <p className="truncate text-xs text-zinc-500">{t.title || "Personal trainer"}</p>
                  </div>
                </div>
                {t.branch_name ? (
                  <p className="mt-3 text-xs uppercase tracking-wide text-zinc-600">{t.branch_name}</p>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {specialtyList(t.specialties)
                    .slice(0, 4)
                    .map((s) => (
                      <span key={s} className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-zinc-400">
                        {s}
                      </span>
                    ))}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
