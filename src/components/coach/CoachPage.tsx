"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import { ApiError } from "@/lib/api";
import { createMyMealPlan, generateMealPlan, generateRoutine } from "@/lib/ai-api";
import type { GenerateRoutineRes } from "@/lib/ai-types";
import { mealsToSavePayload } from "@/lib/ai-types";
import type { MealPlan } from "@/lib/catalog-types";

type Tab = "meal" | "routine";

function splitCSV(s: string): string[] {
  return s
    .split(/[,;\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
}

const GEN_STAGES = [
  "Scanning TrongCon food catalog…",
  "Matching macros to your brief…",
  "Balancing calories ±8%…",
  "Assembling meals…",
];

const ROUTINE_STAGES = [
  "Pulling exercise library…",
  "Fitting split to your week…",
  "Mapping muscle focus…",
  "Saving personal workouts…",
];

function AIThinking({ stages, active }: { stages: string[]; active: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!active) {
      setI(0);
      return;
    }
    const t = setInterval(() => setI((x) => (x + 1) % stages.length), 1400);
    return () => clearInterval(t);
  }, [active, stages.length]);
  if (!active) return null;
  return (
    <div className="coach-ai-panel flex flex-col items-center gap-4 rounded-xl border border-[#da1f27]/25 bg-gradient-to-b from-[#da1f27]/10 to-transparent px-6 py-12 text-center">
      <div className="coach-ai-orb" aria-hidden />
      <p className="font-display text-2xl tracking-wide text-white">AI COACH WORKING</p>
      <p className="coach-ai-stage text-sm text-zinc-400">{stages[i]}</p>
      <div className="flex gap-1.5">
        {[0, 1, 2].map((d) => (
          <span key={d} className="coach-ai-dot" style={{ animationDelay: `${d * 0.15}s` }} />
        ))}
      </div>
    </div>
  );
}

export default function CoachPage() {
  const [tab, setTab] = useState<Tab>("meal");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [calories, setCalories] = useState(2200);
  const [proteinG, setProteinG] = useState(160);
  const [mealsPerDay, setMealsPerDay] = useState(4);
  const [mealGoal, setMealGoal] = useState<"cut" | "maintain" | "bulk">("maintain");
  const [diet, setDiet] = useState("none");
  const [allergies, setAllergies] = useState("");
  const [dislikes, setDislikes] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [mealNotes, setMealNotes] = useState("");
  const [mealTitle, setMealTitle] = useState("");
  const [preview, setPreview] = useState<MealPlan | null>(null);
  const [savedId, setSavedId] = useState<number | null>(null);

  const [days, setDays] = useState(4);
  const [routineGoal, setRoutineGoal] = useState<"gain_muscle" | "gain_strength" | "lose_weight">(
    "gain_muscle",
  );
  const [difficulty, setDifficulty] = useState<"novice" | "intermediate" | "advanced">(
    "intermediate",
  );
  const [equipment, setEquipment] = useState("dumbbell, barbell, cable");
  const [muscles, setMuscles] = useState("chest, back, legs");
  const [minutes, setMinutes] = useState(60);
  const [routineNotes, setRoutineNotes] = useState("");
  const [routineTitle, setRoutineTitle] = useState("");
  const [routineOut, setRoutineOut] = useState<GenerateRoutineRes | null>(null);

  async function onGenerateMeal() {
    setBusy(true);
    setError(null);
    setSavedId(null);
    setPreview(null);
    try {
      const res = await generateMealPlan({
        calories,
        protein_g: proteinG || undefined,
        meals_per_day: mealsPerDay,
        goal: mealGoal,
        diet,
        allergies: splitCSV(allergies),
        dislike_foods: splitCSV(dislikes),
        cuisine: cuisine.trim() || undefined,
        notes: mealNotes.trim() || undefined,
        title: mealTitle.trim() || undefined,
      });
      setPreview(res.preview);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not generate meal plan");
    } finally {
      setBusy(false);
    }
  }

  async function onSaveMeal() {
    if (!preview) return;
    setBusy(true);
    setError(null);
    try {
      const saved = await createMyMealPlan({
        title: preview.title,
        description: preview.description,
        meals: mealsToSavePayload(preview),
      });
      setSavedId(saved.id);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save meal plan");
    } finally {
      setBusy(false);
    }
  }

  async function onGenerateRoutine() {
    setBusy(true);
    setError(null);
    setRoutineOut(null);
    try {
      const res = await generateRoutine({
        days_per_week: days,
        goal: routineGoal,
        difficulty,
        equipment_prefs: splitCSV(equipment),
        focus_muscles: splitCSV(muscles),
        session_minutes: minutes,
        notes: routineNotes.trim() || undefined,
        title: routineTitle.trim() || undefined,
      });
      setRoutineOut(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not generate routine");
    } finally {
      setBusy(false);
    }
  }

  const kcalDelta =
    preview && calories > 0
      ? Math.round(((preview.total_calories - calories) / calories) * 100)
      : null;

  return (
    <MemberPageShell
      title="AI COACH"
      subtitle="Catalog-grounded meal plans & training splits — generated from live TrongCon foods & exercises."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "meal" as const, label: "Meal plan" },
              { id: "routine" as const, label: "Routine" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setError(null);
              }}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                tab === t.id
                  ? "bg-[#da1f27] text-white shadow-[0_0_24px_rgba(218,31,39,0.35)]"
                  : "border border-white/10 text-zinc-400 hover:border-white/25 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-zinc-500 sm:inline-flex">
            <span className="coach-live-dot" /> Powered by catalog AI
          </span>
          <Link
            href="/coach/meal-plans"
            className="text-xs uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]"
          >
            My meal plans →
          </Link>
        </div>
      </div>

      {error ? (
        <p className="mb-4 animate-[coachFadeIn_0.35s_ease] rounded-md border border-[#da1f27]/30 bg-[#da1f27]/10 px-3 py-2 text-sm text-[#ff8a90]">
          {error}
        </p>
      ) : null}

      {tab === "meal" ? (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="coach-card space-y-4 rounded-xl border border-white/8 bg-white/[0.02] p-5">
            <div className="flex items-center gap-2">
              <span className="coach-badge">AI</span>
              <h2 className="font-display text-xl text-white">Requirements</h2>
            </div>
            <label className="block text-xs uppercase tracking-wide text-zinc-500">
              Title (optional)
              <input
                value={mealTitle}
                onChange={(e) => setMealTitle(e.target.value)}
                className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs uppercase tracking-wide text-zinc-500">
                Calories
                <input
                  type="number"
                  value={calories}
                  onChange={(e) => setCalories(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                />
              </label>
              <label className="block text-xs uppercase tracking-wide text-zinc-500">
                Protein (g)
                <input
                  type="number"
                  value={proteinG}
                  onChange={(e) => setProteinG(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                />
              </label>
              <label className="block text-xs uppercase tracking-wide text-zinc-500">
                Meals / day
                <input
                  type="number"
                  min={2}
                  max={6}
                  value={mealsPerDay}
                  onChange={(e) => setMealsPerDay(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                />
              </label>
              <label className="block text-xs uppercase tracking-wide text-zinc-500">
                Goal
                <select
                  value={mealGoal}
                  onChange={(e) => setMealGoal(e.target.value as typeof mealGoal)}
                  className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                >
                  <option value="cut">Cut</option>
                  <option value="maintain">Maintain</option>
                  <option value="bulk">Bulk</option>
                </select>
              </label>
              <label className="col-span-2 block text-xs uppercase tracking-wide text-zinc-500">
                Diet
                <select
                  value={diet}
                  onChange={(e) => setDiet(e.target.value)}
                  className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                >
                  <option value="none">No restriction</option>
                  <option value="high_protein">High protein</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="vegan">Vegan</option>
                </select>
              </label>
            </div>
            <label className="block text-xs uppercase tracking-wide text-zinc-500">
              Allergies (comma-separated)
              <input
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="peanut, shrimp…"
                className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
              />
            </label>
            <label className="block text-xs uppercase tracking-wide text-zinc-500">
              Dislikes
              <input
                value={dislikes}
                onChange={(e) => setDislikes(e.target.value)}
                className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
              />
            </label>
            <label className="block text-xs uppercase tracking-wide text-zinc-500">
              Cuisine lean
              <input
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                placeholder="Vietnamese, Mediterranean…"
                className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
              />
            </label>
            <label className="block text-xs uppercase tracking-wide text-zinc-500">
              Notes
              <textarea
                value={mealNotes}
                onChange={(e) => setMealNotes(e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
              />
            </label>
            <button
              type="button"
              disabled={busy}
              onClick={() => void onGenerateMeal()}
              className="coach-cta w-full rounded-md bg-[#da1f27] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
            >
              {busy && tab === "meal" ? "Generating…" : "Generate meal plan"}
            </button>
          </div>

          <div className="space-y-4">
            {busy && !preview ? <AIThinking stages={GEN_STAGES} active /> : null}
            {!busy && !preview ? (
              <div className="coach-empty flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 px-5 py-16 text-center">
                <div className="coach-ai-orb coach-ai-orb--idle mb-4" aria-hidden />
                <p className="text-sm text-zinc-500">
                  Preview appears here — foods mapped from live catalog IDs, calories auto-scaled to your target.
                </p>
              </div>
            ) : null}
            {preview ? (
              <div className="coach-reveal space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#da1f27]">
                      Generated plan
                    </p>
                    <h2 className="font-display text-2xl text-white">{preview.title}</h2>
                    <p className="mt-1 text-sm text-zinc-400">
                      {Math.round(preview.total_calories)} kcal · P {Math.round(preview.total_protein)}g · C{" "}
                      {Math.round(preview.total_carb)}g · F {Math.round(preview.total_fat)}g
                      {kcalDelta != null ? (
                        <span
                          className={`ml-2 text-xs ${
                            Math.abs(kcalDelta) <= 10 ? "text-emerald-400" : "text-amber-300"
                          }`}
                        >
                          ({kcalDelta >= 0 ? "+" : ""}
                          {kcalDelta}% vs {calories})
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy || Boolean(savedId)}
                      onClick={() => void onSaveMeal()}
                      className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {savedId ? "Saved" : "Save meal plan"}
                    </button>
                    {savedId ? (
                      <Link
                        href={`/coach/meal-plans/${savedId}`}
                        className="rounded-md border border-white/15 px-4 py-2 text-sm text-zinc-300 hover:text-white"
                      >
                        Open
                      </Link>
                    ) : null}
                  </div>
                </div>
                {preview.meals.map((meal, idx) => (
                  <div
                    key={meal.name + meal.sort_order}
                    className="coach-meal-card rounded-xl border border-white/8 p-4"
                    style={{ animationDelay: `${idx * 0.08}s` }}
                  >
                    <div className="mb-2 flex items-baseline justify-between gap-2">
                      <h3 className="font-medium text-white">{meal.name}</h3>
                      <span className="text-xs text-zinc-500">{Math.round(meal.totals.calories)} kcal</span>
                    </div>
                    <ul className="space-y-1.5 text-sm text-zinc-400">
                      {meal.items.map((it) => (
                        <li key={`${it.food_id}-${it.food_name}`} className="flex justify-between gap-2">
                          <span>
                            {it.food_name}{" "}
                            <span className="text-zinc-600">×{it.quantity}</span>
                          </span>
                          <span className="shrink-0 text-zinc-500">{Math.round(it.calories)} kcal</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {tab === "routine" ? (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="coach-card space-y-4 rounded-xl border border-white/8 bg-white/[0.02] p-5">
            <div className="flex items-center gap-2">
              <span className="coach-badge">AI</span>
              <h2 className="font-display text-xl text-white">Program brief</h2>
            </div>
            <label className="block text-xs uppercase tracking-wide text-zinc-500">
              Title (optional)
              <input
                value={routineTitle}
                onChange={(e) => setRoutineTitle(e.target.value)}
                className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs uppercase tracking-wide text-zinc-500">
                Days / week
                <input
                  type="number"
                  min={3}
                  max={6}
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                />
              </label>
              <label className="block text-xs uppercase tracking-wide text-zinc-500">
                Session (min)
                <input
                  type="number"
                  value={minutes}
                  onChange={(e) => setMinutes(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                />
              </label>
              <label className="block text-xs uppercase tracking-wide text-zinc-500">
                Goal
                <select
                  value={routineGoal}
                  onChange={(e) => setRoutineGoal(e.target.value as typeof routineGoal)}
                  className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                >
                  <option value="gain_muscle">Gain muscle</option>
                  <option value="gain_strength">Gain strength</option>
                  <option value="lose_weight">Lose weight</option>
                </select>
              </label>
              <label className="block text-xs uppercase tracking-wide text-zinc-500">
                Difficulty
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
                  className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                >
                  <option value="novice">Novice</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </label>
            </div>
            <label className="block text-xs uppercase tracking-wide text-zinc-500">
              Equipment prefs
              <input
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
              />
            </label>
            <label className="block text-xs uppercase tracking-wide text-zinc-500">
              Focus muscles
              <input
                value={muscles}
                onChange={(e) => setMuscles(e.target.value)}
                className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
              />
            </label>
            <label className="block text-xs uppercase tracking-wide text-zinc-500">
              Notes
              <textarea
                value={routineNotes}
                onChange={(e) => setRoutineNotes(e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
              />
            </label>
            <button
              type="button"
              disabled={busy}
              onClick={() => void onGenerateRoutine()}
              className="coach-cta w-full rounded-md bg-[#da1f27] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
            >
              {busy && tab === "routine" ? "Building…" : "Generate & save routine"}
            </button>
          </div>

          <div>
            {busy && !routineOut ? <AIThinking stages={ROUTINE_STAGES} active /> : null}
            {!busy && !routineOut ? (
              <div className="coach-empty flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 px-5 py-16 text-center">
                <div className="coach-ai-orb coach-ai-orb--idle mb-4" aria-hidden />
                <p className="text-sm text-zinc-500">Split + workouts appear here with catalog exercise IDs.</p>
              </div>
            ) : null}
            {routineOut ? (
              <div className="coach-reveal space-y-4 rounded-xl border border-white/8 p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#da1f27]">
                  Program saved
                </p>
                <h2 className="font-display text-2xl text-white">{routineOut.title}</h2>
                <p className="text-sm text-zinc-400">{routineOut.description}</p>
                <ul className="space-y-2">
                  {routineOut.day_titles.map((t, i) => (
                    <li
                      key={routineOut.workout_ids[i]}
                      className="coach-meal-card flex justify-between gap-2 text-sm"
                      style={{ animationDelay: `${i * 0.08}s` }}
                    >
                      <span className="text-zinc-300">{t}</span>
                      <Link
                        href={`/train/workouts/${routineOut.workout_ids[i]}`}
                        className="text-[#da1f27] hover:underline"
                      >
                        Edit
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/train/routines/${routineOut.routine_id}`}
                  className="inline-flex rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white"
                >
                  Open program
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </MemberPageShell>
  );
}
