import { apiFetch } from "@/lib/api";
import type { MealPlan, MealPlanListRes } from "@/lib/catalog-types";
import type {
  ChatMessage,
  ChatRes,
  ChatThread,
  CreateMyMealPlanReq,
  GenerateMealPlanReq,
  GenerateMealPlanRes,
  GenerateRoutineReq,
  GenerateRoutineRes,
} from "@/lib/ai-types";

export async function generateMealPlan(body: GenerateMealPlanReq) {
  return apiFetch<GenerateMealPlanRes>("/user/ai/meal-plan/generate", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function generateRoutine(body: GenerateRoutineReq) {
  return apiFetch<GenerateRoutineRes>("/user/ai/routine/generate", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function aiChat(body: { message: string; thread_id?: number }) {
  return apiFetch<ChatRes>("/user/ai/chat", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function listChatThreads() {
  const res = await apiFetch<{ data: ChatThread[] }>("/user/ai/chat/threads");
  return res.data;
}

export async function listChatMessages(threadId: number) {
  return apiFetch<{ thread_id: number; messages: ChatMessage[] }>(
    `/user/ai/chat/threads/${threadId}/messages`,
  );
}

export async function listMyMealPlans(params?: { page?: number; limit?: number; q?: string }) {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("limit", String(params?.limit ?? 20));
  if (params?.q) qs.set("q", params.q);
  return apiFetch<MealPlanListRes>(`/user/my-meal-plans?${qs}`);
}

export async function getMyMealPlan(id: number) {
  const res = await apiFetch<{ meal_plan: MealPlan }>(`/user/my-meal-plans/${id}`);
  return res.meal_plan;
}

export async function createMyMealPlan(body: CreateMyMealPlanReq) {
  const res = await apiFetch<{ meal_plan: MealPlan }>("/user/my-meal-plans", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return res.meal_plan;
}

export async function updateMyMealPlan(
  id: number,
  body: { title?: string; description?: string; is_public?: boolean },
) {
  const res = await apiFetch<{ meal_plan: MealPlan }>(`/user/my-meal-plans/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return res.meal_plan;
}

export async function deleteMyMealPlan(id: number) {
  return apiFetch<{ status: string }>(`/user/my-meal-plans/${id}`, { method: "DELETE" });
}
