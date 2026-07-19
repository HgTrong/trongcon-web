import type { MealPlan, MealPlanMeal } from "@/lib/catalog-types";

export type GenerateMealPlanReq = {
  calories: number;
  protein_g?: number;
  carb_g?: number;
  fat_g?: number;
  meals_per_day: number;
  goal: "cut" | "maintain" | "bulk";
  diet?: string;
  allergies?: string[];
  dislike_foods?: string[];
  cuisine?: string;
  notes?: string;
  title?: string;
};

export type GenerateMealPlanRes = {
  preview: MealPlan;
  candidates_n: number;
  save_hint: string;
};

export type CreateMyMealPlanReq = {
  title: string;
  description?: string;
  is_public?: boolean;
  meals: {
    name: string;
    items: { food_id: number; quantity: number }[];
  }[];
};

export type GenerateRoutineReq = {
  days_per_week: number;
  goal: "gain_muscle" | "gain_strength" | "lose_weight";
  difficulty: "novice" | "intermediate" | "advanced";
  equipment_prefs?: string[];
  focus_muscles?: string[];
  session_minutes?: number;
  notes?: string;
  title?: string;
};

export type GenerateRoutineRes = {
  routine_id: number;
  title: string;
  description: string;
  difficulty: string;
  workout_ids: number[];
  day_titles: string[];
};

export type ChatCitation = {
  type: string;
  id: number;
  name: string;
};

export type ChatRes = {
  thread_id: number;
  reply: string;
  citations?: ChatCitation[];
};

export type ChatThread = {
  id: number;
  title: string;
  updated_at: string;
};

export type ChatMessage = {
  id: number;
  role: string;
  content: string;
  created_at: string;
};

export function mealsToSavePayload(preview: MealPlan): CreateMyMealPlanReq["meals"] {
  return preview.meals.map((m: MealPlanMeal) => ({
    name: m.name,
    items: m.items.map((it) => ({ food_id: it.food_id, quantity: it.quantity })),
  }));
}
