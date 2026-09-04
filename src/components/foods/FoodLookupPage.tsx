"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { fetchFoods } from "@/lib/food-log-api";
import type { Food } from "@/lib/food-log-types";
import { foodImageForName } from "@/lib/food-images";

const HERO =
  "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=2000&q=80";

const QUICK = ["chicken", "rice", "egg", "salmon", "oats", "banana", "broccoli", "yogurt"] as const;

function MacroBar({
  label,
  grams,
  calories,
  color,
  fat,
}: {
  label: string;
  grams: number;
  calories: number;
  color: string;
  fat?: boolean;
}) {
  const total = Math.max(calories, 1);
  const kcalFromMacro = fat ? grams * 9 : grams * 4;
  const pct = Math.min(100, Math.round((kcalFromMacro / total) * 100));
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-[11px] uppercase tracking-wider">
        <span className="text-zinc-500">{label}</span>
        <span className="tabular-nums text-zinc-400 light:text-zinc-600">
          {Math.round(grams)}g · {pct}%
        </span>
      </div>
      <div className="h-[3px] overflow-hidden bg-white/10 light:bg-black/10">
        <div className="h-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

function FoodRow({ food, servings, index }: { food: Food; servings: number; index: number }) {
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

  const img = foodImageForName(food.name);

  return (
    <article
      className="group grid gap-4 border-t border-white/8 light:border-black/10 py-6 transition hover:bg-white/[0.02] light:hover:bg-black/5 sm:grid-cols-[6.5rem_1fr] sm:gap-6 lg:grid-cols-[7rem_minmax(0,1.1fr)_minmax(0,0.9fr)]"
      style={{ animation: "fadeUp 0.5s ease both", animationDelay: `${Math.min(index, 8) * 0.04}s` }}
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
        <h2 className="text-lg font-semibold text-white light:text-zinc-900 sm:text-xl">{food.name}</h2>
        <p className="mt-1 text-xs text-zinc-500">
          {servings === 1 ? "1 khẩu phần" : `${servings} khẩu phần`} · {Math.round(scaled.servingSizeG)}g
        </p>
        <div className="mt-4 flex items-end gap-3">
          <p className="font-display text-4xl tabular-nums leading-none text-[#da1f27] sm:text-5xl">
            {Math.round(scaled.calories)}
          </p>
          <p className="pb-1 text-xs uppercase tracking-wider text-zinc-500">kcal</p>
        </div>
        {per100g ? (
          <p className="mt-2 text-[11px] text-zinc-600 light:text-zinc-500">
            /100g: {Math.round(per100g.calories)} kcal · Đ{Math.round(per100g.protein)} C
            {Math.round(per100g.carb)} B{Math.round(per100g.fat)}
          </p>
        ) : null}
      </div>

      <div className="space-y-3 sm:col-span-2 lg:col-span-1 lg:self-center">
        <MacroBar label="Đạm" grams={scaled.protein} calories={scaled.calories} color="#14b8a6" />
        <MacroBar label="Carb" grams={scaled.carb} calories={scaled.calories} color="#f59e0b" />
        <MacroBar label="Béo" grams={scaled.fat} calories={scaled.calories} color="#38bdf8" fat />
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
  const [loading, setLoading] = useState(true);

  const servingN = Math.max(0.25, Number(servings) || 1);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchFoods({ q: query || undefined, limit: 36 })
      .then((res) => {
        if (!cancelled) {
          setFoods(res.data);
          setTotal(res.total);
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

  function applyQuick(term: string) {
    setQ(term);
    setQuery(term);
  }

  return (
    <div className="relative min-h-[70vh] overflow-hidden bg-[#080808] light:bg-[#f6f5f3]">
      <section className="relative isolate min-h-[46vh] overflow-hidden border-b border-white/10 light:border-black/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={HERO} alt="" className="motion-kenburns absolute inset-0 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-black/45" />

        <div className="relative mx-auto flex min-h-[46vh] max-w-6xl flex-col justify-end px-4 pb-10 pt-24 sm:px-6 sm:pb-12">
          <p className="motion-fade-up text-[11px] font-semibold uppercase tracking-[0.28em] text-[#da1f27]">
            TrongCon · Dinh dưỡng
          </p>
          <h1 className="motion-fade-up-delay mt-3 font-display text-5xl leading-[0.92] tracking-wide text-white sm:text-7xl">
            THỰC PHẨM
          </h1>
          <p className="motion-fade-up-delay-2 mt-4 max-w-lg text-sm leading-relaxed text-zinc-300 sm:text-base">
            Tra calo · đạm · carb · béo theo khẩu phần. Thư viện seed sẵn — tiện khi đi chợ hoặc nấu ăn.
          </p>

          <form
            onSubmit={handleSearch}
            className="motion-fade-up-delay-2 mt-8 flex flex-col gap-3 border-l-2 border-[#da1f27] bg-black/50 p-4 backdrop-blur-sm sm:flex-row sm:items-stretch sm:p-0 sm:pl-0"
          >
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm gà, cơm, whey, trứng…"
              className="flex-1 border border-white/10 light:border-black/10 bg-[#0d0d0d]/90 light:bg-white px-4 py-3.5 text-white light:text-zinc-900 placeholder:text-zinc-600 light:placeholder:text-zinc-500 focus:border-[#da1f27]/50 focus:outline-none sm:border-y sm:border-l-0 sm:border-r-0"
            />
            <label className="flex items-center gap-2 border border-white/10 light:border-black/10 bg-[#0d0d0d]/90 light:bg-white px-3 py-2 text-xs uppercase tracking-wider text-zinc-500 sm:border-y sm:border-x-0">
              Khẩu phần
              <input
                type="number"
                min="0.25"
                step="0.25"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                className="w-14 border border-white/10 light:border-black/10 bg-black light:bg-[#f6f5f3] px-2 py-1.5 text-sm text-white light:text-zinc-900 focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="bg-[#da1f27] px-8 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#e8353d]"
            >
              Tìm
            </button>
          </form>

          <div className="motion-fade-up-delay-2 mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] uppercase tracking-[0.14em]">
            <span className="text-zinc-600">Gợi ý</span>
            {QUICK.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => applyQuick(term)}
                className={`transition ${
                  query === term ? "text-white" : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {term}
                {query === term ? <span className="mt-1 block h-px w-full bg-[#da1f27]" /> : null}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 light:border-black/10 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#da1f27]">Thư viện</p>
            <h2 className="mt-1 font-display text-2xl tracking-wide text-white light:text-zinc-900 sm:text-3xl">
              {query ? `KẾT QUẢ “${query.toUpperCase()}”` : "TẤT CẢ MÓN"}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500">
            <span>{loading ? "Đang tải…" : `${total} món`}</span>
            <Link href="/meal-plans" className="text-[#ff8a90] hover:text-white">
              Thực đơn mẫu →
            </Link>
            <Link href="/food-log" className="hover:text-zinc-300 light:hover:text-zinc-600">
              Nhật ký ăn →
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 animate-pulse bg-white/[0.04] light:bg-black/5" />
            ))}
          </div>
        ) : foods.length === 0 ? (
          <div className="max-w-lg py-10">
            <p className="font-display text-3xl tracking-wide text-zinc-600 light:text-zinc-500">KHÔNG CÓ KẾT QUẢ</p>
            <p className="mt-3 text-sm text-zinc-500">Thử từ khóa ngắn hơn (chicken, rice, egg…) hoặc xóa tìm kiếm.</p>
            <button
              type="button"
              onClick={() => {
                setQ("");
                setQuery("");
              }}
              className="mt-6 text-sm text-[#ff8a90] hover:text-white"
            >
              Xem toàn bộ thư viện →
            </button>
          </div>
        ) : (
          <div>
            {foods.map((food, i) => (
              <FoodRow key={food.id} food={food} servings={servingN} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
