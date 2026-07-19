import type { ExerciseListItem, ExerciseMuscle, Muscle, Workout, WorkoutItem } from "@/lib/catalog-types";
import { buildRegionHighlights, type RegionHighlight } from "@/lib/exercise-utils";

export function uniqueEquipmentFromWorkout(
  items: WorkoutItem[],
  exerciseById: Map<number, ExerciseListItem>,
): { id: number; name: string }[] {
  const seen = new Set<number>();
  const result: { id: number; name: string }[] = [];
  for (const item of items) {
    const ex = exerciseById.get(item.exercise_id);
    if (!ex?.equipment_id || seen.has(ex.equipment_id)) continue;
    seen.add(ex.equipment_id);
    result.push({ id: ex.equipment_id, name: ex.equipment_name || "Equipment" });
  }
  return result;
}

export function workoutRegionHighlights(
  items: WorkoutItem[],
  exerciseById: Map<number, ExerciseListItem>,
  muscleCatalog: Muscle[],
): RegionHighlight[] {
  const merged: ExerciseMuscle[] = [];
  const seen = new Set<string>();

  for (const item of items) {
    const ex = exerciseById.get(item.exercise_id);
    if (!ex?.muscles) continue;
    for (const m of ex.muscles) {
      const key = `${m.muscle_id}:${m.role}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(m);
    }
  }

  return buildRegionHighlights(merged, muscleCatalog);
}

export function workoutHeroExercise(
  items: WorkoutItem[],
  exerciseById: Map<number, ExerciseListItem>,
): ExerciseListItem | null {
  for (const item of items) {
    const ex = exerciseById.get(item.exercise_id);
    if (ex) return ex;
  }
  return null;
}

export const workoutGoalAccent: Record<string, string> = {
  gain_muscle: "border-violet-500/60",
  gain_strength: "border-sky-500/60",
  lose_weight: "border-orange-500/60",
};

export const workoutDifficultyHero: Record<string, string> = {
  novice: "from-amber-900/40 via-[#141414] to-[#0d0d0d]",
  intermediate: "from-emerald-900/35 via-[#141414] to-[#0d0d0d]",
  advanced: "from-[#da1f27]/30 via-[#141414] to-[#0d0d0d]",
};

export function workoutSummary(workout: Workout): string {
  const names = workout.items.slice(0, 4).map((i) => i.exercise_name).filter(Boolean);
  if (names.length === 0) {
    return `${workout.exercise_count} exercises · ${workout.total_sets} sets`;
  }
  const tail = workout.items.length > 4 ? ` +${workout.items.length - 4} more` : "";
  return `${names.join(", ")}${tail}`;
}
