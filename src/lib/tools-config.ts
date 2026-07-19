export type ToolTab = "tdee" | "macros" | "orm";

export const toolTabs: {
  id: ToolTab;
  label: string;
  title: string;
  description: string;
}[] = [
  {
    id: "tdee",
    label: "Calories",
    title: "Daily calories (TDEE)",
    description: "Estimate how much you burn and how much to eat for your goal.",
  },
  {
    id: "macros",
    label: "Macros",
    title: "Macro split",
    description: "Turn daily calories into protein, carbs, and fat grams.",
  },
  {
    id: "orm",
    label: "1RM",
    title: "One-rep max",
    description: "Estimate your max lift from a heavy working set.",
  },
];

/** Activity levels — values must match API `activity_level`. */
export const activityLevels = [
  {
    value: "sedentary",
    title: "Sedentary",
    frequency: "Little or no exercise",
    detail: "Desk job, mostly sitting. 0–1 light walks per week.",
  },
  {
    value: "light",
    title: "Lightly active",
    frequency: "1–3 workouts / week",
    detail: "Light gym sessions, yoga, or brisk walks a few times weekly.",
  },
  {
    value: "moderate",
    title: "Moderately active",
    frequency: "3–5 workouts / week",
    detail: "Regular gym training or sports most weekdays.",
  },
  {
    value: "active",
    title: "Very active",
    frequency: "6–7 workouts / week",
    detail: "Hard training almost every day, or active job plus gym.",
  },
  {
    value: "very_active",
    title: "Extra active",
    frequency: "2× daily or physical job",
    detail: "Twice-a-day training, heavy manual labor, or athlete schedule.",
  },
] as const;

export const calorieGoals = [
  {
    value: "weight_loss",
    title: "Lose weight",
    detail: "About 0.5 kg (1 lb) per week — moderate deficit.",
  },
  {
    value: "mild_weight_loss",
    title: "Slow cut",
    detail: "About 0.25 kg per week — easier to sustain.",
  },
  {
    value: "maintain",
    title: "Maintain",
    detail: "Stay at your current weight.",
  },
  {
    value: "mild_weight_gain",
    title: "Lean bulk",
    detail: "Small surplus for gradual muscle gain.",
  },
  {
    value: "weight_gain",
    title: "Gain weight",
    detail: "Larger surplus for faster size gain.",
  },
] as const;

export const macroPresets = [
  {
    value: "balanced",
    title: "Balanced",
    detail: "40% carbs · 30% protein · 30% fat — general training.",
  },
  {
    value: "high_protein",
    title: "High protein",
    detail: "30% carbs · 40% protein · 30% fat — cut or muscle focus.",
  },
  {
    value: "low_carb",
    title: "Low carb",
    detail: "20% carbs · 40% protein · 40% fat — fewer starches.",
  },
  {
    value: "ketogenic",
    title: "Ketogenic",
    detail: "5% carbs · 25% protein · 70% fat — very low carb.",
  },
] as const;
