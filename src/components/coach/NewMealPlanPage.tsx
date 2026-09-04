"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import { ApiError } from "@/lib/api";
import { createMyMealPlan } from "@/lib/ai-api";
import { fetchFoods } from "@/lib/food-log-api";
import type { Food } from "@/lib/food-log-types";

type DraftItem = {
  key: string;
  food_id: number;
  food_name: string;
  quantity: number;
  calories: number;
  protein: number;
  carb: number;
  fat: number;
  serving_size_g: number;
};

type DraftMeal = {
  key: string;
  name: string;
  items: DraftItem[];
};

function mealTotals(meal: DraftMeal) {
  return meal.items.reduce(
    (sum, it) => ({
      calories: sum.calories + it.calories * it.quantity,
      protein: sum.protein + it.protein * it.quantity,
      carb: sum.carb + it.carb * it.quantity,
      fat: sum.fat + it.fat * it.quantity,
    }),
    { calories: 0, protein: 0, carb: 0, fat: 0 },
  );
}

function FoodPickerModal({
  mealName,
  onClose,
  onPick,
}: {
  mealName: string;
  onClose: () => void;
  onPick: (food: Food, quantity: number) => void;
}) {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [foods, setFoods] = useState<Food[]>([]);
  const [selected, setSelected] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchFoods({ q: query || undefined, limit: 20 })
      .then((res) => setFoods(res.data))
      .catch(() => setFoods([]))
      .finally(() => setLoading(false));
  }, [query]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 sm:items-center">
      <div className="max-h-[85vh] w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/8 light:border-black/10 px-5 py-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-[#da1f27]">Thêm món ăn</p>
            <h3 className="font-semibold text-white light:text-zinc-900">{mealName || "Bữa ăn"}</h3>
          </div>
          <button type="button" onClick={onClose} className="text-zinc-500 hover:text-white light:hover:text-zinc-900">
            ✕
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-5">
          {!selected ? (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setQuery(q.trim());
                }}
                className="flex gap-2"
              >
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Tìm món ăn…"
                  className="flex-1 rounded-lg border border-white/10 light:border-black/10 bg-[#0d0d0d] light:bg-white px-3 py-2 text-sm text-white light:text-zinc-900"
                />
                <button type="submit" className="rounded-lg bg-[#da1f27] px-4 py-2 text-sm font-medium text-white">
                  Tìm kiếm
                </button>
              </form>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Kết quả</p>
                {loading ? (
                  <p className="text-sm text-zinc-500">Đang tìm…</p>
                ) : foods.length === 0 ? (
                  <p className="text-sm text-zinc-500">Không tìm thấy món ăn nào.</p>
                ) : (
                  <div className="max-h-64 space-y-1 overflow-y-auto">
                    {foods.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSelected(f)}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-white/5 light:hover:bg-black/5"
                      >
                        <span className="text-white light:text-zinc-900">{f.name}</span>
                        <span className="text-xs text-zinc-500">
                          {Math.round(f.calories)} kcal · P{Math.round(f.protein)} C{Math.round(f.carb)} F
                          {Math.round(f.fat)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <p className="font-semibold text-white light:text-zinc-900">{selected.name}</p>
              <p className="text-xs text-zinc-500">
                1 phần = {Math.round(selected.serving_size_g)}g · {Number(quantity) || 1} phần ≈{" "}
                {Math.round(selected.serving_size_g * (Number(quantity) || 1))}g · ~
                {Math.round(selected.calories * (Number(quantity) || 1))} kcal
              </p>
              <label className="block text-sm text-zinc-400 light:text-zinc-600">
                Số phần
                <span className="ml-1 text-xs text-zinc-600">
                  (không phải gram — là số lần nhân với khối lượng 1 phần ăn)
                </span>
                <input
                  type="number"
                  min="0.25"
                  step="0.25"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/10 light:border-black/10 bg-[#0d0d0d] light:bg-white px-3 py-2 text-white light:text-zinc-900"
                />
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="flex-1 rounded-lg border border-white/10 light:border-black/10 py-2 text-sm text-zinc-300 light:text-zinc-600"
                >
                  Quay lại
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onPick(selected, Number(quantity) || 1);
                    onClose();
                  }}
                  className="flex-1 rounded-lg bg-[#da1f27] py-2 text-sm font-medium text-white"
                >
                  Thêm vào bữa
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function NewMealPlanPage() {
  const router = useRouter();
  const nextKey = useRef(1);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [meals, setMeals] = useState<DraftMeal[]>([
    { key: "m0", name: "Bữa sáng", items: [] },
  ]);
  const [pickerFor, setPickerFor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function addMeal() {
    const key = `m${nextKey.current++}`;
    setMeals((prev) => [...prev, { key, name: `Bữa ${prev.length + 1}`, items: [] }]);
  }

  function removeMeal(key: string) {
    setMeals((prev) => prev.filter((m) => m.key !== key));
  }

  function renameMeal(key: string, name: string) {
    setMeals((prev) => prev.map((m) => (m.key === key ? { ...m, name } : m)));
  }

  function addItem(mealKey: string, food: Food, quantity: number) {
    const item: DraftItem = {
      key: `${mealKey}-${food.id}-${nextKey.current++}`,
      food_id: food.id,
      food_name: food.name,
      quantity,
      calories: food.calories,
      protein: food.protein,
      carb: food.carb,
      fat: food.fat,
      serving_size_g: food.serving_size_g,
    };
    setMeals((prev) => prev.map((m) => (m.key === mealKey ? { ...m, items: [...m.items, item] } : m)));
  }

  function removeItem(mealKey: string, itemKey: string) {
    setMeals((prev) =>
      prev.map((m) => (m.key === mealKey ? { ...m, items: m.items.filter((it) => it.key !== itemKey) } : m)),
    );
  }

  const grandTotal = meals.reduce(
    (sum, m) => {
      const t = mealTotals(m);
      return {
        calories: sum.calories + t.calories,
        protein: sum.protein + t.protein,
        carb: sum.carb + t.carb,
        fat: sum.fat + t.fat,
      };
    },
    { calories: 0, protein: 0, carb: 0, fat: 0 },
  );

  async function onSave() {
    if (!title.trim()) {
      setError("Vui lòng đặt tên cho thực đơn");
      return;
    }
    const validMeals = meals.filter((m) => m.name.trim());
    if (validMeals.length === 0) {
      setError("Cần ít nhất một bữa ăn có tên");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const plan = await createMyMealPlan({
        title: title.trim(),
        description: description.trim() || undefined,
        meals: validMeals.map((m) => ({
          name: m.name.trim(),
          items: m.items.map((it) => ({ food_id: it.food_id, quantity: it.quantity })),
        })),
      });
      router.push(`/coach/meal-plans/${plan.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không lưu được thực đơn");
      setSaving(false);
    }
  }

  const pickerMeal = meals.find((m) => m.key === pickerFor) || null;

  return (
    <MemberPageShell title="TỰ TẠO THỰC ĐƠN" subtitle="Tự đặt tên bữa ăn và chọn món từ thư viện thực phẩm.">
      {error ? (
        <p className="mb-4 rounded-md border border-[#da1f27]/25 bg-[#da1f27]/8 px-4 py-3 text-sm text-[#ff8a90]">
          {error}
        </p>
      ) : null}

      <div className="space-y-4">
        <label className="block text-sm text-zinc-400 light:text-zinc-600">
          Tên thực đơn
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: Thực đơn tăng cơ của tôi"
            className="mt-1 w-full rounded-lg border border-white/10 light:border-black/10 bg-[#0d0d0d] light:bg-white px-3 py-2 text-white light:text-zinc-900"
          />
        </label>
        <label className="block text-sm text-zinc-400 light:text-zinc-600">
          Mô tả (tuỳ chọn)
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder="Ghi chú ngắn về mục tiêu, khẩu vị…"
            className="mt-1 w-full rounded-lg border border-white/10 light:border-black/10 bg-[#0d0d0d] light:bg-white px-3 py-2 text-white light:text-zinc-900"
          />
        </label>
      </div>

      <div className="mt-6 rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white px-4 py-3">
        <p className="text-sm text-zinc-400 light:text-zinc-600">Tổng cộng</p>
        <p className="mt-1 font-display text-2xl text-white light:text-zinc-900">
          {Math.round(grandTotal.calories)} kcal
          <span className="ml-2 text-sm text-zinc-500">
            P{Math.round(grandTotal.protein)}g · C{Math.round(grandTotal.carb)}g · F{Math.round(grandTotal.fat)}g
          </span>
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {meals.map((meal) => {
          const t = mealTotals(meal);
          return (
            <div key={meal.key} className="rounded-xl border border-white/8 light:border-black/10 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  value={meal.name}
                  onChange={(e) => renameMeal(meal.key, e.target.value)}
                  placeholder="Tên bữa ăn"
                  className="min-w-0 flex-1 rounded-lg border border-white/10 light:border-black/10 bg-[#0d0d0d] light:bg-white px-3 py-2 font-medium text-white light:text-zinc-900"
                />
                <span className="text-xs text-zinc-500">{Math.round(t.calories)} kcal</span>
                {meals.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => removeMeal(meal.key)}
                    className="text-xs text-zinc-500 hover:text-[#ff8a90]"
                  >
                    Xóa bữa
                  </button>
                ) : null}
              </div>

              {meal.items.length > 0 ? (
                <ul className="mt-3 space-y-1">
                  {meal.items.map((it) => (
                    <li
                      key={it.key}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.03] light:bg-black/5 px-3 py-2 text-sm"
                    >
                      <span className="text-zinc-200">
                        {it.food_name} <span className="text-zinc-600">×{it.quantity}</span>
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-zinc-500">{Math.round(it.calories * it.quantity)} kcal</span>
                        <button
                          type="button"
                          onClick={() => removeItem(meal.key, it.key)}
                          className="text-xs text-zinc-500 hover:text-[#ff8a90]"
                        >
                          Xóa
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-zinc-600">Chưa có món nào trong bữa này.</p>
              )}

              <button
                type="button"
                onClick={() => setPickerFor(meal.key)}
                className="mt-3 rounded-md border border-white/12 light:border-black/10 px-3 py-1.5 text-xs text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/40 hover:text-white light:hover:text-zinc-900"
              >
                + Thêm món
              </button>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={addMeal}
        className="mt-4 rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/40 hover:text-white light:hover:text-zinc-900"
      >
        + Thêm bữa ăn
      </button>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={saving}
          onClick={() => void onSave()}
          className="rounded-md bg-[#da1f27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
        >
          {saving ? "Đang lưu…" : "Lưu thực đơn"}
        </button>
      </div>

      {pickerFor ? (
        <FoodPickerModal
          key={pickerFor}
          mealName={pickerMeal?.name || ""}
          onClose={() => setPickerFor(null)}
          onPick={(food, quantity) => addItem(pickerFor, food, quantity)}
        />
      ) : null}
    </MemberPageShell>
  );
}
