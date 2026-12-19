"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchTrainers, type Trainer } from "@/lib/gym-api";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function CoachesStrip() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);

  useEffect(() => {
    fetchTrainers({ limit: 12, page: 1 })
      .then((res) => setTrainers(res.data || []))
      .catch(() => setTrainers([]));
  }, []);

  if (trainers.length === 0) return null;

  return (
    <section className="border-y border-white/8 light:border-black/10 bg-[#111] light:bg-white py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Huấn luyện viên</p>
            <h2 className="mt-2 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-4xl">
              TẬP CÙNG HLV
            </h2>
          </div>
          <Link
            href="/trainers"
            className="text-sm font-medium text-[#ff8a90] transition hover:text-white"
          >
            Tất cả HLV →
          </Link>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trainers.map((t) => (
            <li key={t.id}>
              <Link
                href={`/trainers/${t.id}`}
                className="flex items-center gap-4 rounded-xl border border-white/8 light:border-black/10 bg-[#0a0a0a] light:bg-[#f6f5f3] p-4 transition hover:border-[#da1f27]/35"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#da1f27]/20 text-sm font-semibold text-[#ff8a90]">
                  {t.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.avatar_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    initials(t.display_name)
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white light:text-zinc-900">{t.display_name}</p>
                  <p className="truncate text-sm text-zinc-500">{t.title || "Huấn luyện viên"}</p>
                  {t.branch_name ? (
                    <p className="mt-1 truncate text-xs text-zinc-600 light:text-zinc-500">{t.branch_name}</p>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
