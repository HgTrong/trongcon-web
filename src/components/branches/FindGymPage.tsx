"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { fetchBranches, type GymBranch } from "@/lib/gym-api";
import { clubImage } from "@/lib/home-media";

const BranchesLeafletMap = dynamic(() => import("@/components/branches/BranchesLeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#111] light:bg-white text-sm text-zinc-500">
      Đang tải bản đồ…
    </div>
  ),
});

export default function FindGymPage() {
  const [branches, setBranches] = useState<GymBranch[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    fetchBranches({ limit: 50 })
      .then((res) => {
        const list = res.data || [];
        setBranches(list);
        if (list[0]) setSelectedId(list[0].id);
      })
      .catch(() => setBranches([]))
      .finally(() => setLoaded(true));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return branches;
    return branches.filter((b) => {
      const hay = `${b.name} ${b.address} ${b.district || ""} ${b.city} ${b.phone}`.toLowerCase();
      return hay.includes(q);
    });
  }, [branches, query]);

  useEffect(() => {
    if (filtered.length === 0) {
      setSelectedId(null);
      return;
    }
    if (selectedId == null || !filtered.some((b) => b.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  const selected = filtered.find((b) => b.id === selectedId) || null;
  const selectedIndex = selected ? branches.findIndex((b) => b.id === selected.id) : 0;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-[#0a0a0a] light:bg-[#f6f5f3] lg:h-[calc(100vh-4rem)] lg:flex-row lg:overflow-hidden">
      {/* Sidebar */}
      <aside className="flex w-full flex-col border-b border-white/8 light:border-black/10 bg-[#0d0d0d] light:bg-white lg:w-[380px] lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="border-b border-white/8 light:border-black/10 px-4 py-5 sm:px-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#da1f27]">Địa điểm</p>
          <h1 className="mt-1 font-display text-3xl tracking-wide text-white light:text-zinc-900">TRONGCON GẦN BẠN</h1>
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
            }}
          >
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm theo tên, địa chỉ, thành phố…"
              className="min-w-0 flex-1 rounded-md border border-white/12 light:border-black/10 bg-[#141414] light:bg-white px-3 py-2.5 text-sm text-white light:text-zinc-900 outline-none placeholder:text-zinc-600 light:placeholder:text-zinc-400 focus:border-[#da1f27]/50"
            />
            <button
              type="submit"
              className="shrink-0 rounded-md bg-[#da1f27] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d]"
            >
              Tìm
            </button>
          </form>
          <p className="mt-3 text-xs text-zinc-500">
            {loaded ? `${filtered.length} địa điểm` : "Đang tải…"}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3 sm:px-4">
          {!loaded ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-28 animate-pulse rounded-xl bg-white/5 light:bg-black/5" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="px-2 py-8 text-sm text-zinc-500">Không tìm thấy chi nhánh phù hợp.</p>
          ) : (
            <ul className="space-y-2">
              {filtered.map((b, i) => {
                const active = b.id === selectedId;
                const img = clubImage(b.image_url, i);
                return (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(b.id)}
                      className={`flex w-full gap-3 rounded-xl border p-3 text-left transition ${
                        active
                          ? "border-[#da1f27]/50 bg-[#da1f27]/10"
                          : "border-white/8 light:border-black/10 bg-[#141414] light:bg-white hover:border-white/16"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img} alt="" className="h-20 w-20 shrink-0 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-white light:text-zinc-900">{b.name}</p>
                        {b.hours ? (
                          <p className="mt-0.5 truncate text-xs text-[#ff8a90]">{b.hours}</p>
                        ) : null}
                        <p className="mt-1 line-clamp-2 text-xs text-zinc-500">
                          {b.address}
                          {b.city ? ` · ${b.city}` : ""}
                        </p>
                        {b.phone ? <p className="mt-1 text-xs text-zinc-600">{b.phone}</p> : null}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>

      {/* Map + detail overlay */}
      <div className="relative min-h-[420px] flex-1 lg:min-h-0">
        <BranchesLeafletMap
          branches={filtered}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />

        {selected ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[500] p-3 sm:p-4 lg:inset-x-auto lg:bottom-auto lg:left-4 lg:top-4 lg:w-[340px]">
            <div className="pointer-events-auto overflow-hidden rounded-2xl border border-white/12 light:border-black/10 bg-[#141414]/96 light:bg-white/96 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={clubImage(selected.image_url, Math.max(0, selectedIndex))}
                alt=""
                className="h-36 w-full object-cover"
              />
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-2xl tracking-wide text-white light:text-zinc-900">{selected.name}</h2>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="rounded-md p-1 text-zinc-500 hover:bg-white/5 light:hover:bg-black/5 hover:text-white light:hover:text-zinc-900"
                    aria-label="Đóng"
                  >
                    ✕
                  </button>
                </div>
                {selected.description ? (
                  <p className="mt-2 line-clamp-2 text-sm text-zinc-400 light:text-zinc-600">{selected.description}</p>
                ) : null}
                <p className="mt-3 text-sm text-zinc-300 light:text-zinc-600">{selected.address}</p>
                {selected.city ? (
                  <p className="text-xs text-zinc-500">
                    {[selected.district, selected.city].filter(Boolean).join(" · ")}
                  </p>
                ) : null}
                {selected.phone ? (
                  <a href={`tel:${selected.phone}`} className="mt-2 block text-sm text-[#ff8a90]">
                    {selected.phone}
                  </a>
                ) : null}
                {selected.hours ? <p className="mt-1 text-xs text-zinc-500">{selected.hours}</p> : null}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/trainers?branch_id=${selected.id}`}
                    className="rounded-md bg-[#da1f27] px-3 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
                  >
                    Xem HLV
                  </Link>
                  <Link
                    href="/#membership"
                    className="rounded-md border border-white/14 light:border-black/10 px-3 py-2 text-sm font-semibold text-zinc-200 light:text-zinc-600 hover:border-[#da1f27]/40"
                  >
                    Tham gia
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
