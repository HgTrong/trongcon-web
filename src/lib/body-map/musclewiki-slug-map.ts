import type { BodyRegionId } from "../body-map-config";

/** MuscleWiki SVG group id → TrongCon API muscle slug + region. */
export const muscleWikiSlugMap: Record<
  string,
  { muscleSlug: string; region: BodyRegionId; label: string }
> = {
  traps: { muscleSlug: "traps", region: "back", label: "Cơ thang" },
  "traps-middle": {
    muscleSlug: "traps-mid-back",
    region: "back",
    label: "Cơ thang (giữa lưng)",
  },
  chest: { muscleSlug: "chest", region: "chest", label: "Ngực" },
  "front-shoulders": {
    muscleSlug: "anterior-deltoid",
    region: "shoulders",
    label: "Vai trước",
  },
  "rear-shoulders": {
    muscleSlug: "posterior-deltoid",
    region: "shoulders",
    label: "Vai sau",
  },
  biceps: { muscleSlug: "biceps", region: "arms", label: "Bắp tay trước" },
  triceps: { muscleSlug: "triceps", region: "arms", label: "Bắp tay sau" },
  forearms: { muscleSlug: "forearms", region: "arms", label: "Cẳng tay" },
  hands: { muscleSlug: "hands", region: "arms", label: "Bàn tay" },
  abdominals: { muscleSlug: "abdominals", region: "core", label: "Cơ bụng" },
  obliques: { muscleSlug: "obliques", region: "core", label: "Cơ liên sườn" },
  quads: { muscleSlug: "quads", region: "legs", label: "Cơ đùi trước" },
  hamstrings: { muscleSlug: "hamstrings", region: "legs", label: "Cơ đùi sau" },
  glutes: { muscleSlug: "glutes", region: "legs", label: "Cơ mông" },
  calves: { muscleSlug: "calves", region: "legs", label: "Cơ bắp chân" },
  lats: { muscleSlug: "lats", region: "back", label: "Cơ xô" },
  lowerback: { muscleSlug: "lower-back", region: "back", label: "Lưng dưới" },
};

export type MuscleWikiMuscleId = keyof typeof muscleWikiSlugMap;

export function isMuscleWikiMuscleId(id: string): id is MuscleWikiMuscleId {
  return id in muscleWikiSlugMap;
}
