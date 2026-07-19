"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchBranches, type GymBranch } from "@/lib/gym-api";

export default function ClubsSection() {
  const [clubs, setClubs] = useState<GymBranch[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetchBranches({ limit: 12 })
      .then((res) => setClubs(res.data || []))
      .catch(() => setClubs([]))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <section id="clubs" className="border-t border-white/8 bg-[#0d0d0d]">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">Locations</p>
        <h2 className="mt-2 font-display text-2xl tracking-wide text-white sm:text-3xl">CLUBS NEAR YOU</h2>
        <p className="mt-3 max-w-xl text-sm text-zinc-400">
          Real TrongCon branches — managed from admin. Meet coaches at your club.
        </p>

        {!loaded ? (
          <p className="mt-8 text-sm text-zinc-600">Loading clubs…</p>
        ) : clubs.length === 0 ? (
          <p className="mt-8 text-sm text-zinc-600">
            No branches published yet. Add them in admin → Gym → Branches.
          </p>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {clubs.map((club) => (
              <article key={club.id} className="rounded-xl border border-white/8 bg-[#141414] p-5">
                <h3 className="font-semibold text-white">{club.name}</h3>
                {club.city ? <p className="mt-1 text-xs uppercase tracking-wide text-zinc-600">{club.city}</p> : null}
                <p className="mt-2 text-sm text-zinc-500">{club.address}</p>
                {club.hours ? <p className="mt-1 text-xs text-zinc-600">{club.hours}</p> : null}
                {club.phone ? <p className="mt-1 text-sm text-[#da1f27]">{club.phone}</p> : null}
                <Link
                  href={`/trainers?branch_id=${club.id}`}
                  className="mt-4 inline-block text-xs uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]"
                >
                  Coaches here →
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
