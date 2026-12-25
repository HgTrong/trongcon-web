import { apiFetch } from "@/lib/api";
import { getVisitorId } from "@/lib/view-tracking";
import { exercisePoster, exercisePreviewSrc } from "@/components/exercises/ExerciseMedia";
import type {
  Exercise,
  ExerciseListItem,
  ExerciseListRes,
  MacroResult,
  MuscleListRes,
  EquipmentListRes,
  OneRepMaxResult,
  RoutineListRes,
  RoutineDetail,
  Workout,
  WorkoutListRes,
  TdeeResult,
  MealPlan,
  MealPlanListRes,
} from "@/lib/catalog-types";

export type ExerciseQuery = {
  page?: number;
  limit?: number;
  q?: string;
  difficulty?: string;
  muscle_id?: number;
  equipment_id?: number;
  order_by?: string;
  order_dir?: string;
};

export function exerciseImage(exercise: Pick<ExerciseListItem, "thumbnail" | "demo_video_1">) {
  return exercisePoster(exercise) || exercisePreviewSrc(exercise);
}

export async function fetchExercises(params: ExerciseQuery = {}) {
  const qs = new URLSearchParams();
  qs.set("page", String(params.page ?? 1));
  qs.set("limit", String(params.limit ?? 12));
  qs.set("status", "active");
  if (params.q) qs.set("q", params.q);
  if (params.difficulty) qs.set("difficulty", params.difficulty);
  if (params.muscle_id) qs.set("muscle_id", String(params.muscle_id));
  if (params.equipment_id) qs.set("equipment_id", String(params.equipment_id));
  if (params.order_by) qs.set("order_by", params.order_by);
  if (params.order_dir) qs.set("order_dir", params.order_dir);
  return apiFetch<ExerciseListRes>(`/exercises?${qs}`);
}

export async function fetchEquipments(params?: { limit?: number }) {
  const qs = new URLSearchParams();
  qs.set("limit", String(params?.limit ?? 100));
  return apiFetch<EquipmentListRes>(`/equipments?${qs}`);
}

export async function fetchExerciseBySlug(slug: string) {
  const res = await apiFetch<{ exercise: Exercise }>(`/exercises/${slug}`);
  return res.exercise;
}

export async function trackExerciseView(slug: string) {
  try {
    await apiFetch<{ status: string; views: number }>(`/exercises/${encodeURIComponent(slug)}/view`, {
      method: "POST",
    });
  } catch {
    // view tracking is best-effort
  }
}

export async function fetchExerciseById(id: number | string) {
  const res = await apiFetch<{ exercise: Exercise }>(`/exercises/id/${id}`);
  return res.exercise;
}

export async function fetchMuscles(params?: { region?: string; limit?: number }) {
  const qs = new URLSearchParams();
  qs.set("limit", String(params?.limit ?? 100));
  if (params?.region) qs.set("region", params.region);
  return apiFetch<MuscleListRes>(`/muscles?${qs}`);
}

export async function fetchRoutines(params?: { limit?: number }) {
  const qs = new URLSearchParams();
  qs.set("limit", String(params?.limit ?? 40));
  return apiFetch<RoutineListRes>(`/routines?${qs}`);
}

/** `track: false` for lookups that are not a real page view. */
export async function fetchRoutineById(id: number | string, { track = true }: { track?: boolean } = {}) {
  const qs = track ? new URLSearchParams({ visitor_id: getVisitorId() }) : "no_track=true";
  const res = await apiFetch<{ routine: RoutineDetail }>(`/routines/${id}?${qs}`);
  return res.routine;
}

export async function fetchWorkoutById(id: number | string) {
  const res = await apiFetch<{ workout: Workout }>(`/workouts/${id}`);
  return res.workout;
}

export async function fetchWorkouts(params?: {
  page?: number;
  limit?: number;
  q?: string;
  difficulty?: string;
  goal?: string;
  order_by?: string;
  order_dir?: string;
}) {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("limit", String(params?.limit ?? 20));
  if (params?.q) qs.set("q", params.q);
  if (params?.difficulty) qs.set("difficulty", params.difficulty);
  if (params?.goal) qs.set("goal", params.goal);
  if (params?.order_by) qs.set("order_by", params.order_by);
  if (params?.order_dir) qs.set("order_dir", params.order_dir);
  return apiFetch<WorkoutListRes>(`/workouts?${qs}`);
}

export async function calculateTdee(body: Record<string, unknown>) {
  return apiFetch<TdeeResult>("/tools/tdee", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function calculateMacros(body: Record<string, unknown>) {
  return apiFetch<MacroResult>("/tools/macros", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function calculateOneRepMax(body: Record<string, unknown>) {
  return apiFetch<OneRepMaxResult>("/tools/one-rep-max", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function fetchMealPlans(params?: { page?: number; limit?: number; q?: string }) {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("limit", String(params?.limit ?? 12));
  if (params?.q) qs.set("q", params.q);
  return apiFetch<MealPlanListRes>(`/meal-plans?${qs}`);
}

export async function fetchMealPlan(id: number) {
  const res = await apiFetch<{ meal_plan: MealPlan }>(`/meal-plans/${id}`);
  return res.meal_plan;
}
