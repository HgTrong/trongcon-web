"use client";

import { useCallback, useEffect, useState } from "react";
import { listMyRoutines, listMyWorkouts } from "@/lib/train-api";
import { listMyMealPlans } from "@/lib/ai-api";
import { shareContent, type ShareContentType } from "@/lib/content-share-api";
import { friendlyApiMessage } from "@/lib/api";
import { useToast } from "@/context/ToastProvider";
import type { MyRoutine, MyWorkout } from "@/lib/train-types";
import type { MealPlan } from "@/lib/catalog-types";

type ContentItem = { id: number; title: string; meta: string };

const TABS: { key: ShareContentType; label: string }[] = [
  { key: "workout", label: "Buổi tập" },
  { key: "routine", label: "Giáo án" },
  { key: "meal_plan", label: "Thực đơn" },
];

export default function SendContentPanel({
  studentUserId,
  studentName,
}: {
  studentUserId: number;
  studentName?: string;
}) {
  const toast = useToast();
  const [tab, setTab] = useState<ShareContentType>("workout");
  const [items, setItems] = useState<Record<ShareContentType, ContentItem[]>>({
    workout: [],
    routine: [],
    meal_plan: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sendingId, setSendingId] = useState<number | null>(null);
  const [sentIds, setSentIds] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [w, r, m] = await Promise.all([
        listMyWorkouts({ limit: 100 }),
        listMyRoutines({ limit: 100 }),
        listMyMealPlans({ limit: 100 }),
      ]);
      setItems({
        workout: (w.data || []).map((x: MyWorkout) => ({
          id: x.id,
          title: x.title,
          meta: `${x.exercise_count} bài tập · ${x.total_sets} hiệp`,
        })),
        routine: (r.data || []).map((x: MyRoutine) => ({
          id: x.id,
          title: x.title,
          meta: `${x.workout_count} buổi tập`,
        })),
        meal_plan: (m.data || []).map((x: MealPlan) => ({
          id: x.id,
          title: x.title,
          meta: `${x.meal_count} bữa · ${Math.round(x.total_calories)} kcal`,
        })),
      });
    } catch (e) {
      setError(friendlyApiMessage(e, "Không tải được nội dung của bạn"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function send(item: ContentItem) {
    setSendingId(item.id);
    try {
      await shareContent(tab, item.id, studentUserId);
      setSentIds((prev) => new Set(prev).add(`${tab}-${item.id}`));
      toast.success(`Đã gửi "${item.title}" cho ${studentName || "học viên"}`);
    } catch (e) {
      toast.error(friendlyApiMessage(e, "Không gửi được — học viên cần đang có gói active với bạn"));
    } finally {
      setSendingId(null);
    }
  }

  const list = items[tab];

  return (
    <section className="mt-6 rounded-2xl border border-[#da1f27]/20 bg-[#141414] light:bg-white p-5">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-[#ff8a90]">Gửi tài liệu riêng</h2>
      <p className="mt-1 text-xs text-zinc-500">
        Chọn một buổi tập, giáo án hoặc thực đơn của bạn để gửi riêng cho {studentName || "học viên này"} — chỉ họ
        xem được, không hiển thị trên catalog công khai.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              tab === t.key
                ? "bg-[#da1f27] text-white"
                : "border border-white/12 light:border-black/10 text-zinc-400 light:text-zinc-600 hover:border-[#da1f27]/40"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error ? <p className="mt-3 text-sm text-[#ff8a90]">{error}</p> : null}

      {loading ? (
        <div className="mt-4 space-y-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-lg bg-white/5 light:bg-black/5" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-600 light:text-zinc-500">
          Bạn chưa có {TABS.find((t) => t.key === tab)?.label.toLowerCase()} nào. Tạo trong Studio PT trước nhé.
        </p>
      ) : (
        <div className="mt-4 space-y-2">
          {list.map((item) => {
            const key = `${tab}-${item.id}`;
            const sent = sentIds.has(key);
            const busy = sendingId === item.id;
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-white/8 light:border-black/10 bg-[#1a1a1a] light:bg-zinc-50 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white light:text-zinc-900">{item.title}</p>
                  <p className="truncate text-xs text-zinc-500">{item.meta}</p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void send(item)}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                    sent
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-[#da1f27] text-white hover:bg-[#e8353d]"
                  }`}
                >
                  {busy ? "…" : sent ? "Đã gửi ✓" : "Gửi"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
