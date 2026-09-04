"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AuthorBadge from "@/components/common/AuthorBadge";
import ContentVisibilityBadge from "@/components/common/ContentVisibilityBadge";
import LikeContentButton from "@/components/common/LikeContentButton";
import { fetchMealPlan } from "@/lib/catalog-api";
import type { MealPlan, MealPlanMeal } from "@/lib/catalog-types";
import { foodImageForName, mealPlanHeroImage, mealSlotLabel } from "@/lib/food-images";
import { savePTAttribution } from "@/lib/pt-attribution";

function MacroBar({
  label,
  value,
  unit,
  max,
  color,
}: {
  label: string;
  value: number;
  unit: string;
  max: number;
  color: string;
}) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">{label}</span>
        <span className="font-display text-xl tabular-nums text-white light:text-zinc-900">
          {Math.round(value)}
          <span className="ml-1 text-xs font-sans font-normal text-zinc-500">{unit}</span>
        </span>
      </div>
      <div className="mt-2 h-[3px] overflow-hidden bg-white/10 light:bg-black/10">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function MealSection({ meal, index }: { meal: MealPlanMeal; index: number }) {
  const slot = mealSlotLabel(meal.name);
  const cover = meal.items[0] ? foodImageForName(meal.items[0].food_name) : mealPlanHeroImage();

  return (
    <section
      className="motion-fade-up overflow-hidden border-b border-white/10 light:border-black/10 pb-12 last:border-b-0"
      style={{ animationDelay: `${Math.min(index, 5) * 0.08}s` }}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#111] light:bg-white lg:sticky lg:top-24">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cover}
            alt=""
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5">
            <p className={`text-[11px] font-bold uppercase tracking-[0.22em] ${slot.tone}`}>{slot.short}</p>
            <h2 className="mt-1 font-display text-3xl tracking-wide text-white sm:text-4xl">{meal.name}</h2>
            <p className="mt-2 text-sm text-zinc-300">
              {Math.round(meal.totals.calories)} kcal · Đạm {Math.round(meal.totals.protein_g)}g · Carb{" "}
              {Math.round(meal.totals.carb_g)}g · Béo {Math.round(meal.totals.fat_g)}g
            </p>
          </div>
        </div>

        <div>
          {meal.items.length === 0 ? (
            <p className="text-sm text-zinc-600 light:text-zinc-500">Chưa có món trong bữa này.</p>
          ) : (
            <ul className="space-y-0">
              {meal.items.map((item) => {
                const img = foodImageForName(item.food_name);
                return (
                  <li
                    key={item.id}
                    className="group grid grid-cols-[4.5rem_1fr] gap-4 border-t border-white/8 light:border-black/10 py-4 first:border-t-0 sm:grid-cols-[5.5rem_1fr_auto] sm:items-center"
                  >
                    <div className="relative aspect-square overflow-hidden bg-[#141414] light:bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img}
                        alt=""
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold text-white light:text-zinc-900 sm:text-lg">{item.food_name}</p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {item.quantity} khẩu phần · {Math.round(item.calories)} kcal
                      </p>
                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] uppercase tracking-wider text-zinc-600 light:text-zinc-500">
                        <span>Đ {Math.round(item.protein)}g</span>
                        <span>C {Math.round(item.carb)}g</span>
                        <span>B {Math.round(item.fat)}g</span>
                      </div>
                    </div>
                    <p className="hidden font-display text-2xl tabular-nums text-zinc-400 light:text-zinc-600 sm:block">
                      {Math.round(item.calories)}
                      <span className="ml-1 text-xs font-sans text-zinc-600 light:text-zinc-500">kcal</span>
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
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
        if (cancelled) return;
        setPlan(data);
        if (data.author?.trainer_id) {
          savePTAttribution({
            trainer_profile_id: data.author.trainer_id,
            content_type: "meal_plan",
            content_id: data.id,
            title: data.title,
          });
        }
      })
      .catch(() => {
        if (!cancelled) setError("Không tìm thấy thực đơn hoặc chưa công khai.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const heroImg = useMemo(() => {
    if (!plan?.meals?.length) return mealPlanHeroImage();
    const first = plan.meals.flatMap((m) => m.items)[0];
    return first ? foodImageForName(first.food_name) : mealPlanHeroImage();
  }, [plan]);

  if (loading) {
    return (
      <div className="min-h-[50vh] bg-[#080808] light:bg-[#f6f5f3]">
        <div className="h-[42vh] animate-pulse bg-white/[0.04] light:bg-black/5" />
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 text-center">
        <p className="font-display text-3xl text-zinc-600 light:text-zinc-500">KHÔNG TÌM THẤY</p>
        <p className="mt-2 text-zinc-500">{error ?? "Thực đơn không tồn tại"}</p>
        <Link href="/meal-plans" className="mt-6 inline-block text-sm text-[#ff8a90] hover:text-white">
          ← Về danh sách thực đơn
        </Link>
      </div>
    );
  }

  return (
    <div className="relative min-h-[70vh] overflow-hidden bg-[#080808] light:bg-[#f6f5f3]">
      <section className="relative isolate min-h-[48vh] overflow-hidden border-b border-white/10 light:border-black/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={heroImg} alt="" className="motion-kenburns absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-black/50" />

        <div className="relative mx-auto flex min-h-[48vh] max-w-6xl flex-col justify-end px-4 pb-12 pt-24 sm:px-6 sm:pb-14">
          <Link
            href="/meal-plans"
            className="motion-fade-up mb-5 inline-flex w-fit text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-400 transition hover:text-white"
          >
            ← Tất cả thực đơn
          </Link>
          <p className="motion-fade-up text-[11px] font-semibold uppercase tracking-[0.28em] text-[#da1f27]">
            TrongCon · Dinh dưỡng
          </p>
          <h1 className="motion-fade-up-delay mt-3 max-w-3xl font-display text-4xl leading-[0.95] tracking-wide text-white sm:text-6xl">
            {plan.title}
          </h1>
          {plan.description ? (
            <p className="motion-fade-up-delay-2 mt-4 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              {plan.description}
            </p>
          ) : null}

          <div className="motion-fade-up-delay-2 mt-6 flex flex-wrap items-center gap-4">
            {plan.author ? <AuthorBadge author={plan.author} tone="dark" /> : null}
            <ContentVisibilityBadge isPublic={Boolean(plan.is_public)} />
            {(plan.views ?? 0) > 0 ? (
              <span className="text-xs text-zinc-500">{plan.views} lượt xem</span>
            ) : null}
            {plan.author?.trainer_id ? (
              <LikeContentButton
                trainerProfileId={plan.author.trainer_id}
                contentType="meal_plan"
                contentId={plan.id}
                title={plan.title}
              />
            ) : null}
          </div>
        </div>
      </section>

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <section className="motion-fade-up border-b border-white/10 light:border-black/10 pb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#da1f27]">Tổng ngày</p>
          <h2 className="mt-1 font-display text-2xl tracking-wide text-white light:text-zinc-900 sm:text-3xl">MACRO</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <MacroBar label="Calo" value={plan.total_calories} unit="kcal" max={2800} color="bg-[#da1f27]" />
            <MacroBar label="Đạm" value={plan.total_protein} unit="g" max={200} color="bg-teal-500" />
            <MacroBar label="Carb" value={plan.total_carb} unit="g" max={320} color="bg-amber-500" />
            <MacroBar label="Béo" value={plan.total_fat} unit="g" max={100} color="bg-sky-500" />
          </div>
          <p className="mt-4 text-xs text-zinc-600 light:text-zinc-500">{plan.meal_count} bữa trong ngày</p>
        </section>

        <div className="mt-12 space-y-14">
          {plan.meals.map((meal, i) => (
            <MealSection key={meal.id} meal={meal} index={i} />
          ))}
        </div>

        <div className="mt-14 flex flex-wrap gap-3 border-t border-white/10 light:border-black/10 pt-10">
          <Link
            href="/food-log"
            className="bg-[#da1f27] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#e8353d]"
          >
            Nhật ký ăn của tôi
          </Link>
          <Link
            href="/tools"
            className="border border-white/14 light:border-black/10 px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-zinc-300 light:text-zinc-600 transition hover:border-[#da1f27]/40 hover:text-white light:hover:text-zinc-900"
          >
            Tính mục tiêu calo
          </Link>
        </div>
      </div>
    </div>
  );
}
