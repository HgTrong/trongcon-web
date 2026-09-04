"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import {
  MacroBar,
  RadioOptionCards,
  ToolFieldLabel,
  ToolInput,
  ToolSection,
  ToolSelect,
} from "@/components/tools/ToolFormParts";
import { useAuth } from "@/context/AuthProvider";
import { ApiError } from "@/lib/api";
import { calculateMacros, calculateOneRepMax, calculateTdee } from "@/lib/catalog-api";
import type { MacroResult, OneRepMaxResult, TdeeResult } from "@/lib/catalog-types";
import { saveGoalsFromCalories, updateNutritionGoals } from "@/lib/food-log-api";
import {
  activityLevels,
  calorieGoals,
  macroPresets,
  toolTabs,
  type ToolTab,
} from "@/lib/tools-config";
import { hasPremiumAccess } from "@/lib/user-utils";

export default function ToolsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const canSaveGoals = Boolean(user && hasPremiumAccess(user));
  const [tab, setTab] = useState<ToolTab>("tdee");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [goalSaving, setGoalSaving] = useState(false);
  const [goalSaved, setGoalSaved] = useState(false);

  const [tdeeResult, setTdeeResult] = useState<TdeeResult | null>(null);
  const [macroResult, setMacroResult] = useState<MacroResult | null>(null);
  const [ormResult, setOrmResult] = useState<OneRepMaxResult | null>(null);

  // TDEE form state
  const [gender, setGender] = useState("male");
  const [units, setUnits] = useState("metric");
  const [age, setAge] = useState("25");
  const [height, setHeight] = useState("170");
  const [weight, setWeight] = useState("70");
  const [activityLevel, setActivityLevel] = useState("moderate");
  const [goal, setGoal] = useState("maintain");

  // Macros form state
  const [macroPreset, setMacroPreset] = useState("balanced");
  const [dailyCalories, setDailyCalories] = useState("2200");
  const [mealsPerDay, setMealsPerDay] = useState("3");

  // 1RM form state
  const [ormUnits, setOrmUnits] = useState("kg");
  const [liftWeight, setLiftWeight] = useState("");
  const [reps, setReps] = useState("5");

  const activeTab = toolTabs.find((t) => t.id === tab)!;

  function promptSaveGoals() {
    if (!user) {
      router.push("/login?next=/tools");
      return false;
    }
    if (!hasPremiumAccess(user)) {
      router.push("/premium");
      return false;
    }
    return true;
  }

  async function handleTdee(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await calculateTdee({
        gender,
        units,
        age: Number(age),
        height: Number(height),
        weight: Number(weight),
        activity_level: activityLevel,
        goal,
      });
      setTdeeResult(res);
      setDailyCalories(String(Math.round(res.daily_calories)));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không tính được. Thử lại.");
    } finally {
      setLoading(false);
    }
  }

  async function handleMacros(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await calculateMacros({
        preset: macroPreset,
        daily_calories: Number(dailyCalories),
        meals_per_day: Number(mealsPerDay),
      });
      setMacroResult(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không tính được. Thử lại.");
    } finally {
      setLoading(false);
    }
  }

  async function handleOrm(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await calculateOneRepMax({
        units: ormUnits,
        reps: Number(reps),
        weight: Number(liftWeight),
      });
      setOrmResult(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không tính được. Thử lại.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveFromTdee() {
    if (!tdeeResult || !promptSaveGoals()) return;
    setGoalSaving(true);
    setError(null);
    setGoalSaved(false);
    try {
      await saveGoalsFromCalories({
        daily_calories: tdeeResult.daily_calories,
        preset: macroPreset,
      });
      setGoalSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không lưu được mục tiêu");
    } finally {
      setGoalSaving(false);
    }
  }

  async function handleSaveFromMacros() {
    if (!macroResult || !promptSaveGoals()) return;
    setGoalSaving(true);
    setError(null);
    setGoalSaved(false);
    try {
      await updateNutritionGoals({
        daily_calories: macroResult.daily_calories,
        daily_protein_g: macroResult.daily_protein_g,
        daily_carb_g: macroResult.daily_carbs_g,
        daily_fat_g: macroResult.daily_fat_g,
      });
      setGoalSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không lưu được mục tiêu");
    } finally {
      setGoalSaving(false);
    }
  }

  const saveLabel = !user
    ? "Đăng nhập để lưu mục tiêu"
    : !canSaveGoals
      ? "Nâng Premium để lưu mục tiêu"
      : goalSaving
        ? "Đang lưu…"
        : "Lưu làm mục tiêu dinh dưỡng";

  return (
    <MemberPageShell
      requireAuth={false}
      title="MÁY TÍNH TẬP LUYỆN"
      subtitle="Tính calo ngày, chia macro và ước lượng 1RM từ set nặng."
    >
      {/* Tool picker */}
      <div className="grid gap-3 sm:grid-cols-3">
        {toolTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setError(null);
            }}
            className={`rounded-xl border p-4 text-left transition ${
              tab === t.id
                ? "border-[#da1f27]/45 bg-[#da1f27]/10 shadow-[0_8px_32px_rgba(218,31,39,0.12)]"
                : "border-white/8 light:border-black/10 bg-[#111] light:bg-white hover:border-white/14"
            }`}
          >
            <p className={`text-xs font-semibold uppercase tracking-wide ${tab === t.id ? "text-[#ff8a90]" : "text-zinc-500"}`}>
              {t.label}
            </p>
            <p className="mt-1 text-sm font-semibold text-white light:text-zinc-900">{t.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">{t.description}</p>
          </button>
        ))}
      </div>

      {error ? (
        <p className="mt-6 rounded-lg border border-[#da1f27]/30 bg-[#da1f27]/10 px-4 py-3 text-sm text-[#ff8a90]">
          {error}
        </p>
      ) : null}

      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_340px]">
        {/* Form column */}
        <div className="space-y-5">
          {tab === "tdee" ? (
            <form onSubmit={handleTdee} className="space-y-5">
              <ToolSection title="Thông tin của bạn">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <ToolFieldLabel htmlFor="gender" label="Giới tính" hint="Dùng trong công thức BMR." />
                    <ToolSelect id="gender" value={gender} onChange={(e) => setGender(e.target.value)}>
                      <option value="male">Nam</option>
                      <option value="female">Nữ</option>
                    </ToolSelect>
                  </div>
                  <div>
                    <ToolFieldLabel htmlFor="units" label="Đơn vị" />
                    <ToolSelect id="units" value={units} onChange={(e) => setUnits(e.target.value)}>
                      <option value="metric">Mét (cm, kg)</option>
                      <option value="imperial">Anh (inch, lb)</option>
                    </ToolSelect>
                  </div>
                  <div>
                    <ToolFieldLabel htmlFor="age" label="Tuổi" />
                    <ToolInput id="age" type="number" value={age} onChange={(e) => setAge(e.target.value)} min={13} max={99} required />
                  </div>
                  <div>
                    <ToolFieldLabel htmlFor="height" label={units === "metric" ? "Chiều cao (cm)" : "Chiều cao (inch)"} />
                    <ToolInput id="height" type="number" value={height} onChange={(e) => setHeight(e.target.value)} required />
                  </div>
                  <div className="sm:col-span-2">
                    <ToolFieldLabel htmlFor="weight" label={units === "metric" ? "Cân nặng (kg)" : "Cân nặng (lb)"} />
                    <ToolInput id="weight" type="number" value={weight} onChange={(e) => setWeight(e.target.value)} required step="0.1" />
                  </div>
                </div>
              </ToolSection>

              <ToolSection title="Bạn tập thường xuyên thế nào?">
                <ToolFieldLabel
                  label="Mức vận động"
                  hint="Chọn mức gần với tuần tập thực tế — không phải mục tiêu."
                />
                <RadioOptionCards
                  name="activity_level"
                  value={activityLevel}
                  onChange={setActivityLevel}
                  options={activityLevels}
                />
              </ToolSection>

              <ToolSection title="Mục tiêu">
                <RadioOptionCards
                  name="goal"
                  value={goal}
                  onChange={setGoal}
                  options={calorieGoals}
                  columns={2}
                />
              </ToolSection>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#da1f27] py-3 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(218,31,39,0.3)] transition hover:bg-[#e8353d] disabled:opacity-60"
              >
                {loading ? "Đang tính…" : "Tính calo ngày"}
              </button>
            </form>
          ) : null}

          {tab === "macros" ? (
            <form onSubmit={handleMacros} className="space-y-5">
              <ToolSection title="Kiểu chia macro">
                <RadioOptionCards
                  name="preset"
                  value={macroPreset}
                  onChange={setMacroPreset}
                  options={macroPresets}
                  columns={2}
                />
              </ToolSection>

              <ToolSection title="Khẩu phần ngày">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <ToolFieldLabel
                      htmlFor="daily_calories"
                      label="Calo ngày"
                      hint={tdeeResult ? "Đã lấy từ kết quả TDEE." : "Tính TDEE trước, hoặc nhập tay."}
                    />
                    <ToolInput
                      id="daily_calories"
                      type="number"
                      value={dailyCalories}
                      onChange={(e) => setDailyCalories(e.target.value)}
                      required
                      min={800}
                    />
                  </div>
                  <div>
                    <ToolFieldLabel htmlFor="meals_per_day" label="Số bữa / ngày" />
                    <ToolInput
                      id="meals_per_day"
                      type="number"
                      value={mealsPerDay}
                      onChange={(e) => setMealsPerDay(e.target.value)}
                      required
                      min={1}
                      max={12}
                    />
                  </div>
                </div>
              </ToolSection>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#da1f27] py-3 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(218,31,39,0.3)] transition hover:bg-[#e8353d] disabled:opacity-60"
              >
                {loading ? "Đang tính…" : "Chia macro"}
              </button>
            </form>
          ) : null}

          {tab === "orm" ? (
            <form onSubmit={handleOrm} className="space-y-5">
              <ToolSection title="Set của bạn">
                <p className="mb-4 text-xs leading-relaxed text-zinc-500">
                  Nhập một set nặng gần đây (1–12 rep). Ít gần thất bại và càng ít rep thì ước lượng càng chính xác.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <ToolFieldLabel htmlFor="orm_units" label="Đơn vị" />
                    <ToolSelect id="orm_units" value={ormUnits} onChange={(e) => setOrmUnits(e.target.value)}>
                      <option value="kg">Kilogram (kg)</option>
                      <option value="lbs">Pound (lb)</option>
                    </ToolSelect>
                  </div>
                  <div>
                    <ToolFieldLabel htmlFor="reps" label="Số rep hoàn thành" />
                    <ToolInput id="reps" type="number" value={reps} onChange={(e) => setReps(e.target.value)} min={1} max={12} required />
                  </div>
                  <div className="sm:col-span-2">
                    <ToolFieldLabel htmlFor="lift_weight" label="Mức tạ" />
                    <ToolInput
                      id="lift_weight"
                      type="number"
                      value={liftWeight}
                      onChange={(e) => setLiftWeight(e.target.value)}
                      placeholder={ormUnits === "kg" ? "vd. 100" : "vd. 225"}
                      step="0.5"
                      required
                    />
                  </div>
                </div>
              </ToolSection>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#da1f27] py-3 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(218,31,39,0.3)] transition hover:bg-[#e8353d] disabled:opacity-60"
              >
                {loading ? "Đang tính…" : "Ước lượng 1RM"}
              </button>
            </form>
          ) : null}
        </div>

        {/* Results panel — sticky on desktop */}
        <aside className="xl:sticky xl:top-24 xl:self-start">
          <div className="overflow-hidden rounded-2xl border border-white/10 light:border-black/10 bg-gradient-to-b from-[#161616] to-[#111]">
            <div className="border-b border-white/8 light:border-black/10 bg-[#da1f27]/8 px-5 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ff8a90]">Kết quả</p>
              <p className="mt-1 font-display text-xl tracking-wide text-white light:text-zinc-900">{activeTab.title.toUpperCase()}</p>
            </div>

            <div className="p-5">
              {tab === "tdee" && tdeeResult ? (
                <div className="space-y-4">
                  <div className="rounded-xl bg-[#0d0d0d] light:bg-white p-4 text-center">
                    <p className="text-xs uppercase tracking-wide text-zinc-500">Mục tiêu calo ngày</p>
                    <p className="mt-1 font-display text-5xl text-[#da1f27]">
                      {Math.round(tdeeResult.daily_calories)}
                    </p>
                    <p className="text-sm text-zinc-500">kcal / ngày</p>
                  </div>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between rounded-lg bg-white/4 light:bg-black/5 px-3 py-2">
                      <dt className="text-zinc-500">BMR (nghỉ ngơi)</dt>
                      <dd className="font-medium text-white light:text-zinc-900">{Math.round(tdeeResult.bmr)} kcal</dd>
                    </div>
                    <div className="flex justify-between rounded-lg bg-white/4 light:bg-black/5 px-3 py-2">
                      <dt className="text-zinc-500">TDEE (có vận động)</dt>
                      <dd className="font-medium text-white light:text-zinc-900">{Math.round(tdeeResult.tdee)} kcal</dd>
                    </div>
                  </dl>
                  {tdeeResult.activity_factor ? (
                    <p className="text-xs text-zinc-600 light:text-zinc-500">
                      Công thức Harris-Benedict · hệ số ×{tdeeResult.activity_factor}
                    </p>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      setTab("macros");
                      setDailyCalories(String(Math.round(tdeeResult.daily_calories)));
                      setGoalSaved(false);
                    }}
                    className="w-full rounded-lg border border-[#da1f27]/30 py-2 text-sm font-medium text-[#ff8a90] hover:bg-[#da1f27]/10"
                  >
                    Chia thành macro →
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveFromTdee}
                    disabled={goalSaving}
                    className="w-full rounded-lg bg-[#da1f27] py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-60"
                  >
                    {saveLabel}
                  </button>
                  {goalSaved ? (
                    <p className="text-center text-xs text-emerald-400">
                      Đã lưu!{" "}
                      <Link href="/food-log" className="underline hover:text-emerald-300">
                        Mở nhật ký ăn →
                      </Link>
                    </p>
                  ) : null}
                </div>
              ) : null}

              {tab === "macros" && macroResult ? (
                <div className="space-y-4">
                  <p className="text-sm text-zinc-400 light:text-zinc-600">{macroResult.preset_label}</p>
                  <div className="space-y-3">
                    <MacroBar label="Đạm" grams={macroResult.daily_protein_g} pct={macroResult.protein_pct} color="#da1f27" />
                    <MacroBar label="Carb" grams={macroResult.daily_carbs_g} pct={macroResult.carb_pct} color="#f59e0b" />
                    <MacroBar label="Béo" grams={macroResult.daily_fat_g} pct={macroResult.fat_pct} color="#6366f1" />
                  </div>
                  <div className="rounded-lg border border-white/8 light:border-black/10 bg-[#0d0d0d] light:bg-white px-3 py-3 text-xs text-zinc-500">
                    <p className="font-medium text-zinc-400 light:text-zinc-600">Mỗi bữa ({macroResult.meals_per_day} bữa)</p>
                    <p className="mt-1">
                      {Math.round(macroResult.per_meal_protein_g)}g đạm ·{" "}
                      {Math.round(macroResult.per_meal_carbs_g)}g carb ·{" "}
                      {Math.round(macroResult.per_meal_fat_g)}g béo
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveFromMacros}
                    disabled={goalSaving}
                    className="w-full rounded-lg bg-[#da1f27] py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-60"
                  >
                    {saveLabel}
                  </button>
                  {goalSaved ? (
                    <p className="text-center text-xs text-emerald-400">
                      Đã cập nhật mục tiêu!{" "}
                      <Link href="/food-log" className="underline hover:text-emerald-300">
                        Theo dõi bữa ăn hôm nay →
                      </Link>
                    </p>
                  ) : null}
                </div>
              ) : null}

              {tab === "orm" && ormResult ? (
                <div className="space-y-4">
                  <div className="rounded-xl bg-[#0d0d0d] light:bg-white p-4 text-center">
                    <p className="text-xs uppercase tracking-wide text-zinc-500">Ước lượng 1RM</p>
                    <p className="mt-1 font-display text-5xl text-[#da1f27]">
                      {Math.round(ormResult.one_rep_max * 10) / 10}
                    </p>
                    <p className="text-sm text-zinc-500">{ormResult.units}</p>
                  </div>
                  <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Phần trăm tập luyện</p>
                  <ul className="space-y-1.5">
                    {ormResult.training_percentages?.map((row) => (
                      <li
                        key={row.percent}
                        className="flex items-center justify-between rounded-lg bg-white/4 light:bg-black/5 px-3 py-2 text-sm"
                      >
                        <span className="text-zinc-500">{row.percent}%</span>
                        <span className="font-medium text-white light:text-zinc-900">
                          {row.weight} {ormResult.units}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {!loading &&
              ((tab === "tdee" && !tdeeResult) ||
                (tab === "macros" && !macroResult) ||
                (tab === "orm" && !ormResult)) ? (
                <div className="py-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/5 light:bg-black/5 text-xl text-zinc-600">
                    ∑
                  </div>
                  <p className="mt-4 text-sm text-zinc-500">
                    {tab === "tdee" && "Nhập số đo và chọn mức tập luyện."}
                    {tab === "macros" && "Chọn kiểu chia macro và calo ngày."}
                    {tab === "orm" && "Nhập set nặng để ước lượng 1RM."}
                  </p>
                </div>
              ) : null}

              {loading ? (
                <div className="py-12 text-center text-sm text-zinc-500">Đang tính…</div>
              ) : null}
            </div>
          </div>
        </aside>
      </div>
    </MemberPageShell>
  );
}
