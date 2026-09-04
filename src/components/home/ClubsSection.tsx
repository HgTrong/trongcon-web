"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { fetchBranches, type GymBranch } from "@/lib/gym-api";
import { clubImage } from "@/lib/home-media";

function ClubsSectionInner() {
  const searchParams = useSearchParams();
  const cityFilter = (searchParams.get("city") || "").trim();
  const [clubs, setClubs] = useState<GymBranch[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchBranches({ limit: 50, city: cityFilter || undefined })
      .then((res) => setClubs(res.data || []))
      .catch(() => setClubs([]))
      .finally(() => setLoaded(true));
  }, [cityFilter]);

  useEffect(() => {
    setActive(0);
  }, [cityFilter, clubs.length]);

  useEffect(() => {
    if (clubs.length < 2) return;
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % clubs.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [clubs.length]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || clubs.length === 0) return;
    const card = el.children[active] as HTMLElement | undefined;
    if (!card) return;
    const left = card.offsetLeft - (el.clientWidth - card.clientWidth) / 2;
    el.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [active, clubs.length]);

  const subtitle = useMemo(() => {
    if (cityFilter) return `Chi nhánh tại ${cityFilter} — ảnh CLB từ admin.`;
    return "Sàn tập thật của TrongCon — tải ảnh chi nhánh trong admin. Gặp HLV tại phòng tập.";
  }, [cityFilter]);

  return (
    <section id="clubs" className="relative overflow-hidden border-t border-white/8 light:border-black/10 bg-[#0d0d0d] light:bg-white">
      <div className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-[#da1f27]/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-48 w-48 rounded-full bg-[#da1f27]/8 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Địa điểm</p>
            <h2 className="mt-2 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-4xl">
              PHÒNG TẬP GẦN BẠN
            </h2>
            <p className="mt-3 max-w-xl text-sm text-zinc-400 light:text-zinc-600">{subtitle}</p>
          </div>
          {clubs.length > 1 ? (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setActive((i) => (i - 1 + clubs.length) % clubs.length)}
                className="flex h-10 w-10 items-center justify-center rounded-md border border-white/12 light:border-black/10 text-white light:text-zinc-900 transition hover:border-[#da1f27]/50"
                aria-label="Chi nhánh trước"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => setActive((i) => (i + 1) % clubs.length)}
                className="flex h-10 w-10 items-center justify-center rounded-md border border-white/12 light:border-black/10 text-white light:text-zinc-900 transition hover:border-[#da1f27]/50"
                aria-label="Chi nhánh sau"
              >
                →
              </button>
            </div>
          ) : null}
        </div>

        {!loaded ? (
          <div className="mt-10 flex gap-4 overflow-hidden">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-72 min-w-[280px] flex-1 animate-pulse rounded-2xl bg-white/5 light:bg-black/5" />
            ))}
          </div>
        ) : clubs.length === 0 ? (
          <p className="mt-8 text-sm text-zinc-600">
            {cityFilter
              ? `Chưa có chi nhánh tại ${cityFilter}. Thử chọn thành phố khác.`
              : "Chưa có chi nhánh công khai. Thêm trong admin → Gym → Chi nhánh (kèm ảnh)."}
          </p>
        ) : (
          <>
            <div
              ref={trackRef}
              className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 scrollbar-hide"
            >
              {clubs.map((club, index) => {
                const img = clubImage(club.image_url, index);
                const isActive = index === active;
                return (
                  <article
                    key={club.id}
                    className={`group relative h-[22rem] w-[min(86vw,22rem)] shrink-0 snap-center overflow-hidden rounded-2xl border transition duration-500 ${
                      isActive
                        ? "border-[#da1f27]/45 shadow-[0_20px_50px_rgba(218,31,39,0.18)]"
                        : "border-white/8 light:border-black/10 opacity-80"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      {club.city ? (
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ff8a90]">
                          {club.city}
                          {club.district ? ` · ${club.district}` : ""}
                        </p>
                      ) : null}
                      <h3 className="mt-1 font-display text-2xl tracking-wide text-white">{club.name}</h3>
                      <p className="mt-2 line-clamp-2 text-sm text-zinc-300">{club.address}</p>
                      {club.hours ? <p className="mt-1 text-xs text-zinc-500">{club.hours}</p> : null}
                      <Link
                        href={`/trainers?branch_id=${club.id}`}
                        className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-white transition hover:text-[#ff8a90]"
                      >
                        HLV tại đây <span aria-hidden>→</span>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="mt-4 flex justify-center gap-2">
              {clubs.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActive(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    i === active ? "w-8 bg-[#da1f27]" : "w-2 bg-white/20"
                  }`}
                  aria-label={`Xem ${c.name}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default function ClubsSection() {
  return (
    <Suspense
      fallback={
        <section id="clubs" className="border-t border-white/8 bg-[#0d0d0d]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="h-72 animate-pulse rounded-2xl bg-white/5" />
          </div>
        </section>
      }
    >
      <ClubsSectionInner />
    </Suspense>
  );
}
