"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import BodyMapFilters, { defaultBodyMapFilters } from "@/components/body-map/BodyMapFilters";
import BodyMapMuscleIndex from "@/components/body-map/BodyMapMuscleIndex";
import MuscleWikiBodyMap, {
  type MuscleWikiSelection,
} from "@/components/body-map/MuscleWikiBodyMap";
import MemberPageShell from "@/components/member/MemberPageShell";
import { fetchMuscles } from "@/lib/catalog-api";
import type { Muscle } from "@/lib/catalog-types";
import { bodyRegionMeta, type BodyRegionId } from "@/lib/body-map-config";
import {
  type BodyMapFilterState,
  buildExerciseListUrl,
  buildExerciseListUrlFromMuscle,
} from "@/lib/body-map-filters";

export default function BodyMapPage() {
  const router = useRouter();
  const [filters, setFilters] = useState<BodyMapFilterState>(defaultBodyMapFilters);
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [hoveredMuscle, setHoveredMuscle] = useState<MuscleWikiSelection | null>(null);

  useEffect(() => {
    fetchMuscles({ limit: 200 })
      .then((res) => setMuscles(res.data))
      .catch(() => {});
  }, []);

  const slugToMuscle = useMemo(() => {
    const map = new Map<string, Muscle>();
    for (const m of muscles) map.set(m.slug, m);
    return map;
  }, [muscles]);

  const muscleNames = useMemo(() => {
    const names: Record<string, string> = {};
    for (const m of muscles) names[m.slug] = m.name;
    return names;
  }, [muscles]);

  const goToMuscle = useCallback(
    (muscle: Muscle) => {
      const region = (muscle.region in bodyRegionMeta
        ? muscle.region
        : "core") as BodyRegionId;
      router.push(buildExerciseListUrlFromMuscle(muscle.id, region, filters));
    },
    [router, filters],
  );

  function resolveMuscle(slug: string): Muscle | undefined {
    return slugToMuscle.get(slug);
  }

  function selectMuscle(selection: MuscleWikiSelection) {
    const muscle = resolveMuscle(selection.muscleSlug);
    if (muscle) {
      goToMuscle(muscle);
      return;
    }
    router.push(buildExerciseListUrl(selection.region, filters));
  }

  function onMuscleHover(selection: MuscleWikiSelection | null) {
    setHoveredMuscle(selection);
  }

  const hoverTitle = hoveredMuscle
    ? muscleNames[hoveredMuscle.muscleSlug] || hoveredMuscle.label
    : null;

  const hoverDesc = hoveredMuscle
    ? `Nhấn để xem bài tập cho ${muscleNames[hoveredMuscle.muscleSlug] || hoveredMuscle.label}`
    : "Mặt trước bên trái, mặt sau bên phải — nhấn vào một nhóm cơ hoặc chọn từ danh sách dưới đây";

  return (
    <MemberPageShell
      wide
      requireAuth={false}
      title="BẢN ĐỒ CƠ"
      subtitle="Chọn nhóm cơ trên sơ đồ hoặc danh sách để tìm bài tập phù hợp."
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(260px,22rem)] lg:items-start">
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111]">
          <div className="border-b border-white/8 bg-[#141414] px-3 py-3 sm:px-4">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-[#da1f27]">
              {hoverTitle ?? "Chọn một nhóm cơ"}
            </p>
            <p className="mt-2 text-center text-sm text-zinc-500">{hoverDesc}</p>
          </div>

          <div className="bg-[#E7ECEF] px-2 py-4 sm:px-4 sm:py-5">
            <MuscleWikiBodyMap
              interactive
              hoveredId={hoveredMuscle?.id}
              muscleNames={muscleNames}
              onMuscleClick={selectMuscle}
              onMuscleHover={onMuscleHover}
            />
          </div>

          <div className="border-t border-white/8 px-3 py-3 sm:px-4">
            <BodyMapMuscleIndex muscles={muscles} onSelect={goToMuscle} />
          </div>

          <div className="border-t border-white/8 px-3 py-2.5 text-center sm:px-4">
            <button
              type="button"
              onClick={() => router.push("/exercises")}
              className="text-sm font-medium text-[#da1f27] hover:text-[#ff8a90]"
            >
              Xem toàn bộ thư viện bài tập →
            </button>
          </div>
        </div>

        <BodyMapFilters filters={filters} onChange={setFilters} />
      </div>
    </MemberPageShell>
  );
}
