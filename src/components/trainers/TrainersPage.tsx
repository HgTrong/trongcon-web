"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { fetchBranch, fetchTrainers, type GymBranch, type Trainer } from "@/lib/gym-api";
import { HERO_SLIDES } from "@/lib/home-media";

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
  const [branch, setBranch] = useState<GymBranch | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTrainers({ limit: 40, branch_id: branchId })
      .then((res) => {
        setTrainers(res.data || []);
        setError(null);
      })
      .catch(() => setError("Không tải được danh sách HLV"));
  }, [branchId]);

  useEffect(() => {
    if (!branchId) {
      setBranch(null);
      return;
    }
    let cancelled = false;
    fetchBranch(branchId)
      .then((b) => {
        if (!cancelled) setBranch(b);
      })
      .catch(() => {
        if (!cancelled) setBranch(null);
      });
    return () => {
      cancelled = true;
    };
  }, [branchId]);

  const branchLabel =
    branch?.name || trainers.find((t) => t.branch_name)?.branch_name || null;

  const placeBits = branch
    ? [branch.district, branch.city].filter(Boolean).join(", ")
    : "";

  const subtitle = branchLabel
    ? [
        `HLV tại cơ sở ${branchLabel}`,
        placeBits || null,
        branch?.address || null,
      ]
        .filter(Boolean)
        .join(" · ")
    : "HLV tại các chi nhánh TrongCon — xem hồ sơ, chuyên môn và nội dung đã đăng.";

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-cover bg-center opacity-25"
        style={{ backgroundImage: `url('${HERO_SLIDES[1].src}')` }}
      />
      <div className="absolute inset-x-0 top-0 h-[28rem] bg-gradient-to-b from-[#0a0a0a]/40 via-[#0a0a0a]/85 to-[#0a0a0a]" />

      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Huấn luyện viên</p>
        <h1 className="mt-2 font-display text-5xl tracking-wide text-white sm:text-6xl">
          {branchLabel ? `HLV · ${branchLabel.toUpperCase()}` : "ĐỘI NGŨ HLV"}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-zinc-400">{subtitle}</p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <Link href="/tim-phong-tap" className="text-xs uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]">
            ← Phòng tập
          </Link>
          {branchId ? (
            <Link href="/trainers" className="text-xs text-zinc-500 hover:text-white">
              Xem tất cả HLV
            </Link>
          ) : null}
        </div>

        {error ? <p className="mt-6 text-sm text-[#ff8a90]">{error}</p> : null}
        {trainers.length === 0 && !error ? (
          <p className="mt-8 text-sm text-zinc-500">
            {branchLabel
              ? `Chưa có HLV công khai tại ${branchLabel}.`
              : "Chưa có HLV công khai. Thêm trong admin → Gym → Huấn luyện viên."}
          </p>
        ) : (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {trainers.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/trainers/${t.id}`}
                  className="group block h-full overflow-hidden rounded-2xl border border-white/8 light:border-black/10 bg-[#111] light:bg-white transition hover:border-[#da1f27]/40 hover:shadow-[0_16px_40px_rgba(218,31,39,0.12)]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#1a1a1a] light:bg-white">
                    {t.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={t.avatar_url}
                        alt=""
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#da1f27]/25 to-[#0a0a0a] font-display text-5xl text-[#ff8a90]">
                        {t.display_name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-transparent to-transparent" />
                  </div>
                  <div className="p-5">
                    <p className="font-display text-xl tracking-wide text-white light:text-zinc-900">{t.display_name}</p>
                    <p className="mt-1 text-sm text-zinc-500">{t.title || "Huấn luyện viên"}</p>
                    {t.branch_name ? (
                      <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#da1f27]">
                        {t.branch_name}
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {specialtyList(t.specialties)
                        .slice(0, 4)
                        .map((s) => (
                          <span
                            key={s}
                            className="rounded bg-white/5 light:bg-black/5 px-1.5 py-0.5 text-[10px] text-zinc-400 light:text-zinc-600"
                          >
                            {s}
                          </span>
                        ))}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
