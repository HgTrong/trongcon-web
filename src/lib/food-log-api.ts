import { apiFetch } from "@/lib/api";
import type {
  DayFoodLog,
  FoodListRes,
  FoodLogEntry,
  FoodLogMeal,
  MemberStats,
  MacroTotals,
  NutritionGoals,
  RecentFood,
} from "@/lib/food-log-types";

type MealMeta = { id: number; name: string; sort_order: number };

export async function fetchFoods(params?: { page?: number; limit?: number; q?: string }) {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("limit", String(params?.limit ?? 20));
  if (params?.q) qs.set("q", params.q);
  return apiFetch<FoodListRes>(`/foods?${qs}`);
}

export async function fetchNutritionGoals() {
  return apiFetch<NutritionGoals>("/user/nutrition-goals");
}

export async function updateNutritionGoals(goals: NutritionGoals) {
  return apiFetch<NutritionGoals>("/user/nutrition-goals", {
    method: "PUT",
    body: JSON.stringify(goals),
  });
}

export async function saveGoalsFromCalories(body: { daily_calories: number; preset?: string }) {
  return apiFetch<NutritionGoals>("/user/nutrition-goals/from-calories", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function fetchMemberStats() {
  return apiFetch<MemberStats>("/user/member-stats");
}

export async function fetchDayFoodLog(date: string) {
  const qs = new URLSearchParams({ date });
  const raw = await apiFetch<DayFoodLog & { meals?: unknown }>(`/user/food-log?${qs}`);
  return normalizeDayLog(raw);
}

export async function createFoodLogMeal(body: { date: string; name?: string }) {
  return apiFetch<MealMeta>("/user/food-log/meals", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function updateFoodLogMeal(id: number, body: { name: string }) {
  return apiFetch<MealMeta>(`/user/food-log/meals/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function deleteFoodLogMeal(id: number) {
  return apiFetch<{ status: string }>(`/user/food-log/meals/${id}`, {
    method: "DELETE",
  });
}

export async function fetchRecentFoods() {
  const res = await apiFetch<{ data: RecentFood[] }>("/user/food-log/recent");
  return res.data ?? [];
}

export async function addFoodLogEntry(body: {
  food_id: number;
  meal_id: number;
  quantity: number;
  date: string;
}) {
  return apiFetch<FoodLogEntry>("/user/food-log/entries", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function updateFoodLogEntry(
  id: number,
  body: { meal_id?: number; quantity?: number },
) {
  return apiFetch<FoodLogEntry>(`/user/food-log/entries/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function deleteFoodLogEntry(id: number) {
  return apiFetch<{ status: string }>(`/user/food-log/entries/${id}`, {
    method: "DELETE",
  });
}

export function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function shiftDate(iso: string, days: number) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatDisplayDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

export function macroPct(consumed: number, goal: number) {
  if (goal <= 0) return 0;
  return Math.min(100, Math.round((consumed / goal) * 100));
}

const LEGACY_MEAL_ORDER = ["breakfast", "lunch", "dinner", "snack"] as const;
const LEGACY_MEAL_NAMES: Record<string, string> = {
  breakfast: "Meal 1",
  lunch: "Meal 2",
  dinner: "Meal 3",
  snack: "Meal 4",
};

type LegacyMealSlot = {
  entries?: FoodLogEntry[];
  totals?: MacroTotals;
};

function normalizeMeals(meals: unknown): FoodLogMeal[] {
  if (Array.isArray(meals)) {
    return meals.map((m) => ({
      id: m.id,
      name: m.name,
      sort_order: m.sort_order ?? 0,
      entries: m.entries ?? [],
      totals: m.totals ?? { calories: 0, protein_g: 0, carb_g: 0, fat_g: 0 },
    }));
  }
  if (meals && typeof meals === "object") {
    const obj = meals as Record<string, LegacyMealSlot>;
    return LEGACY_MEAL_ORDER.map((key, idx) => {
      const slot = obj[key];
      const fakeId = idx + 1;
      return {
        id: fakeId,
        name: LEGACY_MEAL_NAMES[key] ?? key,
        sort_order: idx,
        entries: (slot?.entries ?? []).map((e) => ({ ...e, meal_id: e.meal_id ?? fakeId })),
        totals: slot?.totals ?? { calories: 0, protein_g: 0, carb_g: 0, fat_g: 0 },
      };
    });
  }
  return [];
}

export function normalizeDayLog(data: DayFoodLog & { meals?: unknown }): DayFoodLog {
  return {
    ...data,
    meals: normalizeMeals(data.meals),
    suggestions: data.suggestions ?? [],
  };
}
