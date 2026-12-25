export type ExerciseMuscle = {
  muscle_id: number;
  muscle_name: string;
  role: string;
};

export type ExerciseStep = {
  id: number;
  sort_order: number;
  content: string;
};

export type Exercise = {
  id: number;
  name: string;
  slug: string;
  summary: string;
  difficulty: string;
  force: string;
  grips: string;
  mechanic: string;
  demo_video_1: string;
  demo_video_2: string;
  video_url?: string;
  thumbnail: string;
  content?: string;
  views?: number;
  equipment_id?: number;
  equipment_name?: string;
  steps?: ExerciseStep[];
  muscles: ExerciseMuscle[];
};

export type ExerciseListItem = Pick<
  Exercise,
  | "id"
  | "name"
  | "slug"
  | "summary"
  | "difficulty"
  | "demo_video_1"
  | "demo_video_2"
  | "thumbnail"
  | "views"
  | "equipment_id"
  | "equipment_name"
  | "muscles"
  | "steps"
>;

export type ExerciseListRes = {
  total: number;
  data: ExerciseListItem[];
};

export type Muscle = {
  id: number;
  name: string;
  slug: string;
  region: string;
};

export type MuscleListRes = {
  total: number;
  data: Muscle[];
};

export type Equipment = {
  id: number;
  name: string;
  icon: string;
};

export type EquipmentListRes = {
  total: number;
  data: Equipment[];
};

export type Author = {
  trainer_id: number;
  user_id: number;
  display_name: string;
  avatar_url?: string;
  title?: string;
};

export type Routine = {
  id: number;
  title: string;
  description: string;
  image_url?: string;
  difficulty: string;
  workout_count: number;
  exercise_count: number;
  total_sets: number;
  is_public?: boolean;
  views?: number;
  author?: Author;
};

export type RoutineListRes = {
  total: number;
  data: Routine[];
};

export type WorkoutItem = {
  id: number;
  exercise_id: number;
  exercise_name: string;
  sort_order: number;
  sets: number;
  reps: string;
};

export type Workout = {
  id: number;
  title: string;
  difficulty: string;
  goal: string;
  image_url?: string;
  user_id?: number;
  owner_user_id?: number | null;
  items: WorkoutItem[];
  exercise_count: number;
  total_sets: number;
  is_public?: boolean;
  views?: number;
  author?: Author;
};

export type RoutineWorkout = {
  id: number;
  workout_id: number;
  workout_title: string;
  difficulty?: string;
  goal?: string;
  sort_order: number;
  exercise_count: number;
  total_sets: number;
  items: WorkoutItem[];
};

export type RoutineDetail = Routine & {
  view_token?: string;
  description: string;
  user_id: number;
  user_email?: string;
  is_public: boolean;
  items: RoutineWorkout[];
};

export type WorkoutListRes = {
  total: number;
  data: Workout[];
};

export type TdeeResult = {
  bmr: number;
  tdee: number;
  daily_calories: number;
  goal: string;
  activity_level: string;
  activity_factor?: number;
};

export type MacroResult = {
  preset_label: string;
  daily_calories: number;
  daily_carbs_g: number;
  daily_protein_g: number;
  daily_fat_g: number;
  per_meal_carbs_g: number;
  per_meal_protein_g: number;
  per_meal_fat_g: number;
  meals_per_day: number;
  carb_pct: number;
  protein_pct: number;
  fat_pct: number;
};

export type OneRepMaxResult = {
  one_rep_max: number;
  units: string;
  training_percentages: { percent: number; weight: number }[];
};

export type MealPlanMacroTotals = {
  calories: number;
  protein_g: number;
  carb_g: number;
  fat_g: number;
};

export type MealPlanItem = {
  id: number;
  food_id: number;
  food_name: string;
  quantity: number;
  protein: number;
  carb: number;
  fat: number;
  calories: number;
};

export type MealPlanMeal = {
  id: number;
  name: string;
  sort_order: number;
  items: MealPlanItem[];
  totals: MealPlanMacroTotals;
};

export type MealPlan = {
  id: number;
  title: string;
  description: string;
  is_public: boolean;
  author?: Author;
  meals: MealPlanMeal[];
  meal_count: number;
  total_protein: number;
  total_carb: number;
  total_fat: number;
  total_calories: number;
  views?: number;
  created_at: string;
  updated_at: string;
};

export type MealPlanListRes = {
  total: number;
  data: MealPlan[];
};
