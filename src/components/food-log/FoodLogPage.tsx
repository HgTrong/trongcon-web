"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import {
  addFoodLogEntry,
  createFoodLogMeal,
  deleteFoodLogEntry,
  deleteFoodLogMeal,
  fetchDayFoodLog,
  fetchFoods,
  fetchNutritionGoals,
  fetchRecentFoods,
  formatDisplayDate,
  macroPct,
  shiftDate,
  todayISO,
  updateFoodLogEntry,
  updateFoodLogMeal,
  updateNutritionGoals,
} from "@/lib/food-log-api";
import type { DayFoodLog, Food, FoodLogMeal, NutritionGoals, NutritionHint, RecentFood } from "@/lib/food-log-types";

function MacroRing({
  label,
  consumed,
  goal,
  unit,
  color,
}: {
  label: string;
  consumed: number;
  goal: number;
  unit: string;
  color: string;
}) {
  const pct = macroPct(consumed, goal);
  const remaining = Math.max(0, goal - consumed);
  return (
    <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</p>
        <span className="text-xs text-zinc-600 light:text-zinc-500">{pct}%</span>
      </div>
      <p className="mt-2 font-display text-2xl text-white light:text-zinc-900">
        {Math.round(consumed)}
        <span className="text-sm font-normal text-zinc-500">
          {" "}
          / {Math.round(goal)}
          {unit}
        </span>
      </p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/8 light:bg-black/5">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        Còn lại {Math.round(remaining)}
        {unit}
      </p>
    </div>
  );
}

function hintStyle(type: NutritionHint["type"]) {
  if (type === "warning") return "border-amber-500/30 bg-amber-500/10 text-amber-100";
  if (type === "success") return "border-emerald-500/30 bg-emerald-500/10 text-emerald-100";
  return "border-sky-500/30 bg-sky-500/10 text-sky-100";
}

function SuggestionsPanel({ hints }: { hints: NutritionHint[] }) {
  if (hints.length === 0) return null;
  return (
    <div className="mb-8 rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Gợi ý từ PT</p>
      <ul className="mt-3 space-y-2">
        {hints.map((hint, i) => (
          <li key={`${hint.macro}-${i}`} className={`rounded-lg border px-4 py-3 text-sm ${hintStyle(hint.type)}`}>
            {hint.message}
          </li>
        ))}
      </ul>
    </div>
  );
}

function AddFoodPanel({
  open,
  mealId,
  mealName,
  date,
  onClose,
  onAdded,
}: {
  open: boolean;
  mealId: number;
  mealName: string;
  date: string;
  onClose: () => void;
  onAdded: () => void;
}) {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [foods, setFoods] = useState<Food[]>([]);
  const [recent, setRecent] = useState<RecentFood[]>([]);
  const [selected, setSelected] = useState<Food | RecentFood | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setQ("");
    setQuery("");
    setSelected(null);
    setQuantity("1");
    fetchRecentFoods().then(setRecent).catch(() => setRecent([]));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetchFoods({ q: query || undefined, limit: 20 })
      .then((res) => setFoods(res.data))
      .catch(() => setFoods([]))
      .finally(() => setLoading(false));
  }, [open, query]);

  async function handleAdd() {
    if (!selected) return;
    setSaving(true);
    try {
      await addFoodLogEntry({
        food_id: "food_id" in selected ? selected.food_id : selected.id,
        meal_id: mealId,
        quantity: Number(quantity) || 1,
        date,
      });
      onAdded();
      onClose();
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 sm:items-center">
      <div className="max-h-[85vh] w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/8 light:border-black/10 px-5 py-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-[#da1f27]">Thêm món ăn</p>
            <h3 className="font-semibold text-white light:text-zinc-900">{mealName}</h3>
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

              {recent.length > 0 ? (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Gần đây</p>
                  <div className="space-y-1">
                    {recent.map((f) => (
                      <button
                        key={f.food_id}
                        type="button"
                        onClick={() => setSelected(f)}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-white/5 light:hover:bg-black/5"
                      >
                        <span className="text-white light:text-zinc-900">{f.food_name}</span>
                        <span className="text-xs text-zinc-500">{Math.round(f.calories)} kcal</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Kết quả</p>
                {loading ? (
                  <p className="text-sm text-zinc-500">Đang tìm…</p>
                ) : foods.length === 0 ? (
                  <p className="text-sm text-zinc-500">Không tìm thấy món ăn nào.</p>
                ) : (
                  <div className="max-h-48 space-y-1 overflow-y-auto">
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
              <p className="font-semibold text-white light:text-zinc-900">
                {"food_name" in selected ? selected.food_name : selected.name}
              </p>
              {(() => {
                const servingG =
                  "serving_size_g" in selected ? selected.serving_size_g : (selected as Food).serving_size_g;
                const q = Number(quantity) || 1;
                const cal =
                  ("calories" in selected ? selected.calories : (selected as Food).calories) * q;
                return (
                  <p className="text-xs text-zinc-500">
                    1 phần = {Math.round(servingG)}g · {q} phần ≈{" "}
                    {Math.round(servingG * q)}g · ~{Math.round(cal)} kcal
                  </p>
                );
              })()}
              <label className="block text-sm text-zinc-400 light:text-zinc-600">
                Số phần
                <span className="ml-1 text-xs text-zinc-600 light:text-zinc-500">(không phải gram — là số lần nhân với khối lượng 1 phần ăn)</span>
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
                  disabled={saving}
                  onClick={handleAdd}
                  className="flex-1 rounded-lg bg-[#da1f27] py-2 text-sm font-medium text-white disabled:opacity-60"
                >
                  {saving ? "Đang thêm…" : "Thêm vào nhật ký"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function GoalsModal({
  open,
  goals,
  onClose,
  onSaved,
}: {
  open: boolean;
  goals: NutritionGoals;
  onClose: () => void;
  onSaved: (g: NutritionGoals) => void;
}) {
  const [form, setForm] = useState(goals);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setForm(goals);
  }, [open, goals]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white p-6">
        <h3 className="font-semibold text-white light:text-zinc-900">Mục tiêu hàng ngày</h3>
        <p className="mt-1 text-sm text-zinc-500">Đặt mục tiêu từ trang Công cụ hoặc tùy chỉnh tại đây.</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {(
            [
              ["daily_calories", "Calo"],
              ["daily_protein_g", "Đạm (g)"],
              ["daily_carb_g", "Tinh bột (g)"],
              ["daily_fat_g", "Chất béo (g)"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="text-xs text-zinc-400 light:text-zinc-600">
              {label}
              <input
                type="number"
                value={form[key]}
                onChange={(e) => setForm((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                className="mt-1 w-full rounded-lg border border-white/10 light:border-black/10 bg-[#0d0d0d] light:bg-white px-3 py-2 text-sm text-white light:text-zinc-900"
              />
            </label>
          ))}
        </div>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-white/10 light:border-black/10 py-2 text-sm text-zinc-300 light:text-zinc-600">
            Hủy
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              try {
                const saved = await updateNutritionGoals(form);
                onSaved(saved);
                onClose();
              } finally {
                setSaving(false);
              }
            }}
            className="flex-1 rounded-lg bg-[#da1f27] py-2 text-sm font-medium text-white"
          >
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
}

function MealCard({
  meal,
  onAdd,
  onRename,
  onDelete,
  onChangeQuantity,
  onRemoveEntry,
}: {
  meal: FoodLogMeal;
  onAdd: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
  onChangeQuantity: (entryId: number, quantity: number) => void;
  onRemoveEntry: (entryId: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(meal.name);

  useEffect(() => {
    setName(meal.name);
  }, [meal.name]);

  return (
    <section className="overflow-hidden rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 light:border-black/10 px-5 py-4">
        <div className="min-w-0 flex-1">
          {editing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const trimmed = name.trim();
                if (trimmed) onRename(trimmed);
                setEditing(false);
              }}
              className="flex gap-2"
            >
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-lg border border-white/10 light:border-black/10 bg-[#0d0d0d] light:bg-white px-3 py-1.5 text-sm text-white light:text-zinc-900"
                autoFocus
              />
              <button type="submit" className="text-xs text-[#ff8a90]">
                Lưu
              </button>
            </form>
          ) : (
            <button type="button" onClick={() => setEditing(true)} className="text-left">
              <h2 className="font-semibold text-white light:text-zinc-900 hover:text-[#ff8a90]">{meal.name}</h2>
            </button>
          )}
          <p className="text-xs text-zinc-500">
            {Math.round(meal.totals.calories)} kcal · P{Math.round(meal.totals.protein_g)} C
            {Math.round(meal.totals.carb_g)} F{Math.round(meal.totals.fat_g)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {meal.entries.length === 0 ? (
            <button type="button" onClick={onDelete} className="text-xs text-zinc-600 light:text-zinc-500 hover:text-[#da1f27]">
              Xóa
            </button>
          ) : null}
          <button
            type="button"
            onClick={onAdd}
            className="rounded-lg bg-[#da1f27] px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-white"
          >
            + Thêm món ăn
          </button>
        </div>
      </div>
      {meal.entries.length === 0 ? (
        <p className="px-5 py-6 text-sm text-zinc-600 light:text-zinc-500">Chưa ghi món ăn nào.</p>
      ) : (
        <ul className="divide-y divide-white/6 light:divide-black/10">
          {meal.entries.map((entry) => (
            <li key={entry.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-white light:text-zinc-900">{entry.food_name}</p>
                <p className="text-xs text-zinc-500">
                  {entry.quantity} phần · {Math.round(entry.calories)} kcal · P
                  {Math.round(entry.protein)} C{Math.round(entry.carb)} F{Math.round(entry.fat)}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onChangeQuantity(entry.id, entry.quantity - 0.5)}
                  className="h-8 w-8 rounded border border-white/10 light:border-black/10 text-zinc-400 light:text-zinc-600 hover:text-white light:hover:text-zinc-900"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm text-zinc-300 light:text-zinc-600">{entry.quantity}</span>
                <button
                  type="button"
                  onClick={() => onChangeQuantity(entry.id, entry.quantity + 0.5)}
                  className="h-8 w-8 rounded border border-white/10 light:border-black/10 text-zinc-400 light:text-zinc-600 hover:text-white light:hover:text-zinc-900"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveEntry(entry.id)}
                  className="ml-2 text-xs text-zinc-600 light:text-zinc-500 hover:text-[#da1f27]"
                >
                  Xóa
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function FoodLogPage() {
  const [date, setDate] = useState(todayISO());
  const [dayLog, setDayLog] = useState<DayFoodLog | null>(null);
  const [loading, setLoading] = useState(true);
  const [addMeal, setAddMeal] = useState<FoodLogMeal | null>(null);
  const [goalsOpen, setGoalsOpen] = useState(false);
  const [addingMeal, setAddingMeal] = useState(false);

  const loadDay = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchDayFoodLog(date);
      setDayLog(data);
    } catch {
      const goals = await fetchNutritionGoals().catch(() => ({
        daily_calories: 2200,
        daily_protein_g: 165,
        daily_carb_g: 220,
        daily_fat_g: 73,
      }));
      setDayLog({
        date,
        goals,
        totals: { calories: 0, protein_g: 0, carb_g: 0, fat_g: 0 },
        remaining: {
          calories: goals.daily_calories,
          protein_g: goals.daily_protein_g,
          carb_g: goals.daily_carb_g,
          fat_g: goals.daily_fat_g,
        },
        meals: [],
        suggestions: [],
      });
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    loadDay();
  }, [loadDay]);

  const isToday = date === todayISO();

  const caloriePct = useMemo(() => {
    if (!dayLog) return 0;
    return macroPct(dayLog.totals.calories, dayLog.goals.daily_calories);
  }, [dayLog]);

  async function changeQuantity(entryId: number, quantity: number) {
    if (quantity <= 0) {
      await deleteFoodLogEntry(entryId);
    } else {
      await updateFoodLogEntry(entryId, { quantity });
    }
    loadDay();
  }

  async function handleAddMeal() {
    setAddingMeal(true);
    try {
      await createFoodLogMeal({ date });
      await loadDay();
    } finally {
      setAddingMeal(false);
    }
  }

  return (
    <MemberPageShell
      wide
      title="NHẬT KÝ ĂN UỐNG"
      subtitle="Ghi theo từng bữa — Bữa 1, Bữa 2, trước khi tập… tùy theo lịch tập của bạn."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDate((d) => shiftDate(d, -1))}
            className="rounded-lg border border-white/10 light:border-black/10 px-3 py-2 text-sm text-zinc-400 light:text-zinc-600 hover:text-white light:hover:text-zinc-900"
          >
            ←
          </button>
          <div className="min-w-[10rem] text-center">
            <p className="font-semibold text-white light:text-zinc-900">{formatDisplayDate(date)}</p>
            {isToday ? <p className="text-xs text-[#da1f27]">Hôm nay</p> : null}
          </div>
          <button
            type="button"
            onClick={() => setDate((d) => shiftDate(d, 1))}
            className="rounded-lg border border-white/10 light:border-black/10 px-3 py-2 text-sm text-zinc-400 light:text-zinc-600 hover:text-white light:hover:text-zinc-900"
          >
            →
          </button>
          {!isToday ? (
            <button
              type="button"
              onClick={() => setDate(todayISO())}
              className="rounded-lg border border-white/10 light:border-black/10 px-3 py-1.5 text-xs text-zinc-400 light:text-zinc-600 hover:text-white light:hover:text-zinc-900"
            >
              Hôm nay
            </button>
          ) : null}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setGoalsOpen(true)}
            className="rounded-lg border border-white/10 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/40"
          >
            Chỉnh sửa mục tiêu
          </button>
          <Link
            href="/foods"
            className="rounded-lg bg-white/5 light:bg-black/5 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:text-white light:hover:text-zinc-900"
          >
            Tra cứu món ăn →
          </Link>
          <Link
            href="/tools"
            className="rounded-lg bg-white/5 light:bg-black/5 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:text-white light:hover:text-zinc-900"
          >
            Máy tính TDEE →
          </Link>
        </div>
      </div>

      {loading || !dayLog ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-white/5 light:bg-black/5" />
          ))}
        </div>
      ) : (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#da1f27]/30 bg-gradient-to-br from-[#da1f27]/10 to-[#141414] p-4 sm:col-span-2 lg:col-span-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Calo</p>
              <p className="mt-2 font-display text-4xl text-white light:text-zinc-900">{Math.round(dayLog.totals.calories)}</p>
              <p className="text-sm text-zinc-500">
                Mục tiêu {Math.round(dayLog.goals.daily_calories)} · còn {Math.round(dayLog.remaining.calories)}
              </p>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/8 light:bg-black/5">
                <div
                  className="h-full rounded-full bg-[#da1f27] transition-all"
                  style={{ width: `${caloriePct}%` }}
                />
              </div>
            </div>
            <MacroRing
              label="Đạm (Protein)"
              consumed={dayLog.totals.protein_g}
              goal={dayLog.goals.daily_protein_g}
              unit="g"
              color="#38bdf8"
            />
            <MacroRing
              label="Tinh bột (Carb)"
              consumed={dayLog.totals.carb_g}
              goal={dayLog.goals.daily_carb_g}
              unit="g"
              color="#f59e0b"
            />
            <MacroRing
              label="Chất béo (Fat)"
              consumed={dayLog.totals.fat_g}
              goal={dayLog.goals.daily_fat_g}
              unit="g"
              color="#a78bfa"
            />
          </div>

          <SuggestionsPanel hints={dayLog.suggestions} />

          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm text-zinc-500">
              {(dayLog.meals ?? []).length} bữa ăn · chạm vào tên để đổi tên
            </p>
            <button
              type="button"
              disabled={addingMeal}
              onClick={handleAddMeal}
              className="rounded-lg border border-[#da1f27]/35 px-4 py-2 text-sm font-medium text-[#ff8a90] hover:bg-[#da1f27]/10 disabled:opacity-60 light:text-[#da1f27]"
            >
              {addingMeal ? "Đang thêm…" : "+ Thêm bữa ăn"}
            </button>
          </div>

          <div className="space-y-4">
            {(dayLog.meals ?? []).map((meal) => (
              <MealCard
                key={meal.id}
                meal={meal}
                onAdd={() => setAddMeal(meal)}
                onRename={async (name) => {
                  await updateFoodLogMeal(meal.id, { name });
                  loadDay();
                }}
                onDelete={async () => {
                  await deleteFoodLogMeal(meal.id);
                  loadDay();
                }}
                onChangeQuantity={changeQuantity}
                onRemoveEntry={(id) => deleteFoodLogEntry(id).then(loadDay)}
              />
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-white/8 light:border-black/10 bg-[#111] light:bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Tổng kết ngày</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs text-zinc-600 light:text-zinc-500">Đã ghi nhận</p>
                <p className="font-medium text-white light:text-zinc-900">
                  {Math.round(dayLog.totals.calories)} kcal · P{Math.round(dayLog.totals.protein_g)} C
                  {Math.round(dayLog.totals.carb_g)} F{Math.round(dayLog.totals.fat_g)}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-600 light:text-zinc-500">Còn lại</p>
                <p className="font-medium text-white light:text-zinc-900">
                  {Math.round(dayLog.remaining.calories)} kcal · P{Math.round(dayLog.remaining.protein_g)} C
                  {Math.round(dayLog.remaining.carb_g)} F{Math.round(dayLog.remaining.fat_g)}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-600 light:text-zinc-500">Bữa ăn có món</p>
                <p className="font-medium text-white light:text-zinc-900">
                  {dayLog.meals.filter((m) => m.entries.length > 0).length} / {(dayLog.meals ?? []).length}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-600 light:text-zinc-500">Trạng thái lưu</p>
                <p className="font-medium text-emerald-400/90">
                  {dayLog.totals.calories > 0 ? "Tự động lưu khi bạn ghi nhận" : "Bắt đầu ghi nhận để lưu"}
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {addMeal ? (
        <AddFoodPanel
          open
          mealId={addMeal.id}
          mealName={addMeal.name}
          date={date}
          onClose={() => setAddMeal(null)}
          onAdded={loadDay}
        />
      ) : null}

      {dayLog ? (
        <GoalsModal
          open={goalsOpen}
          goals={dayLog.goals}
          onClose={() => setGoalsOpen(false)}
          onSaved={(g) => setDayLog((prev) => (prev ? { ...prev, goals: g } : prev))}
        />
      ) : null}
    </MemberPageShell>
  );
}
