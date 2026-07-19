export type Food = {

  id: number;

  name: string;

  protein: number;

  carb: number;

  fat: number;

  calories: number;

  serving_size_g: number;

};



export type FoodListRes = {

  total: number;

  data: Food[];

};



export type MacroTotals = {

  calories: number;

  protein_g: number;

  carb_g: number;

  fat_g: number;

};



export type NutritionGoals = {

  daily_calories: number;

  daily_protein_g: number;

  daily_carb_g: number;

  daily_fat_g: number;

};



export type FoodLogEntry = {

  id: number;

  food_id: number;

  food_name: string;

  meal_id: number;

  quantity: number;

  serving_size_g: number;

  protein: number;

  carb: number;

  fat: number;

  calories: number;

  created_at: string;

};



export type FoodLogMeal = {

  id: number;

  name: string;

  sort_order: number;

  entries: FoodLogEntry[];

  totals: MacroTotals;

};



export type NutritionHint = {

  type: "info" | "warning" | "success";

  macro: string;

  message: string;

};



export type DayFoodLog = {

  date: string;

  goals: NutritionGoals;

  totals: MacroTotals;

  remaining: MacroTotals;

  meals: FoodLogMeal[];

  suggestions: NutritionHint[];

};



export type RecentFood = {

  food_id: number;

  food_name: string;

  serving_size_g: number;

  protein: number;

  carb: number;

  fat: number;

  calories: number;

  last_logged_at: string;

};



export type FoodLogStreak = {

  current: number;

  longest: number;

  logged_today: boolean;

  days_this_week: number;

};



export type TodayProgress = {

  calories: number;

  goal_calories: number;

  protein_g: number;

  goal_protein_g: number;

  pct: number;

};



export type MemberStats = {

  goals: NutritionGoals;

  goals_saved: boolean;

  streak: FoodLogStreak;

  today: TodayProgress;

};


