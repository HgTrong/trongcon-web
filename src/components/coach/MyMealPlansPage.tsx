"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import { ApiError } from "@/lib/api";
import { deleteMyMealPlan, listMyMealPlans } from "@/lib/ai-api";
import type { MealPlan } from "@/lib/catalog-types";

export default function MyMealPlansPage() {
  const [plans, setPlans] = useState<MealPlan[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await listMyMealPlans({ limit: 50 });
      setPlans(res.data);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load meal plans");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function onDelete(id: number) {
    if (!confirm("Delete this meal plan?")) return;
    setBusy(true);
    try {
      await deleteMyMealPlan(id);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <MemberPageShell title="MY MEAL PLANS" subtitle="Saved AI / personal day menus from the MealPlan table.">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/coach" className="text-xs uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]">
          ← AI Coach
        </Link>
        <Link
          href="/coach"
          className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white"
        >
          Generate new
        </Link>
      </div>
      {error ? <p className="mb-4 text-sm text-[#ff8a90]">{error}</p> : null}
      {plans.length === 0 ? (
        <p className="text-sm text-zinc-500">No saved plans yet. Generate one in Coach and tap Save.</p>
      ) : (
        <ul className="divide-y divide-white/8 rounded-xl border border-white/8">
          {plans.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
              <div>
                <Link href={`/coach/meal-plans/${p.id}`} className="font-display text-lg text-white hover:text-[#ff8a90]">
                  {p.title}
                </Link>
                <p className="text-xs text-zinc-500">
                  {Math.round(p.total_calories)} kcal · {p.meal_count} meals
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/coach/meal-plans/${p.id}`}
                  className="rounded-md border border-white/12 px-3 py-1.5 text-xs text-zinc-300"
                >
                  Open
                </Link>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onDelete(p.id)}
                  className="rounded-md border border-white/12 px-3 py-1.5 text-xs text-[#ff8a90] disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </MemberPageShell>
  );
}
