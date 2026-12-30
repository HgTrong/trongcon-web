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

/** API muscle slug → shapes to light up on the body map. */
const slugToShapes: Record<string, MuscleWikiMuscleId[]> = {
  chest: ["chest"],
  "upper-chest": ["chest"],
  "upper-pectoralis": ["chest"],
  "mid-and-lower-chest": ["chest"],

  lats: ["lats"],
  traps: ["traps"],
  "upper-traps": ["traps"],
  "lower-traps": ["traps-middle"],
  "traps-mid-back": ["traps-middle"],
  "lower-back": ["lowerback"],
  "lower-back-1": ["lowerback"],

  shoulders: ["front-shoulders", "rear-shoulders"],
  "side-delts": ["front-shoulders", "rear-shoulders"],
  "lateral-deltoid": ["front-shoulders", "rear-shoulders"],
  "front-delts": ["front-shoulders"],
  "anterior-deltoid": ["front-shoulders"],
  "rear-delts": ["rear-shoulders"],
  "posterior-deltoid": ["rear-shoulders"],

  biceps: ["biceps"],
  "long-head-bicep": ["biceps"],
  "short-head-bicep": ["biceps"],
  triceps: ["triceps"],
  "long-head-tricep": ["triceps"],
  "lateral-head-triceps": ["triceps"],
  "medial-head-triceps": ["triceps"],
  forearms: ["forearms"],
  "wrist-flexors": ["forearms"],
  "wrist-extensors": ["forearms"],
  hands: ["hands"],

  abs: ["abdominals"],
  abdominals: ["abdominals"],
  "upper-abdominals": ["abdominals"],
  "lower-abdominals": ["abdominals"],
  obliques: ["obliques"],

  quads: ["quads"],
  "rectus-femoris": ["quads"],
  "outer-quadricep": ["quads"],
  "inner-quadriceps": ["quads"],
  "inner-thigh": ["quads"],
  groin: ["quads"],
  hamstrings: ["hamstrings"],
  "lateral-hamstrings": ["hamstrings"],
  "medial-hamstrings": ["hamstrings"],
  glutes: ["glutes"],
  butt: ["glutes"],
  "gluteus-maximus": ["glutes"],
  "gluteus-medius": ["glutes"],
  calves: ["calves"],
  gastrocnemius: ["calves"],
  soleus: ["calves"],
  tibialis: ["calves"],

  // no matching shape on the map
  neck: [],
  feet: [],
};

/** Unknown slugs (e.g. added later in admin) fall back to their whole region. */
export function shapesForMuscle(muscle: { slug: string; region: string }): MuscleWikiMuscleId[] {
  return (
    slugToShapes[muscle.slug] ??
    Object.keys(muscleWikiSlugMap).filter(
      (id) => id !== "hands" && muscleWikiSlugMap[id].region === muscle.region,
    )
  );
}
