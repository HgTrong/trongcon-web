import type { BodyRegionId } from "@/lib/body-map-config";

export type BodyMapGender = "male" | "female";
export type BodyMapDifficulty = "" | "novice" | "intermediate" | "advanced";

export type BodyMapFilterState = {
  gender: BodyMapGender;
  difficulty: BodyMapDifficulty;
  equipmentIds: number[];
  /** Resolved from API — Featured means “no equipment filter”. */
  featuredEquipmentId: number | null;
};

export const defaultBodyMapFilters: BodyMapFilterState = {
  gender: "male",
  difficulty: "",
  equipmentIds: [],
  featuredEquipmentId: null,
};

// Labels match the wording used on /exercises (ExercisesPage's difficultyLabels)
// so the same difficulty reads identically across the app.
export const bodyMapDifficultyOptions: { value: BodyMapDifficulty; label: string }[] = [
  { value: "", label: "Mọi cấp độ" },
  { value: "novice", label: "Cơ bản" },
  { value: "intermediate", label: "Trung cấp" },
  { value: "advanced", label: "Nâng cao" },
];

export function isFeaturedEquipment(name: string): boolean {
  return name.trim().toLowerCase() === "featured";
}

export function findFeaturedEquipmentId(
  equipments: { id: number; name: string }[],
): number | null {
  return equipments.find((e) => isFeaturedEquipment(e.name))?.id ?? null;
}

/** IDs sent to the exercise API — Featured is stripped; empty means no filter. */
export function effectiveEquipmentIds(filters: BodyMapFilterState): number[] {
  const { equipmentIds, featuredEquipmentId } = filters;
  if (!featuredEquipmentId) return equipmentIds;
  if (equipmentIds.length === 0) return [];
  if (equipmentIds.length === 1 && equipmentIds[0] === featuredEquipmentId) return [];
  return equipmentIds.filter((id) => id !== featuredEquipmentId);
}

export function isFeaturedOnlySelection(filters: BodyMapFilterState): boolean {
  const { equipmentIds, featuredEquipmentId } = filters;
  if (!featuredEquipmentId) return equipmentIds.length === 0;
  return (
    equipmentIds.length === 0 ||
    (equipmentIds.length === 1 && equipmentIds[0] === featuredEquipmentId)
  );
}

export function buildExerciseListUrl(
  region: BodyRegionId,
  filters: BodyMapFilterState,
): string {
  const qs = new URLSearchParams({ region });
  if (filters.difficulty) qs.set("difficulty", filters.difficulty);
  const ids = effectiveEquipmentIds(filters);
  if (ids.length === 1) qs.set("equipment_id", String(ids[0]));
  else if (ids.length > 1) qs.set("equipment_ids", ids.join(","));
  return `/exercises?${qs}`;
}

export function buildExerciseListUrlFromMuscle(
  muscleId: number,
  region: BodyRegionId,
  filters: BodyMapFilterState,
): string {
  const qs = new URLSearchParams({
    muscle: String(muscleId),
    region,
  });
  if (filters.difficulty) qs.set("difficulty", filters.difficulty);
  const ids = effectiveEquipmentIds(filters);
  if (ids.length === 1) qs.set("equipment_id", String(ids[0]));
  else if (ids.length > 1) qs.set("equipment_ids", ids.join(","));
  return `/exercises?${qs}`;
}

export function sortEquipmentsFeaturedFirst<T extends { id: number; name: string }>(
  items: T[],
): T[] {
  return [...items].sort((a, b) => {
    const af = isFeaturedEquipment(a.name);
    const bf = isFeaturedEquipment(b.name);
    if (af && !bf) return -1;
    if (!af && bf) return 1;
    return a.name.localeCompare(b.name);
  });
}

/** Fallback letter when equipment has no usable icon URL. */
export function equipmentIconHint(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("dumbbell")) return "DB";
  if (n.includes("barbell")) return "BB";
  if (n.includes("machine") || n.includes("smith")) return "M";
  if (n.includes("cable")) return "C";
  if (n.includes("kettle")) return "KB";
  if (n.includes("band")) return "B";
  if (n.includes("body")) return "BW";
  if (n.includes("cardio")) return "CD";
  if (n.includes("yoga") || n.includes("pilates")) return "Y";
  if (n.includes("ball")) return "BL";
  if (n.includes("plate")) return "P";
  return name.charAt(0).toUpperCase();
}

export function equipmentHasIcon(icon?: string): boolean {
  return Boolean(icon && (icon.startsWith("http") || icon.startsWith("/")));
}
