import { shapesForMuscle, type MuscleWikiMuscleId } from "@/lib/body-map/musclewiki-slug-map";
import type { Exercise, ExerciseMuscle, Muscle } from "@/lib/catalog-types";

export const difficultyLabels: Record<string, string> = {
  novice: "Cơ bản",
  intermediate: "Trung cấp",
  advanced: "Nâng cao",
};

export const workoutGoalLabels: Record<string, string> = {
  gain_muscle: "Tăng cơ",
  gain_strength: "Tăng sức mạnh",
  lose_weight: "Giảm cân",
};

export const forceLabels: Record<string, string> = {
  pull: "Kéo",
  push: "Đẩy",
  static: "Tĩnh",
};

export const mechanicLabels: Record<string, string> = {
  compound: "Đa khớp",
  isolation: "Cô lập",
};

export const gripLabels: Record<string, string> = {
  overhand: "Cầm sấp",
  underhand: "Cầm ngửa",
  neutral: "Trung tính",
  mixed: "Cầm hỗn hợp",
};

export const muscleRoleLabels: Record<string, string> = {
  primary: "Chính",
  secondary: "Phụ",
  tertiary: "Hỗ trợ",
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

export type MuscleRole = "primary" | "secondary" | "tertiary";
export type MuscleHighlights = Partial<Record<MuscleWikiMuscleId, MuscleRole>>;

const rolePriority: Record<MuscleRole, number> = {
  primary: 3,
  secondary: 2,
  tertiary: 1,
};

/** Body map shape → strongest role any of its muscles has. */
export function buildMuscleHighlights(
  exerciseMuscles: ExerciseMuscle[],
  muscleCatalog: Muscle[],
): MuscleHighlights {
  const byId = new Map(muscleCatalog.map((m) => [m.id, m]));
  const highlights: MuscleHighlights = {};

  for (const em of exerciseMuscles) {
    const muscle = byId.get(em.muscle_id);
    if (!muscle || !(em.role in rolePriority)) continue;
    const role = em.role as MuscleRole;
    for (const shape of shapesForMuscle(muscle)) {
      const prev = highlights[shape];
      if (!prev || rolePriority[role] > rolePriority[prev]) highlights[shape] = role;
    }
  }
  return highlights;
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
