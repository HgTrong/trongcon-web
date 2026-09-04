"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import { fetchExercises, fetchMuscles } from "@/lib/catalog-api";
import ExerciseListRow from "@/components/exercises/ExerciseListRow";
import type { ExerciseListItem, Muscle } from "@/lib/catalog-types";
import { bodyRegionMeta, isBodyRegion, type BodyRegionId } from "@/lib/body-map-config";

const difficulties = ["", "novice", "intermediate", "advanced"];
const difficultyLabels: Record<string, string> = {
  "": "Mọi cấp độ",
  novice: "Cơ bản",
  intermediate: "Trung cấp",
  advanced: "Nâng cao",
};
const PAGE_SIZE = 8;

function ExercisesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const muscleFromUrl = searchParams.get("muscle");
  const regionFromUrl = searchParams.get("region");
  const difficultyFromUrl = searchParams.get("difficulty");
  const equipmentIdFromUrl = searchParams.get("equipment_id");
  const equipmentIdsFromUrl = searchParams.get("equipment_ids");

  const [items, setItems] = useState<ExerciseListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [muscleId, setMuscleId] = useState<number | undefined>();
  const [equipmentIds, setEquipmentIds] = useState<number[]>([]);
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [regionFilter, setRegionFilter] = useState<BodyRegionId | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMuscles()
      .then((res) => setMuscles(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (muscleFromUrl) {
      const id = Number(muscleFromUrl);
      if (!Number.isNaN(id)) setMuscleId(id);
    } else {
      setMuscleId(undefined);
    }
    if (isBodyRegion(regionFromUrl)) {
      setRegionFilter(regionFromUrl);
    } else {
      setRegionFilter(undefined);
    }
    if (difficultyFromUrl && difficulties.includes(difficultyFromUrl)) {
      setDifficulty(difficultyFromUrl);
    }
    const ids: number[] = [];
    if (equipmentIdsFromUrl) {
      for (const part of equipmentIdsFromUrl.split(",")) {
        const id = Number(part);
        if (!Number.isNaN(id)) ids.push(id);
      }
    } else if (equipmentIdFromUrl) {
      const id = Number(equipmentIdFromUrl);
      if (!Number.isNaN(id)) ids.push(id);
    }
    setEquipmentIds(ids);
  }, [muscleFromUrl, regionFromUrl, difficultyFromUrl, equipmentIdFromUrl, equipmentIdsFromUrl]);

  const regionMuscles = useMemo(() => {
    if (!regionFilter) return [];
    return muscles.filter((m) => m.region === regionFilter);
  }, [muscles, regionFilter]);

  const selectedMuscle = useMemo(
    () => muscles.find((m) => m.id === muscleId) ?? null,
    [muscles, muscleId],
  );

  const filteredMuscleOptions = useMemo(() => {
    if (!regionFilter) return muscles;
    return regionMuscles;
  }, [muscles, regionFilter, regionMuscles]);

  useEffect(() => {
    const t = setTimeout(() => setQuery(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const updateMuscleFilter = useCallback(
    (id: number | undefined) => {
      setMuscleId(id);
      setPage(1);
      if (regionFilter) {
        const qs = new URLSearchParams({ region: regionFilter });
        if (id) qs.set("muscle", String(id));
        router.replace(`/exercises?${qs}`, { scroll: false });
      } else if (id) {
        router.replace(`/exercises?muscle=${id}`, { scroll: false });
      } else {
        router.replace("/exercises", { scroll: false });
      }
    },
    [regionFilter, router],
  );

  const filterByEquipment = useCallback(
    (list: ExerciseListItem[]) => {
      if (!equipmentIds.length) return list;
      return list.filter((ex) => ex.equipment_id && equipmentIds.includes(ex.equipment_id));
    },
    [equipmentIds],
  );

  const apiEquipmentId = equipmentIds.length === 1 ? equipmentIds[0] : undefined;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (regionFilter && !muscleId) {
        if (!regionMuscles.length) {
          setItems([]);
          setTotal(0);
          return;
        }
        const results = await Promise.all(
          regionMuscles.map((m) =>
            fetchExercises({
              page: 1,
              limit: 100,
              q: query || undefined,
              difficulty: difficulty || undefined,
              muscle_id: m.id,
              equipment_id: apiEquipmentId,
            }),
          ),
        );
        const seen = new Set<number>();
        const merged: ExerciseListItem[] = [];
        for (const res of results) {
          for (const ex of res.data) {
            if (!seen.has(ex.id)) {
              seen.add(ex.id);
              merged.push(ex);
            }
          }
        }
        const filtered = filterByEquipment(merged);
        setTotal(filtered.length);
        setItems(filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE));
        return;
      }

      const res = await fetchExercises({
        page: equipmentIds.length > 1 ? 1 : page,
        limit: equipmentIds.length > 1 ? 200 : PAGE_SIZE,
        q: query || undefined,
        difficulty: difficulty || undefined,
        muscle_id: muscleId,
        equipment_id: apiEquipmentId,
      });
      if (equipmentIds.length > 1) {
        const filtered = filterByEquipment(res.data);
        setTotal(filtered.length);
        setItems(filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE));
      } else {
        setItems(res.data);
        setTotal(res.total);
      }
    } catch {
      setError("Không tải được danh sách bài tập. API có đang chạy không?");
    } finally {
      setLoading(false);
    }
  }, [
    page,
    query,
    difficulty,
    muscleId,
    regionFilter,
    regionMuscles,
    apiEquipmentId,
    equipmentIds.length,
    filterByEquipment,
  ]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [query, difficulty, muscleId, regionFilter, equipmentIds]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const pageTitle = regionFilter
    ? selectedMuscle
      ? `BÀI TẬP · ${selectedMuscle.name.toUpperCase()}`
      : `BÀI TẬP · ${bodyRegionMeta[regionFilter].label.toUpperCase()}`
    : "THƯ VIỆN BÀI TẬP";

  const pageSubtitle = regionFilter
    ? selectedMuscle
      ? `Bài tập cho nhóm ${selectedMuscle.name}. Mỗi mục có video demo và các bước chính.`
      : `${bodyRegionMeta[regionFilter].description} Chọn một nhóm cơ hoặc xem tất cả trong vùng này.`
    : "Mỗi mục hiển thị tên, độ khó, video demo và các bước chính. Bấm để xem hướng dẫn đầy đủ.";

  return (
    <MemberPageShell requireAuth={false} title={pageTitle} subtitle={pageSubtitle}>
      {regionFilter ? (
        <div className="mb-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#da1f27]/25 bg-[#da1f27]/8 px-4 py-3">
            <p className="text-sm text-zinc-300 light:text-zinc-600">
              Từ bản đồ cơ:{" "}
              <span className="font-medium text-[#ff8a90]">
                {bodyRegionMeta[regionFilter].label}
              </span>
            </p>
            <div className="flex flex-wrap gap-3 text-xs">
              <Link href="/body-map" className="font-medium text-[#da1f27] hover:underline">
                ← Về bản đồ cơ
              </Link>
              <Link href="/exercises" className="text-zinc-500 hover:text-zinc-300">
                Toàn bộ thư viện
              </Link>
            </div>
          </div>

          {regionMuscles.length > 0 ? (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Nhóm cơ trong vùng này
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => updateMuscleFilter(undefined)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    !muscleId
                      ? "bg-[#da1f27] text-white"
                      : "border border-white/10 light:border-black/10 text-zinc-400 light:text-zinc-600 hover:border-[#da1f27]/30"
                  }`}
                >
                  Tất cả {bodyRegionMeta[regionFilter].label}
                </button>
                {regionMuscles.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updateMuscleFilter(m.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      muscleId === m.id
                        ? "bg-[#da1f27] text-white"
                        : "border border-white/10 light:border-black/10 text-zinc-400 light:text-zinc-600 hover:border-[#da1f27]/30 hover:text-zinc-200"
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tìm bài tập…"
          className="flex-1 rounded-lg border border-white/12 light:border-black/10 bg-[#111] light:bg-white px-4 py-2.5 text-sm text-white light:text-zinc-900 outline-none placeholder:text-zinc-600 light:placeholder:text-zinc-400 focus:border-[#da1f27]/40"
        />
        {!regionFilter ? (
          <select
            value={muscleId ?? ""}
            onChange={(e) =>
              updateMuscleFilter(e.target.value ? Number(e.target.value) : undefined)
            }
            className="rounded-lg border border-white/12 light:border-black/10 bg-[#111] light:bg-white px-3 py-2.5 text-sm text-white light:text-zinc-900 outline-none focus:border-[#da1f27]/40"
          >
            <option value="">Tất cả nhóm cơ</option>
            {filteredMuscleOptions.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {difficulties.map((d) => (
          <button
            key={d || "all"}
            type="button"
            onClick={() => setDifficulty(d)}
            className={`rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wide transition ${
              difficulty === d
                ? "bg-[#da1f27] text-white"
                : "border border-white/10 light:border-black/10 text-zinc-400 light:text-zinc-600 hover:border-[#da1f27]/30"
            }`}
          >
            {difficultyLabels[d] ?? d}
          </button>
        ))}
      </div>

      {error ? (
        <p className="mt-8 rounded-lg border border-[#da1f27]/30 bg-[#da1f27]/10 px-4 py-3 text-sm text-[#ff8a90]">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="mt-10 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-xl bg-white/5 light:bg-black/5" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="mt-10 text-center text-sm text-zinc-500">Không tìm thấy bài tập nào.</p>
      ) : (
        <>
          <p className="mt-6 text-xs text-zinc-600">{total} bài tập</p>
          <div className="mt-4 space-y-5">
            {items.map((ex) => (
              <ExerciseListRow key={ex.id} exercise={ex} />
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 disabled:opacity-40"
              >
                Trước
              </button>
              <span className="text-sm text-zinc-500">
                Trang {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          ) : null}
        </>
      )}
    </MemberPageShell>
  );
}

export default function ExercisesPage() {
  return (
    <Suspense
      fallback={
        <MemberPageShell requireAuth={false} title="THƯ VIỆN BÀI TẬP">
          <div className="h-64 animate-pulse rounded-xl bg-white/5 light:bg-black/5" />
        </MemberPageShell>
      }
    >
      <ExercisesContent />
    </Suspense>
  );
}
