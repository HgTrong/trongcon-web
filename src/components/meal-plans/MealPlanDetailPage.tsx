"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchMealPlan } from "@/lib/catalog-api";
import type { MealPlan, MealPlanMeal } from "@/lib/catalog-types";

function MealSection({ meal }: { meal: MealPlanMeal }) {
  return (
    <section className="overflow-hidden rounded-xl border border-white/8 bg-[#141414]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 px-5 py-4">
        <h2 className="font-semibold text-white">{meal.name}</h2>
        <p className="text-xs text-zinc-500">
          {Math.round(meal.totals.calories)} kcal · P{Math.round(meal.totals.protein_g)} C{Math.round(meal.totals.carb_g)}{" "}
          F{Math.round(meal.totals.fat_g)}
        </p>
      </div>
      {meal.items.length === 0 ? (
        <p className="px-5 py-6 text-sm text-zinc-600">No foods in this meal.</p>
      ) : (
        <ul className="divide-y divide-white/6">
          {meal.items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
              <div>
                <p className="font-medium text-white">{item.food_name}</p>
                <p className="text-xs text-zinc-500">
                  {item.quantity} serving{item.quantity !== 1 ? "s" : ""}
                </p>
              </div>
              <p className="text-zinc-400">
                {Math.round(item.calories)} kcal · P{Math.round(item.protein)} C{Math.round(item.carb)} F
                {Math.round(item.fat)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function MealPlanDetailPage({ id }: { id: number }) {
  const [plan, setPlan] = useState<MealPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchMealPlan(id)
      .then((data) => {
        if (!cancelled) setPlan(data);
      })
      .catch(() => {
        if (!cancelled) setError("Meal plan not found or not public.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14">
        <div className="h-48 animate-pulse rounded-2xl bg-white/5" />
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 text-center">
        <p className="text-zinc-500">{error ?? "Not found"}</p>
        <Link href="/meal-plans" className="mt-4 inline-block text-[#ff8a90] hover:text-white">
          ← Back to meal plans
        </Link>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden">
      <div className="relative mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <Link href="/meal-plans" className="text-sm text-zinc-500 hover:text-[#ff8a90]">
          ← All meal plans
        </Link>

        <div className="mt-4 rounded-2xl border border-[#da1f27]/25 bg-gradient-to-br from-[#da1f27]/10 to-[#141414] p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Daily reference</p>
          <h1 className="mt-2 font-display text-3xl text-white sm:text-4xl">{plan.title}</h1>
          {plan.description ? <p className="mt-3 text-sm leading-relaxed text-zinc-400">{plan.description}</p> : null}
          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-zinc-600">Day total</p>
              <p className="font-display text-3xl text-[#da1f27]">{Math.round(plan.total_calories)}</p>
              <p className="text-xs text-zinc-500">kcal</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-zinc-600">Protein</p>
              <p className="font-display text-2xl text-white">{Math.round(plan.total_protein)}g</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-zinc-600">Carbs</p>
              <p className="font-display text-2xl text-white">{Math.round(plan.total_carb)}g</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-zinc-600">Fat</p>
              <p className="font-display text-2xl text-white">{Math.round(plan.total_fat)}g</p>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          {plan.meals.map((meal) => (
            <MealSection key={meal.id} meal={meal} />
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/food-log"
            className="rounded-lg bg-[#da1f27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d]"
          >
            Log your own day
          </Link>
          <Link
            href="/tools"
            className="rounded-lg border border-white/14 px-5 py-2.5 text-sm text-zinc-300 hover:border-[#da1f27]/35"
          >
            Calculate your targets
          </Link>
        </div>
      </div>
    </div>
  );
}
