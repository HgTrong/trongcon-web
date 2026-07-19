import type { BodyRegionId } from "../body-map-config";

/** MuscleWiki SVG group id → TrongCon API muscle slug + region. */
export const muscleWikiSlugMap: Record<
  string,
  { muscleSlug: string; region: BodyRegionId; label: string }
> = {
  traps: { muscleSlug: "traps", region: "back", label: "Traps" },
  "traps-middle": {
    muscleSlug: "traps-mid-back",
    region: "back",
    label: "Traps (mid-back)",
  },
  chest: { muscleSlug: "chest", region: "chest", label: "Chest" },
  "front-shoulders": {
    muscleSlug: "anterior-deltoid",
    region: "shoulders",
    label: "Front shoulders",
  },
  "rear-shoulders": {
    muscleSlug: "posterior-deltoid",
    region: "shoulders",
    label: "Rear shoulders",
  },
  biceps: { muscleSlug: "biceps", region: "arms", label: "Biceps" },
  triceps: { muscleSlug: "triceps", region: "arms", label: "Triceps" },
  forearms: { muscleSlug: "forearms", region: "arms", label: "Forearms" },
  hands: { muscleSlug: "hands", region: "arms", label: "Hands" },
  abdominals: { muscleSlug: "abdominals", region: "core", label: "Abdominals" },
  obliques: { muscleSlug: "obliques", region: "core", label: "Obliques" },
  quads: { muscleSlug: "quads", region: "legs", label: "Quads" },
  hamstrings: { muscleSlug: "hamstrings", region: "legs", label: "Hamstrings" },
  glutes: { muscleSlug: "glutes", region: "legs", label: "Glutes" },
  calves: { muscleSlug: "calves", region: "legs", label: "Calves" },
  lats: { muscleSlug: "lats", region: "back", label: "Lats" },
  lowerback: { muscleSlug: "lower-back", region: "back", label: "Lower back" },
};

export type MuscleWikiMuscleId = keyof typeof muscleWikiSlugMap;

export function isMuscleWikiMuscleId(id: string): id is MuscleWikiMuscleId {
  return id in muscleWikiSlugMap;
}
