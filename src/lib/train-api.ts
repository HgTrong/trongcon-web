import { apiFetch } from "@/lib/api";
import type {
  EnrollmentCompare,
  MyRoutine,
  MyWorkout,
  TrainingEnrollment,
  WorkoutSession,
  SetLog,
  SessionItem,
} from "@/lib/train-types";

export async function listMyWorkouts(params?: { page?: number; limit?: number; q?: string }) {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("limit", String(params?.limit ?? 50));
  if (params?.q) qs.set("q", params.q);
  return apiFetch<{ total: number; data: MyWorkout[] }>(`/user/my-workouts?${qs}`);
}

export async function getMyWorkout(id: number) {
  const res = await apiFetch<{ workout: MyWorkout }>(`/user/my-workouts/${id}`);
  return res.workout;
}

export async function createMyWorkout(body: {
  title: string;
  difficulty: string;
  goal: string;
  image_url?: string;
  is_public?: boolean;
  items: { exercise_id: number; sets: number; reps: string }[];
}) {
  const res = await apiFetch<{ workout: MyWorkout }>("/user/my-workouts", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return res.workout;
}

export async function updateMyWorkout(
  id: number,
  body: {
    title?: string;
    difficulty?: string;
    goal?: string;
    image_url?: string;
    is_public?: boolean;
    items?: { exercise_id: number; sets: number; reps: string }[];
  },
) {
  const res = await apiFetch<{ workout: MyWorkout }>(`/user/my-workouts/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return res.workout;
}

export async function deleteMyWorkout(id: number) {
  return apiFetch<{ status: string }>(`/user/my-workouts/${id}`, { method: "DELETE" });
}

export async function cloneCatalogWorkout(workoutId: number) {
  const res = await apiFetch<{ workout: MyWorkout }>("/user/my-workouts/from-catalog", {
    method: "POST",
    body: JSON.stringify({ workout_id: workoutId }),
  });
  return res.workout;
}

export async function listMyRoutines(params?: { page?: number; limit?: number }) {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("limit", String(params?.limit ?? 50));
  return apiFetch<{ total: number; data: MyRoutine[] }>(`/user/my-routines?${qs}`);
}

export async function getMyRoutine(id: number) {
  const res = await apiFetch<{ routine: MyRoutine }>(`/user/my-routines/${id}`);
  return res.routine;
}

export async function createMyRoutine(body: {
  title: string;
  description?: string;
  image_url?: string;
  difficulty: string;
  is_public?: boolean;
  items: { workout_id: number }[];
}) {
  const res = await apiFetch<{ routine: MyRoutine }>("/user/my-routines", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return res.routine;
}

export async function updateMyRoutine(
  id: number,
  body: {
    title?: string;
    description?: string;
    image_url?: string;
    difficulty?: string;
    is_public?: boolean;
    items?: { workout_id: number }[];
  },
) {
  const res = await apiFetch<{ routine: MyRoutine }>(`/user/my-routines/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return res.routine;
}

export async function deleteMyRoutine(id: number) {
  return apiFetch<{ status: string }>(`/user/my-routines/${id}`, { method: "DELETE" });
}

export async function createSession(body: {
  workout_id?: number;
  title?: string;
  notes?: string;
  items?: { exercise_id: number; sets: number; reps: string }[];
}) {
  const res = await apiFetch<{ session: WorkoutSession }>("/user/workout-sessions", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return res.session;
}

export async function listSessions(params?: { page?: number; limit?: number; status?: string }) {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("limit", String(params?.limit ?? 20));
  if (params?.status) qs.set("status", params.status);
  return apiFetch<{ total: number; data: WorkoutSession[] }>(`/user/workout-sessions?${qs}`);
}

export async function getSession(id: number) {
  const res = await apiFetch<{ session: WorkoutSession }>(`/user/workout-sessions/${id}`);
  return res.session;
}

export async function updateSet(
  setId: number,
  body: { weight_kg?: number | null; reps?: number | null; completed?: boolean },
) {
  return apiFetch<SetLog>(`/user/workout-sessions/sets/${setId}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function addSessionItem(
  sessionId: number,
  body: { exercise_id: number; sets: number; reps: string },
) {
  return apiFetch<SessionItem>(`/user/workout-sessions/${sessionId}/items`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function completeSession(id: number) {
  const res = await apiFetch<{ session: WorkoutSession }>(`/user/workout-sessions/${id}/complete`, {
    method: "POST",
  });
  return res.session;
}

export async function createEnrollment(body: {
  routine_id?: number;
  workout_id?: number;
  start_date: string;
  weeks: number;
}) {
  const res = await apiFetch<{ enrollment: TrainingEnrollment }>("/user/training-enrollments", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return res.enrollment;
}

export async function listEnrollments(params?: { page?: number; status?: string }) {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("limit", "20");
  if (params?.status) qs.set("status", params.status);
  return apiFetch<{ total: number; data: TrainingEnrollment[] }>(`/user/training-enrollments?${qs}`);
}

export async function getEnrollment(id: number) {
  const res = await apiFetch<{ enrollment: TrainingEnrollment }>(`/user/training-enrollments/${id}`);
  return res.enrollment;
}

export async function getThisWeekEnrollment() {
  const res = await apiFetch<{ enrollment: TrainingEnrollment }>("/user/training-enrollments/this-week");
  return res.enrollment;
}

export async function startSlot(slotId: number) {
  const res = await apiFetch<{ session: WorkoutSession }>(
    `/user/training-enrollments/slots/${slotId}/start`,
    { method: "POST" },
  );
  return res.session;
}

export async function cancelEnrollment(id: number) {
  const res = await apiFetch<{ enrollment: TrainingEnrollment }>(
    `/user/training-enrollments/${id}/cancel`,
    { method: "POST" },
  );
  return res.enrollment;
}

export async function compareEnrollment(id: number) {
  return apiFetch<EnrollmentCompare>(`/user/training-enrollments/${id}/compare`);
}
