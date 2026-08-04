export type MyWorkoutItem = {
  id: number;
  exercise_id: number;
  exercise_name: string;
  sort_order: number;
  sets: number;
  reps: string;
};

export type MyWorkout = {
  id: number;
  title: string;
  difficulty: string;
  goal: string;
  image_url?: string;
  user_id?: number;
  owner_user_id?: number | null;
  is_public?: boolean;
  views?: number;
  items: MyWorkoutItem[];
  exercise_count: number;
  total_sets: number;
  created_at: string;
  updated_at: string;
};

export type SetLog = {
  id: number;
  set_number: number;
  weight_kg: number | null;
  reps: number | null;
  completed: boolean;
  completed_at?: string | null;
};

export type SessionItem = {
  id: number;
  exercise_id: number;
  exercise_name: string;
  sort_order: number;
  target_sets: number;
  target_reps: string;
  sets: SetLog[];
  previous?: SetLog[];
};

export type WorkoutSession = {
  id: number;
  workout_id?: number | null;
  enrollment_slot_id?: number | null;
  title: string;
  source: string;
  status: string;
  started_at: string;
  completed_at?: string | null;
  notes: string;
  items: SessionItem[];
};

export type EnrollmentSlot = {
  id: number;
  week_index: number;
  day_index: number;
  workout_id?: number | null;
  workout_title: string;
  session_id?: number | null;
  session_status?: string;
  completed_at?: string | null;
};

export type TrainingEnrollment = {
  id: number;
  routine_id?: number | null;
  title: string;
  start_date: string;
  weeks: number;
  status: string;
  slots: EnrollmentSlot[];
};

export type WeekExerciseStat = {
  exercise_id: number;
  exercise_name: string;
  volume: number;
  best_weight?: number | null;
  best_reps?: number | null;
  delta_volume?: number | null;
};

export type WeekCompare = {
  week_index: number;
  total_volume: number;
  exercises: WeekExerciseStat[];
};

export type EnrollmentCompare = {
  enrollment_id: number;
  weeks: WeekCompare[];
};

export type MyRoutineItem = {
  id: number;
  workout_id: number;
  workout_title: string;
  sort_order: number;
  difficulty?: string;
  goal?: string;
  exercise_count: number;
  total_sets: number;
};

export type MyRoutine = {
  id: number;
  title: string;
  description: string;
  image_url?: string;
  difficulty: string;
  user_id: number;
  is_public: boolean;
  items: MyRoutineItem[];
  workout_count: number;
  exercise_count: number;
  total_sets: number;
};
