import type { Exercise, ExerciseMuscle, Muscle } from "@/lib/catalog-types";

export const difficultyLabels: Record<string, string> = {
  novice: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const workoutGoalLabels: Record<string, string> = {
  gain_muscle: "Gain muscle",
  gain_strength: "Gain strength",
  lose_weight: "Lose weight",
};

export const forceLabels: Record<string, string> = {
  pull: "Pull",
  push: "Push",
  static: "Static",
};

export const mechanicLabels: Record<string, string> = {
  compound: "Compound",
  isolation: "Isolation",
};

export const gripLabels: Record<string, string> = {
  overhand: "Overhand",
  underhand: "Underhand",
  neutral: "Neutral",
  mixed: "Mixed",
};

export const muscleRoleLabels: Record<string, string> = {
  primary: "Primary",
  secondary: "Secondary",
  tertiary: "Tertiary",
};

export function label(map: Record<string, string>, value: string) {
  return map[value] ?? value.replace(/_/g, " ");
}

export function youtubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes("youtube.com")) {
      const id = u.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export type RegionHighlight = {
  region: string;
  role: "primary" | "secondary" | "tertiary" | null;
};

const rolePriority: Record<string, number> = {
  primary: 3,
  secondary: 2,
  tertiary: 1,
};

export function buildRegionHighlights(
  exerciseMuscles: ExerciseMuscle[],
  muscleCatalog: Muscle[],
): RegionHighlight[] {
  const byId = new Map(muscleCatalog.map((m) => [m.id, m.region]));
  const regionBest = new Map<string, number>();

  for (const em of exerciseMuscles) {
    const region = byId.get(em.muscle_id) ?? "other";
    const prio = rolePriority[em.role] ?? 0;
    const prev = regionBest.get(region) ?? 0;
    if (prio > prev) regionBest.set(region, prio);
  }

  const regions = ["chest", "back", "shoulders", "arms", "legs", "core"];
  return regions.map((region) => {
    const prio = regionBest.get(region) ?? 0;
    const role =
      prio === 3 ? "primary" : prio === 2 ? "secondary" : prio === 1 ? "tertiary" : null;
    return { region, role };
  });
}

export function musclesByRole(exerciseMuscles: ExerciseMuscle[]) {
  const groups: Record<string, ExerciseMuscle[]> = {
    primary: [],
    secondary: [],
    tertiary: [],
  };
  for (const m of exerciseMuscles) {
    if (groups[m.role]) groups[m.role].push(m);
  }
  return groups;
}

export function sortedSteps(exercise: Pick<Exercise, "steps">) {
  return [...(exercise.steps ?? [])].sort((a, b) => a.sort_order - b.sort_order);
}
