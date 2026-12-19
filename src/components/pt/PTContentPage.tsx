"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useToast } from "@/context/ToastProvider";
import {
  deleteMyRoutine,
  deleteMyWorkout,
  listMyRoutines,
  listMyWorkouts,
  updateMyRoutine,
  updateMyWorkout,
} from "@/lib/train-api";
import { deleteMyMealPlan, listMyMealPlans, updateMyMealPlan } from "@/lib/ai-api";
import { fetchMyContentFunnel, type ContentFunnel } from "@/lib/gym-commerce-api";
import type { ShareContentType } from "@/lib/content-share-api";
import type { MyRoutine, MyWorkout } from "@/lib/train-types";
import type { MealPlan } from "@/lib/catalog-types";
import ShareContentModal from "@/components/pt/ShareContentModal";
import { CONTENT_TYPE_LABEL, Chip, EmptyNote, LoadingRows, StudioRow } from "@/components/pt/studio-ui";

type TypeFilter = "all" | ShareContentType;
type StatusFilter = "all" | "published" | "draft";

type ContentItem = {
  key: string;
  type: ShareContentType;
  id: number;
  title: string;
  meta: string;
  imageUrl?: string;
  published: boolean;
  editHref: string;
  viewHref: string;
};

const TYPE_ORDER: ShareContentType[] = ["routine", "workout", "meal_plan"];

const CREATE_LINKS = [
  { href: "/train/routines/new", label: "Giáo án mới" },
  { href: "/train/workouts/new", label: "Buổi tập mới" },
  { href: "/coach/meal-plans/new", label: "Thực đơn mới" },
  { href: "/coach", label: "Nhờ trợ lý AI gợi ý" },
];

function workoutLive(w: MyWorkout) {
  // Catalog items an admin assigned to this PT have no owner and are always live.
  return Boolean(w.is_public) || w.owner_user_id == null;
}

function FunnelBar({ label, value, pct, color }: { label: string; value: number; pct: number; color: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-zinc-400 light:text-zinc-600">{label}</span>
        <span className="font-display text-lg tabular-nums text-white light:text-zinc-900">
          {value.toLocaleString("vi-VN")}
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/8 light:bg-black/8">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(pct, value > 0 ? 4 : 0)}%` }} />
      </div>
    </div>
  );
}

export default function PTContentPage() {
  const toast = useToast();
  const [workouts, setWorkouts] = useState<MyWorkout[]>([]);
  const [routines, setRoutines] = useState<MyRoutine[]>([]);
  const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);
  const [funnel, setFunnel] = useState<ContentFunnel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [shareTarget, setShareTarget] = useState<{ type: ShareContentType; id: number; title: string } | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      listMyWorkouts({ limit: 100 }),
      listMyRoutines({ limit: 100 }),
      listMyMealPlans({ limit: 100 }),
      fetchMyContentFunnel().catch(() => null),
    ])
      .then(([w, r, m, f]) => {
        setWorkouts(w.data || []);
        setRoutines(r.data || []);
        setMealPlans(m.data || []);
        setFunnel(f);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Không tải được nội dung"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const viewsByKey = useMemo(() => {
    const map = new Map<string, number>();
    funnel?.items.forEach((it) => map.set(`${it.content_type}-${it.content_id}`, it.views));
    return map;
  }, [funnel]);

  const items = useMemo<ContentItem[]>(() => {
    const views = (type: string, id: number, fallback = 0) => viewsByKey.get(`${type}-${id}`) ?? fallback;
    const byType: Record<ShareContentType, ContentItem[]> = {
      routine: routines.map((r) => ({
        key: `routine-${r.id}`,
        type: "routine",
        id: r.id,
        title: r.title,
        meta: `${r.workout_count} buổi tập · ${r.exercise_count} bài tập · ${views("routine", r.id)} lượt xem`,
        imageUrl: r.image_url,
        published: Boolean(r.is_public),
        editHref: `/train/routines/${r.id}`,
        viewHref: `/routines/${r.id}`,
      })),
      workout: workouts.map((w) => ({
        key: `workout-${w.id}`,
        type: "workout",
        id: w.id,
        title: w.title,
        meta: `${w.exercise_count} bài tập · ${w.total_sets} hiệp · ${views("workout", w.id, w.views ?? 0)} lượt xem`,
        imageUrl: w.image_url,
        published: workoutLive(w),
        editHref: `/train/workouts/${w.id}`,
        viewHref: `/workouts/${w.id}`,
      })),
      meal_plan: mealPlans.map((m) => ({
        key: `meal_plan-${m.id}`,
        type: "meal_plan",
        id: m.id,
        title: m.title,
        meta: `${m.meal_count} bữa · ${Math.round(m.total_calories)} kcal · ${views("meal_plan", m.id, m.views ?? 0)} lượt xem`,
        published: Boolean(m.is_public),
        editHref: `/coach/meal-plans/${m.id}`,
        viewHref: `/meal-plans/${m.id}`,
      })),
    };
    return TYPE_ORDER.flatMap((t) => byType[t]);
  }, [routines, workouts, mealPlans, viewsByKey]);

  const counts = useMemo(() => {
    const c = { all: items.length, routine: 0, workout: 0, meal_plan: 0, published: 0, draft: 0 };
    items.forEach((it) => {
      c[it.type] += 1;
      if (it.published) c.published += 1;
      else c.draft += 1;
    });
    return c;
  }, [items]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (it) =>
        (typeFilter === "all" || it.type === typeFilter) &&
        (statusFilter === "all" || (statusFilter === "published" ? it.published : !it.published)) &&
        (!q || it.title.toLowerCase().includes(q)),
    );
  }, [items, typeFilter, statusFilter, query]);

  const togglePublish = useCallback(
    async (it: ContentItem, next: boolean) => {
      setBusyKey(it.key);
      try {
        if (it.type === "workout") {
          const updated = await updateMyWorkout(it.id, { is_public: next });
          setWorkouts((prev) => prev.map((x) => (x.id === it.id ? { ...x, ...updated } : x)));
        } else if (it.type === "routine") {
          await updateMyRoutine(it.id, { is_public: next });
          setRoutines((prev) => prev.map((x) => (x.id === it.id ? { ...x, is_public: next } : x)));
        } else {
          await updateMyMealPlan(it.id, { is_public: next });
          setMealPlans((prev) => prev.map((x) => (x.id === it.id ? { ...x, is_public: next } : x)));
        }
        const label = CONTENT_TYPE_LABEL[it.type].toLowerCase();
        toast.success(next ? `Đã đăng ${label} lên thư viện công khai` : `Đã ẩn ${label}`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Không cập nhật được");
      } finally {
        setBusyKey(null);
      }
    },
    [toast],
  );

  const remove = useCallback(
    async (it: ContentItem) => {
      if (!window.confirm(`Xóa “${it.title}”? Thao tác này không hoàn tác được.`)) return;
      setBusyKey(it.key);
      try {
        if (it.type === "workout") {
          await deleteMyWorkout(it.id);
          setWorkouts((prev) => prev.filter((x) => x.id !== it.id));
        } else if (it.type === "routine") {
          await deleteMyRoutine(it.id);
          setRoutines((prev) => prev.filter((x) => x.id !== it.id));
        } else {
          await deleteMyMealPlan(it.id);
          setMealPlans((prev) => prev.filter((x) => x.id !== it.id));
        }
        toast.success(`Đã xóa ${CONTENT_TYPE_LABEL[it.type].toLowerCase()}`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Không xóa được");
      } finally {
        setBusyKey(null);
      }
    },
    [toast],
  );

  if (loading) return <LoadingRows count={6} />;

  const maxViews = Math.max(funnel?.total_views ?? 0, 1);

  return (
    <div className="space-y-8">
      {error ? (
        <div className="rounded-xl border border-[#da1f27]/30 bg-[#da1f27]/10 px-4 py-3 text-sm text-[#ff8a90]">
          {error}{" "}
          <button type="button" onClick={load} className="underline hover:text-white light:hover:text-zinc-900">
            Thử lại
          </button>
        </div>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white p-5">
          <h2 className="font-display text-xl text-white light:text-zinc-900">Hiệu quả nội dung</h2>
          <p className="text-xs text-zinc-500">Nội dung công khai kéo người xem → ghé hồ sơ → đặt lịch với bạn.</p>
          <div className="mt-4 space-y-4">
            <FunnelBar label="Lượt xem nội dung" value={funnel?.total_views ?? 0} pct={100} color="bg-[#da1f27]" />
            <FunnelBar
              label="Lượt ghé hồ sơ"
              value={funnel?.profile_visits ?? 0}
              pct={((funnel?.profile_visits ?? 0) / maxViews) * 100}
              color="bg-amber-500"
            />
            <FunnelBar
              label="Đặt lịch từ nội dung"
              value={funnel?.bookings_from_content ?? 0}
              pct={((funnel?.bookings_from_content ?? 0) / maxViews) * 100}
              color="bg-emerald-500"
            />
          </div>
          <div className="mt-4 flex gap-4 text-xs text-zinc-500">
            <span>{(funnel?.total_likes ?? 0).toLocaleString("vi-VN")} lượt thích</span>
            <span>{(funnel?.total_saves ?? 0).toLocaleString("vi-VN")} lượt lưu</span>
          </div>
        </div>

        <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white p-5">
          <h2 className="font-display text-xl text-white light:text-zinc-900">Tạo nội dung</h2>
          <div className="mt-3 grid gap-2">
            {CREATE_LINKS.map((l, i) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                  i === 0
                    ? "bg-[#da1f27] text-white hover:bg-[#e8353d]"
                    : "border border-white/12 light:border-black/10 text-zinc-300 light:text-zinc-700 hover:border-[#da1f27]/40"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>
          <p className="mt-3 text-xs text-zinc-500">
            {counts.published} mục đang công khai · {counts.draft} bản nháp
          </p>
        </div>
      </section>

      <section>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <Chip value="all" active={typeFilter === "all"} onSelect={setTypeFilter}>
              Tất cả ({counts.all})
            </Chip>
            {TYPE_ORDER.map((t) => (
              <Chip key={t} value={t} active={typeFilter === t} onSelect={setTypeFilter}>
                {CONTENT_TYPE_LABEL[t]} ({counts[t]})
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="rounded-md border border-white/12 light:border-black/10 bg-[#141414] light:bg-white px-3 py-2 text-sm text-zinc-200 light:text-zinc-800"
              aria-label="Lọc trạng thái"
            >
              <option value="all">Mọi trạng thái</option>
              <option value="published">Đang công khai</option>
              <option value="draft">Bản nháp</option>
            </select>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm theo tên…"
              className="w-48 rounded-md border border-white/12 light:border-black/10 bg-[#141414] light:bg-white px-3 py-2 text-sm text-white light:text-zinc-900 placeholder:text-zinc-600"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-2">
          {items.length === 0 ? (
            <EmptyNote>
              Bạn chưa có nội dung nào. Tạo giáo án, buổi tập hoặc thực đơn rồi đăng công khai để học viên tìm thấy
              bạn — hoặc gửi riêng cho học viên đang kèm.
            </EmptyNote>
          ) : visible.length === 0 ? (
            <EmptyNote>Không có nội dung khớp bộ lọc.</EmptyNote>
          ) : (
            visible.map((it) => (
              <StudioRow
                key={it.key}
                badge={CONTENT_TYPE_LABEL[it.type]}
                title={it.title}
                meta={it.meta}
                editHref={it.editHref}
                viewHref={it.published ? it.viewHref : undefined}
                imageUrl={it.imageUrl}
                published={it.published}
                busy={busyKey === it.key}
                onToggle={(next) => void togglePublish(it, next)}
                onDelete={() => void remove(it)}
                onSharePrivate={() => setShareTarget({ type: it.type, id: it.id, title: it.title })}
              />
            ))
          )}
        </div>
      </section>

      {shareTarget ? (
        <ShareContentModal
          contentType={shareTarget.type}
          contentId={shareTarget.id}
          contentTitle={shareTarget.title}
          onClose={() => setShareTarget(null)}
        />
      ) : null}
    </div>
  );
}
