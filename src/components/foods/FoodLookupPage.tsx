"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { fetchFoods } from "@/lib/food-log-api";
import type { Food } from "@/lib/food-log-types";

function MacroBar({ label, grams, calories, color }: { label: string; grams: number; calories: number; color: string }) {
  const total = Math.max(calories, 1);
  const kcalFromMacro = label === "Fat" ? grams * 9 : grams * 4;
  const pct = Math.min(100, Math.round((kcalFromMacro / total) * 100));
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="text-zinc-500">{label}</span>
        <span className="text-zinc-300">
          {Math.round(grams)}g · {pct}%
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/8">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

function FoodMacroCard({ food, servings }: { food: Food; servings: number }) {
  const scaled = useMemo(
    () => ({
      calories: food.calories * servings,
      protein: food.protein * servings,
      carb: food.carb * servings,
      fat: food.fat * servings,
      servingSizeG: food.serving_size_g * servings,
    }),
    [food, servings],
  );

  const per100g =
    food.serving_size_g > 0
      ? {
          calories: (food.calories / food.serving_size_g) * 100,
          protein: (food.protein / food.serving_size_g) * 100,
          carb: (food.carb / food.serving_size_g) * 100,
          fat: (food.fat / food.serving_size_g) * 100,
        }
      : null;

  return (
    <article className="overflow-hidden rounded-2xl border border-white/8 bg-[#141414] transition hover:border-[#da1f27]/25">
      <div className="border-b border-white/8 px-5 py-4">
        <h2 className="font-semibold text-white">{food.name}</h2>
        <p className="mt-1 text-xs text-zinc-500">
          {servings === 1 ? "1 serving" : `${servings} servings`} · {Math.round(scaled.servingSizeG)}g
        </p>
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-[auto_1fr]">
        <div className="text-center sm:pr-2">
          <p className="text-xs uppercase tracking-wide text-zinc-500">Calories</p>
          <p className="font-display text-4xl text-[#da1f27]">{Math.round(scaled.calories)}</p>
          <p className="text-xs text-zinc-600">kcal</p>
        </div>
        <div className="space-y-3">
          <MacroBar label="Protein" grams={scaled.protein} calories={scaled.calories} color="#38bdf8" />
          <MacroBar label="Carbs" grams={scaled.carb} calories={scaled.calories} color="#f59e0b" />
          <MacroBar label="Fat" grams={scaled.fat} calories={scaled.calories} color="#a78bfa" />
        </div>
      </div>
      <div className="border-t border-white/6 bg-[#111] px-5 py-3 text-xs text-zinc-500">
        <span className="text-zinc-400">P{Math.round(scaled.protein)}</span> · C{Math.round(scaled.carb)} · F
        {Math.round(scaled.fat)}
        {per100g ? (
          <span className="ml-2 text-zinc-600">
            | per 100g: {Math.round(per100g.calories)} kcal · P{Math.round(per100g.protein)} C
            {Math.round(per100g.carb)} F{Math.round(per100g.fat)}
          </span>
        ) : null}
      </div>
    </article>
  );
}

export default function FoodLookupPage() {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [servings, setServings] = useState("1");
  const [foods, setFoods] = useState<Food[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const servingN = Math.max(0.25, Number(servings) || 1);

  useEffect(() => {
    if (!query) {
      setFoods([]);
      setTotal(0);
      setSearched(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchFoods({ q: query, limit: 24 })
      .then((res) => {
        if (!cancelled) {
          setFoods(res.data);
          setTotal(res.total);
          setSearched(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFoods([]);
          setTotal(0);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [query]);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    setQuery(q.trim());
  }

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -left-24 top-0 h-64 w-64 rounded-full bg-[#da1f27]/15 blur-[100px]" />
      <div className="relative mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#da1f27]">Nutrition lookup</p>
          <h1 className="mt-2 font-display text-4xl tracking-wide text-white sm:text-5xl">FOOD MACROS</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Search any food in the database and see calories, protein, carbs, and fat — no diary required.
            Perfect for quick checks at the store or kitchen.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <Link href="/meal-plans" className="text-[#ff8a90] hover:text-white">
              Sample day plans →
            </Link>
            <Link href="/food-log" className="text-zinc-500 hover:text-zinc-300">
              Food diary →
            </Link>
            <Link href="/tools" className="text-zinc-500 hover:text-zinc-300">
              TDEE & macro calculator →
            </Link>
          </div>
        </div>

        <form onSubmit={handleSearch} className="mb-6 flex flex-col gap-3 sm:flex-row">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search chicken, rice, whey, egg…"
            className="flex-1 rounded-xl border border-white/10 bg-[#111] px-4 py-3 text-white placeholder:text-zinc-600 focus:border-[#da1f27]/40 focus:outline-none"
          />
          <div className="flex gap-2">
            <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#111] px-3 py-2 text-sm text-zinc-400">
              Servings
              <input
                type="number"
                min="0.25"
                step="0.25"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                className="w-16 rounded border border-white/10 bg-[#0d0d0d] px-2 py-1 text-white"
              />
            </label>
            <button
              type="submit"
              className="rounded-xl bg-[#da1f27] px-6 py-3 text-sm font-semibold text-white hover:bg-[#e8353d]"
            >
              Search
            </button>
          </div>
        </form>

        {!searched && !loading ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-[#111]/50 px-6 py-16 text-center">
            <p className="text-zinc-500">Type a food name and hit Search to see macros.</p>
          </div>
        ) : null}

        {loading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 animate-pulse rounded-2xl bg-white/5" />
            ))}
          </div>
        ) : null}

        {searched && !loading ? (
          <>
            <p className="mb-4 text-sm text-zinc-500">
              {total} result{total === 1 ? "" : "s"} for &ldquo;{query}&rdquo;
            </p>
            {foods.length === 0 ? (
              <p className="rounded-xl border border-white/8 bg-[#141414] px-5 py-8 text-center text-sm text-zinc-500">
                No foods found. Try a shorter or different keyword.
              </p>
            ) : (
              <div className="grid gap-4">
                {foods.map((food) => (
                  <FoodMacroCard key={food.id} food={food} servings={servingN} />
                ))}
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
