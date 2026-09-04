"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import ExerciseMuscleMap from "@/components/exercises/ExerciseMuscleMap";
import SaveWorkoutButton from "@/components/workouts/SaveWorkoutButton";
import AuthorBadge from "@/components/common/AuthorBadge";
import { DifficultyBadge, GoalBadge } from "@/components/member/UtilityCard";
import { exerciseImage } from "@/lib/catalog-api";
import type { Equipment, ExerciseListItem, Muscle, Workout } from "@/lib/catalog-types";
import { difficultyLabels, label, workoutGoalLabels } from "@/lib/exercise-utils";
import { equipmentHasIcon, equipmentIconHint } from "@/lib/body-map-filters";
import {
  uniqueEquipmentFromWorkout,
  workoutDifficultyHero,
  workoutGoalAccent,
  workoutHeroExercise,
  workoutRegionHighlights,
  workoutSummary,
} from "@/lib/workout-utils";

type Props = {
  workout: Workout;
  exerciseById: Map<number, ExerciseListItem>;
  muscleCatalog: Muscle[];
  equipmentById: Map<number, Equipment>;
};

function EquipmentChip({ eq }: { eq: Equipment }) {
  return (
    <span
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-zinc-100 p-1"
      title={eq.name}
    >
      {equipmentHasIcon(eq.icon) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={eq.icon} alt="" className="h-full w-full object-contain" loading="lazy" />
      ) : (
        <span className="text-[9px] font-bold text-[#1e3a5f]">{equipmentIconHint(eq.name)}</span>
      )}
    </span>
  );
}

export default function WorkoutCard({ workout, exerciseById, muscleCatalog, equipmentById }: Props) {
  const [equipmentOpen, setEquipmentOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const heroExercise = useMemo(
    () => workoutHeroExercise(workout.items, exerciseById),
    [workout.items, exerciseById],
  );
  const heroSrc = workout.image_url || (heroExercise ? exerciseImage(heroExercise) : null);
  const heroOpacity = workout.image_url ? "opacity-80 group-hover:opacity-95" : "opacity-35 group-hover:opacity-45";
  const equipment = useMemo(
    () => uniqueEquipmentFromWorkout(workout.items, exerciseById),
    [workout.items, exerciseById],
  );
  const equipmentItems = useMemo(
    () =>
      equipment
        .map((e) => equipmentById.get(e.id))
        .filter((e): e is Equipment => Boolean(e)),
    [equipment, equipmentById],
  );
  const highlights = useMemo(
    () => workoutRegionHighlights(workout.items, exerciseById, muscleCatalog),
    [workout.items, exerciseById, muscleCatalog],
  );
  const accent = workoutGoalAccent[workout.goal] ?? "border-white/10";
  const heroGradient = workoutDifficultyHero[workout.difficulty] ?? "from-[#1a1a1a] to-[#0d0d0d]";

  return (
    <article
      className={`overflow-hidden rounded-xl border border-t-4 bg-[#111] light:bg-white shadow-lg transition hover:shadow-[0_12px_40px_rgba(0,0,0,0.45)] ${accent}`}
    >
      <Link href={`/workouts/${workout.id}`} className="group relative block h-36 overflow-hidden">
        <div className={`absolute inset-0 bg-gradient-to-br ${heroGradient}`} />
        {heroSrc ? (
          <Image
            src={heroSrc}
            alt=""
            fill
            className={`object-cover transition group-hover:scale-[1.02] ${heroOpacity}`}
            sizes="(max-width: 768px) 100vw, 33vw"
            unoptimized
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-[#111]/50 to-transparent" />
        <div className="relative flex h-full flex-col justify-between p-4">
          <div className="flex items-start justify-between gap-2">
            <h2 className="line-clamp-2 flex-1 font-semibold leading-snug text-white light:text-zinc-900 group-hover:text-[#ff8a90]">
              {workout.title}
            </h2>
            <SaveWorkoutButton workoutId={workout.id} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <GoalBadge value={workout.goal} />
            <DifficultyBadge value={workout.difficulty} />
          </div>
        </div>
      </Link>

      {workout.author ? (
        <div className="flex items-center justify-between gap-2 border-t border-white/6 light:border-black/10 bg-white/[0.02] light:bg-black/5 px-4 py-2">
          <AuthorBadge author={workout.author} tone="dark" />
          <span className="text-[10px] font-medium uppercase tracking-wide text-zinc-500">HLV</span>
        </div>
      ) : null}

      <div className="border-t border-white/6 light:border-black/10">
        <button
          type="button"
          onClick={() => setEquipmentOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm transition hover:bg-white/[0.02] light:hover:bg-black/5"
        >
          <span className="font-medium text-zinc-300 light:text-zinc-600">Dụng cụ</span>
          <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
            {!equipmentOpen && equipmentItems.length > 0 ? (
              <div className="flex flex-wrap justify-end gap-1">
                {equipmentItems.slice(0, 5).map((eq) => (
                  <EquipmentChip key={eq.id} eq={eq} />
                ))}
                {equipmentItems.length > 5 ? (
                  <span className="self-center text-xs text-zinc-500">+{equipmentItems.length - 5}</span>
                ) : null}
              </div>
            ) : !equipmentOpen && equipment.length > 0 ? (
              <span className="truncate text-xs text-zinc-500">
                {equipment.map((e) => e.name).join(", ")}
              </span>
            ) : (
              <span className="text-xs text-zinc-600">—</span>
            )}
            <span className="shrink-0 text-zinc-500">{equipmentOpen ? "−" : "+"}</span>
          </div>
        </button>
        {equipmentOpen ? (
          <div className="border-t border-white/6 light:border-black/10 px-4 py-3">
            {equipmentItems.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {equipmentItems.map((eq) => (
                  <div key={eq.id} className="flex items-center gap-2 rounded-lg bg-white/[0.03] light:bg-black/5 px-2 py-1.5">
                    <EquipmentChip eq={eq} />
                    <span className="text-xs text-zinc-400 light:text-zinc-600">{eq.name}</span>
                  </div>
                ))}
              </div>
            ) : equipment.length > 0 ? (
              <p className="text-xs text-zinc-500">{equipment.map((e) => e.name).join(" · ")}</p>
            ) : (
              <p className="text-xs text-zinc-600">Chưa liệt kê dụng cụ</p>
            )}
          </div>
        ) : null}
      </div>

      <div className="border-t border-white/6 light:border-black/10 px-3 py-3">
        <ExerciseMuscleMap highlights={highlights} />
      </div>

      <div className="border-t border-white/6 light:border-black/10">
        <button
          type="button"
          onClick={() => setDetailsOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm transition hover:bg-white/[0.02] light:hover:bg-black/5"
        >
          <span className="font-medium text-zinc-300 light:text-zinc-600">Mô tả</span>
          <span className="shrink-0 text-zinc-500">{detailsOpen ? "−" : "+"}</span>
        </button>
        {detailsOpen ? (
          <div className="space-y-3 border-t border-white/6 light:border-black/10 px-4 py-3">
            <p className="text-xs leading-relaxed text-zinc-500">
              Buổi {label(workoutGoalLabels, workout.goal)} · cấp {label(difficultyLabels, workout.difficulty)}
            </p>
            <p className="text-sm text-zinc-400 light:text-zinc-600">{workoutSummary(workout)}</p>
            <div className="flex flex-wrap gap-3 text-xs text-zinc-600">
              <span>{workout.exercise_count} bài tập</span>
              <span>{workout.total_sets} hiệp</span>
              {(workout.views ?? 0) > 0 ? <span>{workout.views} lượt xem</span> : null}
            </div>
            <Link
              href={`/workouts/${workout.id}`}
              className="inline-block text-xs font-semibold uppercase tracking-wide text-[#da1f27] hover:underline"
            >
              Mở buổi tập →
            </Link>
          </div>
        ) : null}
      </div>
    </article>
  );
}
