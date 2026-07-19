import { apiFetch } from "@/lib/api";
import type { WorkoutListRes } from "@/lib/catalog-types";

export async function fetchSavedWorkoutIds() {
  const res = await apiFetch<{ workout_ids: number[] }>("/user/saved-workouts/ids");
  return res.workout_ids ?? [];
}

export async function fetchSavedWorkouts(params?: { page?: number; limit?: number }) {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("limit", String(params?.limit ?? 20));
  return apiFetch<WorkoutListRes>(`/user/saved-workouts?${qs}`);
}

export async function saveWorkout(workoutId: number) {
  return apiFetch<{ status: string; workout_id: number }>("/user/saved-workouts", {
    method: "POST",
    body: JSON.stringify({ workout_id: workoutId }),
  });
}

export async function unsaveWorkout(workoutId: number) {
  return apiFetch<{ status: string }>(`/user/saved-workouts/${workoutId}`, {
    method: "DELETE",
  });
}
