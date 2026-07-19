"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { fetchMealPlans } from "@/lib/catalog-api";
import type { MealPlan } from "@/lib/catalog-types";
import AuthorBadge from "@/components/common/AuthorBadge";

function PlanCard({ plan }: { plan: MealPlan }) {
  return (
    <Link
      href={`/meal-plans/${plan.id}`}
      className="group block overflow-hidden rounded-2xl border border-white/8 bg-[#141414] transition hover:border-[#da1f27]/35"
    >
      <div className="border-b border-white/8 bg-[#da1f27]/8 px-5 py-4">
        <p className="font-semibold text-white group-hover:text-[#ff8a90]">{plan.title}</p>
        {plan.description ? (
          <p className="mt-1 line-clamp-2 text-sm text-zinc-500">{plan.description}</p>
        ) : null}
        {plan.author ? (
          <div className="mt-3">
            <AuthorBadge author={plan.author} tone="dark" />
          </div>
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-3 p-5 text-sm sm:grid-cols-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-600">Meals</p>
          <p className="font-display text-2xl text-white">{plan.meal_count}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-600">Calories</p>
          <p className="font-display text-2xl text-[#da1f27]">{Math.round(plan.total_calories)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-600">Protein</p>
          <p className="font-medium text-white">{Math.round(plan.total_protein)}g</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-600">Carbs / Fat</p>
          <p className="font-medium text-white">
            {Math.round(plan.total_carb)}g / {Math.round(plan.total_fat)}g
          </p>
        </div>
      </div>
    </Link>
  );
}

export default function MealPlansPage() {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [plans, setPlans] = useState<MealPlan[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchMealPlans({ q: query || undefined, limit: 24 })
      .then((res) => {
        if (!cancelled) {
          setPlans(res.data);
          setTotal(res.total);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPlans([]);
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
      <div className="pointer-events-none absolute -right-24 top-0 h-64 w-64 rounded-full bg-[#da1f27]/12 blur-[100px]" />
      <div className="relative mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#da1f27]">Sample day plans</p>
          <h1 className="mt-2 font-display text-4xl tracking-wide text-white sm:text-5xl">DAILY MEAL PLANS</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Full-day reference menus split by meal — ideal for beginners who want to see how 2000–3000 kcal actually
            looks across the day.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <Link href="/foods" className="text-[#ff8a90] hover:text-white">
              Food macro lookup →
            </Link>
            <Link href="/food-log" className="text-zinc-500 hover:text-zinc-300">
              Log your own day →
            </Link>
            <Link href="/tools" className="text-zinc-500 hover:text-zinc-300">
              Set your TDEE goals →
            </Link>
          </div>
        </div>

        <form onSubmit={handleSearch} className="mb-8 flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search 2500 kcal, high protein…"
            className="flex-1 rounded-xl border border-white/10 bg-[#111] px-4 py-3 text-white placeholder:text-zinc-600 focus:border-[#da1f27]/40 focus:outline-none"
          />
          <button type="submit" className="rounded-xl bg-[#da1f27] px-6 py-3 text-sm font-semibold text-white hover:bg-[#e8353d]">
            Search
          </button>
        </form>

        {loading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 animate-pulse rounded-2xl bg-white/5" />
            ))}
          </div>
        ) : plans.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 px-6 py-16 text-center text-sm text-zinc-500">
            No public meal plans yet. Check back soon or ask your coach to publish one.
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-zinc-500">{total} plan{total === 1 ? "" : "s"} available</p>
            <div className="grid gap-4">
              {plans.map((plan) => (
                <PlanCard key={plan.id} plan={plan} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
