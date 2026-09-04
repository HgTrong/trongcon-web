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
      setError(err instanceof ApiError ? err.message : "Không tải được thực đơn");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function onDelete(id: number) {
    if (!confirm("Xóa thực đơn này?")) return;
    setBusy(true);
    try {
      await deleteMyMealPlan(id);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Xóa thất bại");
    } finally {
      setBusy(false);
    }
  }

  return (
    <MemberPageShell title="THỰC ĐƠN CỦA TÔI" subtitle="Thực đơn đã lưu — do AI tạo hoặc tự soạn.">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/coach" className="text-xs uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]">
          ← Trợ lý AI
        </Link>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/coach/meal-plans/new"
            className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm font-semibold text-zinc-200 hover:border-[#da1f27]/40"
          >
            Tự tạo thực đơn
          </Link>
          <Link
            href="/coach"
            className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
          >
            Tạo bằng AI
          </Link>
        </div>
      </div>
      {error ? <p className="mb-4 text-sm text-[#ff8a90]">{error}</p> : null}
      {plans.length === 0 ? (
        <p className="text-sm text-zinc-500">
          Chưa có thực đơn nào. Tự tạo thực đơn của riêng bạn, hoặc để Trợ lý AI gợi ý rồi bấm Lưu.
        </p>
      ) : (
        <ul className="divide-y divide-white/8 rounded-xl border border-white/8 light:border-black/10">
          {plans.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
              <div>
                <Link href={`/coach/meal-plans/${p.id}`} className="font-display text-lg text-white light:text-zinc-900 hover:text-[#ff8a90]">
                  {p.title}
                </Link>
                <p className="text-xs text-zinc-500">
                  {Math.round(p.total_calories)} kcal · {p.meal_count} bữa
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/coach/meal-plans/${p.id}`}
                  className="rounded-md border border-white/12 light:border-black/10 px-3 py-1.5 text-xs text-zinc-300 light:text-zinc-600"
                >
                  Mở
                </Link>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onDelete(p.id)}
                  className="rounded-md border border-white/12 light:border-black/10 px-3 py-1.5 text-xs text-[#ff8a90] disabled:opacity-50"
                >
                  Xóa
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </MemberPageShell>
  );
}
