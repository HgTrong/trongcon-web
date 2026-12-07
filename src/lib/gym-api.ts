import { apiFetch } from "@/lib/api";
import type { MealPlan, Routine, Workout } from "@/lib/catalog-types";

export type GymBranch = {
  id: number;
  name: string;
  slug: string;
  address: string;
  district?: string;
  city: string;
  phone: string;
  email: string;
  hours: string;
  description: string;
  image_url: string;
  gallery?: string[];
  latitude?: number | null;
  longitude?: number | null;
  is_active: boolean;
  sort_order: number;
};

export type Trainer = {
  id: number;
  user_id: number;
  email?: string;
  avatar_url?: string;
  branch_id?: number;
  branch_name?: string;
  branch_slug?: string;
  display_name: string;
  title: string;
  bio: string;
  specialties: string;
  certifications: string;
  years_experience: number;
  is_public: boolean;
  views?: number;
  result_images?: string[];
};

export async function fetchBranches(params?: { page?: number; limit?: number; city?: string }) {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("limit", String(params?.limit ?? 20));
  if (params?.city) qs.set("city", params.city);
  return apiFetch<{ total: number; data: GymBranch[] }>(`/branches?${qs}`);
}

export async function fetchBranch(id: number) {
  const res = await apiFetch<{ branch: GymBranch }>(`/branches/${id}`);
  return res.branch;
}

export async function fetchTrainers(params?: { page?: number; limit?: number; branch_id?: number; q?: string }) {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("limit", String(params?.limit ?? 20));
  if (params?.branch_id) qs.set("branch_id", String(params.branch_id));
  if (params?.q) qs.set("q", params.q);
  return apiFetch<{ total: number; data: Trainer[] }>(`/trainers?${qs}`);
}

export async function fetchTrainer(id: number) {
  const res = await apiFetch<{ trainer: Trainer }>(`/trainers/${id}`);
  return res.trainer;
}

export async function fetchTrainerWorkouts(id: number) {
  return apiFetch<{ total: number; data: Workout[] }>(`/trainers/${id}/workouts`);
}

export async function fetchTrainerRoutines(id: number) {
  return apiFetch<{ total: number; data: Routine[] }>(`/trainers/${id}/routines`);
}

export async function fetchTrainerMealPlans(id: number) {
  return apiFetch<{ total: number; data: MealPlan[] }>(`/trainers/${id}/meal-plans`);
}

export type UpdateMyTrainerProfilePayload = {
  branch_id?: number | null;
  clear_branch?: boolean;
  display_name?: string;
  title?: string;
  bio?: string;
  specialties?: string;
  certifications?: string;
  years_experience?: number;
  is_public?: boolean;
  result_images?: string[];
};

export async function fetchMyTrainerProfile() {
  const res = await apiFetch<{ trainer: Trainer }>("/user/trainer-profile/me");
  return res.trainer;
}

export async function updateMyTrainerProfile(payload: UpdateMyTrainerProfilePayload) {
  const res = await apiFetch<{ trainer: Trainer }>("/user/trainer-profile/me", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return res.trainer;
}
