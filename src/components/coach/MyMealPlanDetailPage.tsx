"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import { ApiError } from "@/lib/api";
import { getMyMealPlan } from "@/lib/ai-api";
import type { MealPlan } from "@/lib/catalog-types";

export default function MyMealPlanDetailPage({ planId }: { planId: number }) {
  const [plan, setPlan] = useState<MealPlan | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMyMealPlan(planId)
      .then(setPlan)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Không tìm thấy"));
  }, [planId]);

  if (error && !plan) {
    return (
      <MemberPageShell title="THỰC ĐƠN" subtitle="Lỗi">
        <p className="text-sm text-[#ff8a90]">{error}</p>
        <Link href="/coach/meal-plans" className="mt-4 inline-block text-sm text-[#da1f27]">
          ← Thực đơn của tôi
        </Link>
      </MemberPageShell>
    );
  }

  if (!plan) {
    return (
      <MemberPageShell title="THỰC ĐƠN" subtitle="Đang tải…">
        <p className="text-sm text-zinc-500">Đang tải…</p>
      </MemberPageShell>
    );
  }

  return (
    <MemberPageShell title={plan.title} subtitle={plan.description || "Thực đơn đã lưu"}>
      <Link href="/coach/meal-plans" className="mb-6 inline-block text-xs uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]">
        ← Thực đơn của tôi
      </Link>
      <p className="mb-6 text-sm text-zinc-400 light:text-zinc-600">
        {Math.round(plan.total_calories)} kcal · P {Math.round(plan.total_protein)}g · C{" "}
        {Math.round(plan.total_carb)}g · F {Math.round(plan.total_fat)}g
      </p>
      <div className="space-y-4">
        {plan.meals.map((meal) => (
          <div key={meal.id || meal.name} className="rounded-xl border border-white/8 light:border-black/10 p-4">
            <div className="mb-2 flex justify-between gap-2">
              <h3 className="font-medium text-white light:text-zinc-900">{meal.name}</h3>
              <span className="text-xs text-zinc-500">{Math.round(meal.totals.calories)} kcal</span>
            </div>
            <ul className="space-y-1 text-sm text-zinc-400 light:text-zinc-600">
              {meal.items.map((it) => (
                <li key={it.id || `${it.food_id}-${it.food_name}`} className="flex justify-between gap-2">
                  <span>
                    {it.food_name} <span className="text-zinc-600">×{it.quantity}</span>
                  </span>
                  <span>{Math.round(it.calories)} kcal</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/food-log" className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600">
          Mở nhật ký ăn
        </Link>
        <Link href="/coach" className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white">
          Tạo thực đơn khác
        </Link>
      </div>
    </MemberPageShell>
  );
}
