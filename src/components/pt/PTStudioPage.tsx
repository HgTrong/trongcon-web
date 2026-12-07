"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/context/AuthProvider";
import { useToast } from "@/context/ToastProvider";
import {
  listMyWorkouts,
  listMyRoutines,
  updateMyWorkout,
  updateMyRoutine,
  deleteMyWorkout,
  deleteMyRoutine,
} from "@/lib/train-api";
import { listMyMealPlans, updateMyMealPlan } from "@/lib/ai-api";
import {
  createMyPTPackage,
  deleteMyPTPackage,
  fetchMyContentFunnel,
  fetchMyPTEarnings,
  fetchMyPTPackagesStudio,
  fetchMyTodayActivity,
  fetchMyTrainerCalendar,
  fetchSoldPTPackages,
  markStudentsSeen,
  updateMyPTPackage,
  type CalendarDay,
  type ContentFunnel,
  type EarningsSummary,
  type MyTodayActivity,
  type PTPackage,
  type UserPTPackage,
} from "@/lib/gym-commerce-api";
import PTSchedulePanel from "@/components/pt/PTSchedulePanel";
import ShareContentModal from "@/components/pt/ShareContentModal";
import type { ShareContentType } from "@/lib/content-share-api";
import type { MyRoutine, MyWorkout } from "@/lib/train-types";
import type { MealPlan } from "@/lib/catalog-types";
import { displayName, isPTUser } from "@/lib/user-utils";

function PublishToggle({
  published,
  busy,
  onToggle,
}: {
  published: boolean;
  busy: boolean;
  onToggle: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => onToggle(!published)}
      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition disabled:opacity-50 ${
        published
          ? "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
          : "bg-white/5 light:bg-black/5 text-zinc-400 light:text-zinc-600 hover:bg-white/10 light:hover:bg-black/10"
      }`}
    >
      {busy ? "…" : published ? "Đã đăng" : "Đăng công khai"}
    </button>
  );
}

function StudioRow({
  title,
  meta,
  editHref,
  viewHref,
  imageUrl,
  published,
  busy,
  onToggle,
  onDelete,
  onEdit,
  onSharePrivate,
}: {
  title: string;
  meta: string;
  editHref?: string;
  viewHref?: string;
  imageUrl?: string | null;
  published: boolean;
  busy: boolean;
  onToggle: (next: boolean) => void;
  onDelete?: () => void;
  onEdit?: () => void;
  onSharePrivate?: () => void;
}) {
  const thumb = imageUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={imageUrl} alt="" className="h-full w-full object-cover" />
  ) : (
    <span className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-wide text-zinc-700">
      Chưa có ảnh
    </span>
  );

  return (
    <div className="flex items-center gap-3 overflow-hidden rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white">
      {editHref ? (
        <Link href={editHref} className="relative h-[4.5rem] w-24 shrink-0 self-stretch bg-[#0c0c0c] light:bg-zinc-100 sm:w-28">
          {thumb}
        </Link>
      ) : (
        <div className="relative h-[4.5rem] w-24 shrink-0 self-stretch bg-[#0c0c0c] light:bg-zinc-100 sm:w-28">{thumb}</div>
      )}
      <div className="min-w-0 flex-1 py-3 pr-1">
        {editHref ? (
          <Link href={editHref} className="block truncate font-semibold text-white light:text-zinc-900 hover:text-[#ff8a90]">
            {title}
          </Link>
        ) : (
          <p className="truncate font-semibold text-white light:text-zinc-900">{title}</p>
        )}
        <p className="mt-0.5 truncate text-xs text-zinc-600 light:text-zinc-500">{meta}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {onEdit ? (
            <button
              type="button"
              disabled={busy}
              onClick={onEdit}
              className="text-[11px] font-semibold uppercase tracking-wide text-[#ff8a90] hover:text-white disabled:opacity-50"
            >
              Sửa
            </button>
          ) : editHref ? (
            <Link href={editHref} className="text-[11px] font-semibold uppercase tracking-wide text-[#ff8a90] hover:text-white">
              Sửa
            </Link>
          ) : null}
          {viewHref ? (
            <Link href={viewHref} className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 hover:text-white light:hover:text-zinc-900">
              Xem công khai
            </Link>
          ) : null}
          {onSharePrivate ? (
            <button
              type="button"
              disabled={busy}
              onClick={onSharePrivate}
              className="text-[11px] font-semibold uppercase tracking-wide text-[#ff8a90] hover:text-white disabled:opacity-50"
            >
              Gửi riêng
            </button>
          ) : null}
          {onDelete ? (
            <button
              type="button"
              disabled={busy}
              onClick={onDelete}
              className="text-[11px] font-semibold uppercase tracking-wide text-zinc-600 light:text-zinc-500 hover:text-[#ff8a90] disabled:opacity-50"
            >
              Xóa
            </button>
          ) : null}
        </div>
      </div>
      <div className="shrink-0 pr-4">
        <PublishToggle published={published} busy={busy} onToggle={onToggle} />
      </div>
    </div>
  );
}

function Section({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle: string;
  action?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-white light:text-zinc-900">{title}</h2>
          <p className="text-sm text-zinc-500">{subtitle}</p>
        </div>
        {action ? (
          <Link
            href={action.href}
            className="shrink-0 rounded-md border border-white/12 light:border-black/10 px-3 py-2 text-xs font-semibold text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/40 hover:text-white light:hover:text-zinc-900"
          >
            {action.label}
          </Link>
        ) : null}
      </div>
      <div className="mt-4 grid gap-2">{children}</div>
    </section>
  );
}

const WEEKDAY_LABELS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

function startOfWeek(d: Date) {
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function fmtDMY(dateStr: string) {
  return `${dateStr.slice(8, 10)}/${dateStr.slice(5, 7)}`;
}

function slotColorCls(status: string) {
  switch (status) {
    case "booked":
      return "bg-[#da1f27]/70 text-white";
    case "blocked":
      return "bg-amber-600/50 text-white";
    case "available":
      return "bg-emerald-600/20 text-emerald-300";
    default:
      return "bg-white/[0.03] light:bg-black/[0.03] text-zinc-700 light:text-zinc-400";
  }
}

function PTCalendarPanel() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [days, setDays] = useState<CalendarDay[]>([]);
  const [range, setRange] = useState<{ from: string; to: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const monday = startOfWeek(new Date());
    monday.setDate(monday.getDate() + weekOffset * 7);
    const from = new Date(monday);
    const to = new Date(monday);
    to.setDate(to.getDate() + 7);
    setLoading(true);
    fetchMyTrainerCalendar(from.toISOString(), to.toISOString())
      .then((res) => {
        setDays(res.days);
        setRange({ from: res.from, to: res.to });
      })
      .catch(() => setDays([]))
      .finally(() => setLoading(false));
  }, [weekOffset]);

  const hourLabels = useMemo(() => {
    const set = new Set<string>();
    days.forEach((d) => d.slots.forEach((s) => set.add(`${s.hour}:${String(s.minute).padStart(2, "0")}`)));
    return Array.from(set).sort((a, b) => {
      const [ah, am] = a.split(":").map(Number);
      const [bh, bm] = b.split(":").map(Number);
      return ah * 60 + am - (bh * 60 + bm);
    });
  }, [days]);

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setWeekOffset((w) => w - 1)}
          className="rounded-md border border-white/12 light:border-black/10 px-2.5 py-1.5 text-xs text-zinc-300 light:text-zinc-600 hover:text-white light:hover:text-zinc-900"
        >
          ‹ Tuần trước
        </button>
        <span className="text-xs text-zinc-400 light:text-zinc-600">
          {range ? `${fmtDMY(range.from)} – ${fmtDMY(range.to)}` : ""}
        </span>
        <button
          type="button"
          onClick={() => setWeekOffset((w) => w + 1)}
          className="rounded-md border border-white/12 light:border-black/10 px-2.5 py-1.5 text-xs text-zinc-300 light:text-zinc-600 hover:text-white light:hover:text-zinc-900"
        >
          Tuần sau ›
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-600 light:text-zinc-500">Đang tải lịch…</p>
      ) : hourLabels.length === 0 ? (
        <p className="text-sm text-zinc-600 light:text-zinc-500">Chưa mở giờ làm việc cho tuần này.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/8 light:border-black/10">
          <table className="w-full min-w-[640px] border-collapse text-[11px]">
            <thead>
              <tr className="bg-[#111] light:bg-black/5">
                <th className="w-14 px-2 py-2 text-left font-medium text-zinc-500"> </th>
                {days.map((d) => (
                  <th key={d.date} className="px-2 py-2 text-center font-medium text-zinc-400 light:text-zinc-600">
                    {WEEKDAY_LABELS[new Date(`${d.date}T00:00:00`).getDay()]}
                    <div className="font-normal text-zinc-600 light:text-zinc-500">{fmtDMY(d.date)}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hourLabels.map((h) => (
                <tr key={h} className="border-t border-white/8 light:border-black/10">
                  <td className="px-2 py-1 text-zinc-500">{h}</td>
                  {days.map((d) => {
                    const slot = d.slots.find((s) => `${s.hour}:${String(s.minute).padStart(2, "0")}` === h);
                    return (
                      <td key={d.date + h} className="px-1 py-1">
                        <div
                          title={slot?.label || slot?.status || ""}
                          className={`truncate rounded px-1.5 py-1 text-center ${slot ? slotColorCls(slot.status) : ""}`}
                        >
                          {slot?.status === "booked" ? slot.label || "Đã đặt" : slot?.status === "blocked" ? "Đóng" : ""}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600/40" /> Còn trống
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#da1f27]/70" /> Đã đặt
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-amber-600/50" /> Đóng/Nghỉ
        </span>
      </div>
    </div>
  );
}

const CONTENT_TYPE_LABEL: Record<string, string> = {
  article: "Bài viết",
  workout: "Buổi tập",
  routine: "Giáo án",
  meal_plan: "Thực đơn",
};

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

function PTContentFunnelPanel() {
  const [data, setData] = useState<ContentFunnel | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyContentFunnel()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-zinc-600 light:text-zinc-500">Đang tải…</p>;
  if (!data) return <p className="text-sm text-zinc-600 light:text-zinc-500">Chưa có dữ liệu.</p>;

  const maxV = Math.max(data.total_views, 1);
  const topItems = [...data.items].sort((a, b) => b.views - a.views).slice(0, 5);

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Buổi tập", value: data.workouts },
          { label: "Giáo án", value: data.routines },
          { label: "Thực đơn", value: data.meal_plans },
          { label: "Bài viết", value: data.articles },
        ].map((c) => (
          <div
            key={c.label}
            className="rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white p-3 text-center"
          >
            <p className="font-display text-2xl text-white light:text-zinc-900">{c.value}</p>
            <p className="mt-0.5 text-[11px] uppercase tracking-wide text-zinc-500">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 space-y-4 rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white p-4">
        <FunnelBar label="Lượt xem nội dung" value={data.total_views} pct={100} color="bg-[#da1f27]" />
        <FunnelBar
          label="Lượt ghé hồ sơ"
          value={data.profile_visits}
          pct={(data.profile_visits / maxV) * 100}
          color="bg-amber-500"
        />
        <FunnelBar
          label="Đặt lịch từ nội dung"
          value={data.bookings_from_content}
          pct={(data.bookings_from_content / maxV) * 100}
          color="bg-emerald-500"
        />
        <div className="flex gap-4 pt-1 text-xs text-zinc-500">
          <span>{data.total_likes.toLocaleString("vi-VN")} lượt thích</span>
          <span>{data.total_saves.toLocaleString("vi-VN")} lượt lưu</span>
        </div>
      </div>

      {topItems.length > 0 ? (
        <div className="mt-5">
          <p className="mb-2 text-xs uppercase tracking-wide text-zinc-500">Nội dung nổi bật</p>
          <ul className="divide-y divide-white/8 light:divide-black/10 overflow-hidden rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white">
            {topItems.map((it) => (
              <li
                key={`${it.content_type}-${it.content_id}`}
                className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-white light:text-zinc-900">{it.title || "(không có tiêu đề)"}</p>
                  <p className="text-[11px] text-zinc-500">{CONTENT_TYPE_LABEL[it.content_type] || it.content_type}</p>
                </div>
                <span className="shrink-0 text-xs text-zinc-500">{it.views.toLocaleString("vi-VN")} lượt xem</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function StudioBody() {
  const toast = useToast();
  const [workouts, setWorkouts] = useState<MyWorkout[]>([]);
  const [routines, setRoutines] = useState<MyRoutine[]>([]);
  const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);
  const [packages, setPackages] = useState<PTPackage[]>([]);
  const [sold, setSold] = useState<UserPTPackage[]>([]);
  const [earnings, setEarnings] = useState<EarningsSummary | null>(null);
  const [today, setToday] = useState<MyTodayActivity | null>(null);
  const [markingSeen, setMarkingSeen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pkgTitle, setPkgTitle] = useState("");
  const [pkgSessions, setPkgSessions] = useState(8);
  const [pkgPrice, setPkgPrice] = useState(1_500_000);
  const [editingPkgId, setEditingPkgId] = useState<number | null>(null);
  const [shareTarget, setShareTarget] = useState<{ type: ShareContentType; id: number; title: string } | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      listMyWorkouts({ limit: 50 }),
      listMyRoutines({ limit: 50 }),
      listMyMealPlans({ limit: 50 }),
      fetchMyPTPackagesStudio().catch(() => ({ data: [] as PTPackage[] })),
      fetchSoldPTPackages({ status: "active", limit: 50 }).catch(() => ({ data: [] as UserPTPackage[] })),
      fetchMyPTEarnings().catch(() => null),
      fetchMyTodayActivity().catch(() => null),
    ])
      .then(([w, r, m, p, s, e, t]) => {
        setWorkouts(w.data || []);
        setRoutines(r.data || []);
        setMealPlans(m.data || []);
        setPackages(p.data || []);
        setSold(s.data || []);
        setEarnings(e);
        setToday(t);
      })
      .catch((err) => {
        setWorkouts([]);
        setRoutines([]);
        setMealPlans([]);
        setError(err instanceof Error ? err.message : "Không tải được nội dung studio");
      })
      .finally(() => setLoading(false));
  }, []);

  const dismissUnseen = useCallback(async () => {
    setMarkingSeen(true);
    try {
      await markStudentsSeen();
      setToday((prev) => (prev ? { ...prev, unseen_count: 0, unseen_packages: [] } : prev));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không cập nhật được");
    } finally {
      setMarkingSeen(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const t = window.setInterval(() => {
      fetchSoldPTPackages({ status: "active", limit: 50 })
        .then((s) => setSold(s.data || []))
        .catch(() => {});
    }, 12000);
    return () => window.clearInterval(t);
  }, []);

  const toggleWorkout = useCallback(async (w: MyWorkout, next: boolean) => {
    setBusyId(`w-${w.id}`);
    try {
      const updated = await updateMyWorkout(w.id, { is_public: next });
      setWorkouts((prev) => prev.map((x) => (x.id === w.id ? { ...x, ...updated } : x)));
      toast.success(next ? "Đã đăng buổi tập lên catalog" : "Đã ẩn buổi tập");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không cập nhật được buổi tập");
    } finally {
      setBusyId(null);
    }
  }, [toast]);

  const removeWorkout = useCallback(
    async (w: MyWorkout) => {
      if (!window.confirm(`Xóa “${w.title}”? Thao tác này không hoàn tác được.`)) return;
      setBusyId(`w-${w.id}`);
      try {
        await deleteMyWorkout(w.id);
        setWorkouts((prev) => prev.filter((x) => x.id !== w.id));
        toast.success("Đã xóa buổi tập");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Không xóa được buổi tập");
      } finally {
        setBusyId(null);
      }
    },
    [toast],
  );

  const toggleRoutine = useCallback(async (r: MyRoutine, next: boolean) => {
    setBusyId(`r-${r.id}`);
    try {
      await updateMyRoutine(r.id, { is_public: next });
      setRoutines((prev) => prev.map((x) => (x.id === r.id ? { ...x, is_public: next } : x)));
      toast.success(next ? "Đã đăng giáo án lên catalog" : "Đã ẩn giáo án");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không cập nhật được giáo án");
    } finally {
      setBusyId(null);
    }
  }, [toast]);

  const removeRoutine = useCallback(async (r: MyRoutine) => {
    if (!window.confirm(`Xóa “${r.title}”? Thao tác này không hoàn tác được.`)) return;
    setBusyId(`r-${r.id}`);
    try {
      await deleteMyRoutine(r.id);
      setRoutines((prev) => prev.filter((x) => x.id !== r.id));
      toast.success("Đã xóa giáo án");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không xóa được giáo án");
    } finally {
      setBusyId(null);
    }
  }, [toast]);

  const toggleMealPlan = useCallback(async (m: MealPlan, next: boolean) => {
    setBusyId(`m-${m.id}`);
    try {
      await updateMyMealPlan(m.id, { is_public: next });
      setMealPlans((prev) => prev.map((x) => (x.id === m.id ? { ...x, is_public: next } : x)));
      toast.success(next ? "Đã đăng thực đơn lên catalog" : "Đã ẩn thực đơn");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không cập nhật được thực đơn");
    } finally {
      setBusyId(null);
    }
  }, [toast]);

  const resetPackageForm = useCallback(() => {
    setEditingPkgId(null);
    setPkgTitle("");
    setPkgSessions(8);
    setPkgPrice(1_500_000);
  }, []);

  const startEditPackage = useCallback((p: PTPackage) => {
    setEditingPkgId(p.id);
    setPkgTitle(p.title);
    setPkgSessions(p.session_count);
    setPkgPrice(p.price);
    setError(null);
  }, []);

  const createPackage = useCallback(async () => {
    if (!pkgTitle.trim()) return;
    setBusyId("pkg-new");
    try {
      if (editingPkgId) {
        const updated = await updateMyPTPackage(editingPkgId, {
          title: pkgTitle.trim(),
          session_count: pkgSessions,
          price: pkgPrice,
        });
        setPackages((prev) => prev.map((x) => (x.id === editingPkgId ? { ...x, ...updated.package } : x)));
        resetPackageForm();
        toast.success("Đã lưu gói PT");
      } else {
        const res = await createMyPTPackage({
          title: pkgTitle.trim(),
          session_count: pkgSessions,
          price: pkgPrice,
          currency: "VND",
          valid_days: 90,
          is_public: true,
        });
        setPackages((prev) => [res.package, ...prev]);
        resetPackageForm();
        toast.success("Đã tạo gói PT mới");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : editingPkgId ? "Không cập nhật được gói" : "Không tạo được gói");
    } finally {
      setBusyId(null);
    }
  }, [pkgTitle, pkgSessions, pkgPrice, editingPkgId, resetPackageForm, toast]);

  const togglePackage = useCallback(async (p: PTPackage, next: boolean) => {
    setBusyId(`p-${p.id}`);
    try {
      const updated = await updateMyPTPackage(p.id, { is_public: next });
      setPackages((prev) => prev.map((x) => (x.id === p.id ? updated.package : x)));
      toast.success(next ? "Đã đăng gói lên catalog" : "Đã ẩn gói");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không cập nhật được gói");
    } finally {
      setBusyId(null);
    }
  }, [toast]);

  const removePackage = useCallback(
    async (p: PTPackage) => {
      if (!window.confirm(`Xóa “${p.title}”?`)) return;
      setBusyId(`p-${p.id}`);
      try {
        await deleteMyPTPackage(p.id);
        setPackages((prev) => prev.filter((x) => x.id !== p.id));
        if (editingPkgId === p.id) resetPackageForm();
        toast.success("Đã xóa gói");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Không xóa được gói");
      } finally {
        setBusyId(null);
      }
    },
    [editingPkgId, resetPackageForm, toast],
  );

  if (loading) {
    return (
      <div className="mt-8 grid gap-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl bg-white/5 light:bg-black/5" />
        ))}
      </div>
    );
  }

  const publishedCount =
    workouts.filter((w) => Boolean(w.is_public) || w.owner_user_id == null).length +
    routines.filter((r) => r.is_public).length +
    mealPlans.filter((m) => m.is_public).length;

  return (
    <>
      {error ? (
        <div className="mb-4 rounded-xl border border-[#da1f27]/30 bg-[#da1f27]/10 px-4 py-3 text-sm text-[#ff8a90]">
          {error}{" "}
          <button type="button" onClick={load} className="underline hover:text-white light:hover:text-zinc-900">
            Thử lại
          </button>
        </div>
      ) : null}

      {today && today.unseen_count > 0 ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-lg">
              🔔
            </span>
            <div>
              <p className="font-semibold text-amber-200">
                {today.unseen_count} học viên mới đăng ký chưa xem
              </p>
              <p className="mt-0.5 text-xs text-amber-200/70">
                {today.unseen_packages
                  .slice(0, 3)
                  .map((p) => p.student_name)
                  .join(", ")}
                {today.unseen_count > 3 ? ` và ${today.unseen_count - 3} người khác` : ""} — xem chi tiết bên dưới.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={markingSeen}
            onClick={dismissUnseen}
            className="shrink-0 rounded-md border border-amber-500/40 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/15 disabled:opacity-50"
          >
            {markingSeen ? "…" : "Đã xem"}
          </button>
        </div>
      ) : null}

      <div className="rounded-xl border border-[#da1f27]/20 bg-[#da1f27]/8 px-5 py-4">
        <p className="text-sm text-zinc-300 light:text-zinc-600">
          Bạn sở hữu nội dung này. Sửa bất cứ lúc nào, đăng lên catalog công khai để hội viên tìm thấy qua thẻ HLV,
          và theo dõi lượt xem trên các buổi tập đã đăng.
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          {publishedCount} mục đang hiển thị trên catalog.
        </p>
      </div>

      {today ? (
        <section className="mt-6">
          <h2 className="font-display text-2xl text-white light:text-zinc-900">Hoạt động hôm nay</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white px-5 py-4">
              <p className="text-xs uppercase tracking-wide text-zinc-500">Tiền vào hôm nay</p>
              <p className="mt-1 font-display text-2xl text-white light:text-zinc-900">
                {today.today_revenue.toLocaleString("vi-VN")}{" "}
                <span className="text-sm text-zinc-500">{today.currency}</span>
              </p>
            </div>
            <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white px-5 py-4">
              <p className="text-xs uppercase tracking-wide text-zinc-500">Hoa hồng hôm nay</p>
              <p className="mt-1 font-display text-2xl text-white light:text-zinc-900">
                {today.today_pt_earnings.toLocaleString("vi-VN")}{" "}
                <span className="text-sm text-zinc-500">{today.currency}</span>
              </p>
            </div>
            <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white px-5 py-4">
              <p className="text-xs uppercase tracking-wide text-zinc-500">Học viên đăng ký mới</p>
              <p className="mt-1 font-display text-2xl text-white light:text-zinc-900">{today.today_new_students}</p>
            </div>
          </div>
          {today.today_packages.length > 0 ? (
            <div className="mt-3 divide-y divide-white/8 light:divide-black/10 overflow-hidden rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white">
              {today.today_packages.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                  <div>
                    <span className="font-medium text-white light:text-zinc-900">{p.student_name}</span>
                    <span className="text-zinc-500"> · {p.package_title}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-zinc-500">
                    <span title="Giá gói học viên đã thanh toán cho phòng gym — không phải hoa hồng của bạn">
                      Giá gói: {p.price.toLocaleString("vi-VN")} {p.currency}
                    </span>
                    <span>{new Date(p.created_at).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-zinc-600 light:text-zinc-500">Chưa có học viên đăng ký mới hôm nay.</p>
          )}
        </section>
      ) : null}

      <Section
        title="Giáo án"
        subtitle="Kế hoạch nhiều ngày bạn quản lý"
        action={{ href: "/train/routines/new", label: "Tạo giáo án" }}
      >
        {routines.length === 0 ? (
          <p className="text-sm text-zinc-600 light:text-zinc-500">
            Chưa có giáo án. Tạo một kế hoạch nhiều ngày và đăng dưới tên của bạn.
          </p>
        ) : (
          routines.map((r) => (
            <StudioRow
              key={r.id}
              title={r.title}
              meta={`${r.workout_count} buổi tập · ${r.exercise_count} bài tập`}
              editHref={`/train/routines/${r.id}`}
              viewHref={r.is_public ? `/routines/${r.id}` : undefined}
              imageUrl={r.image_url}
              published={Boolean(r.is_public)}
              busy={busyId === `r-${r.id}`}
              onToggle={(next) => toggleRoutine(r, next)}
              onDelete={() => void removeRoutine(r)}
              onSharePrivate={() => setShareTarget({ type: "routine", id: r.id, title: r.title })}
            />
          ))
        )}
      </Section>

      <Section
        title="Buổi tập"
        subtitle="Buổi tập bạn soạn — đăng catalog · sửa · xóa · lượt xem"
        action={{ href: "/train/workouts/new", label: "Tạo buổi tập" }}
      >
        {workouts.length === 0 ? (
          <p className="text-sm text-zinc-600 light:text-zinc-500">
            Chưa có buổi tập. Tạo tại đây, hoặc nhờ admin gắn{" "}
            <span className="text-zinc-400 light:text-zinc-600">Người đăng</span> là tài khoản của bạn trên mẫu có sẵn.
          </p>
        ) : (
          workouts.map((w) => {
            const live = Boolean(w.is_public) || w.owner_user_id == null;
            const views = w.views ?? 0;
            return (
              <StudioRow
                key={w.id}
                title={w.title}
                meta={`${w.exercise_count} bài tập · ${w.total_sets} hiệp · ${views} lượt xem`}
                editHref={`/train/workouts/${w.id}`}
                viewHref={live ? `/workouts/${w.id}` : undefined}
                imageUrl={w.image_url}
                published={live}
                busy={busyId === `w-${w.id}`}
                onToggle={(next) => toggleWorkout(w, next)}
                onDelete={() => void removeWorkout(w)}
                onSharePrivate={() => setShareTarget({ type: "workout", id: w.id, title: w.title })}
              />
            );
          })
        )}
      </Section>

      <Section
        title="Thực đơn"
        subtitle="Thực đơn dinh dưỡng bạn quản lý"
        action={{ href: "/coach", label: "Tạo thực đơn" }}
      >
        {mealPlans.length === 0 ? (
          <p className="text-sm text-zinc-600 light:text-zinc-500">Chưa có thực đơn.</p>
        ) : (
          mealPlans.map((m) => (
            <StudioRow
              key={m.id}
              title={m.title}
              meta={`${m.meal_count} bữa · ${Math.round(m.total_calories)} kcal`}
              editHref={`/coach/meal-plans/${m.id}`}
              viewHref={m.is_public ? `/meal-plans/${m.id}` : undefined}
              published={Boolean(m.is_public)}
              busy={busyId === `m-${m.id}`}
              onToggle={(next) => toggleMealPlan(m, next)}
              onSharePrivate={() => setShareTarget({ type: "meal_plan", id: m.id, title: m.title })}
            />
          ))
        )}
      </Section>

      <Section
        title="Lịch nhận khách"
        subtitle="Mở giờ làm việc → hệ thống tạo slot → học viên tự đặt. Có thể đóng slot, tạm ngừng nhận mới, hoặc tạm dừng toàn bộ."
      >
        <PTSchedulePanel />
      </Section>

      <Section title="Lịch của tôi" subtitle="Xem theo tuần — slot còn trống, đã đặt, hoặc đã đóng">
        <PTCalendarPanel />
      </Section>

      <Section title="Phễu nội dung" subtitle="Nội dung bạn đăng công khai đang mang lại bao nhiêu lượt xem, lượt ghé hồ sơ và đặt lịch">
        <PTContentFunnelPanel />
      </Section>

      <Section title="Gói PT" subtitle="Gói buổi tập 1-1 — bạn tự đặt giá">
        <div className="mb-3 flex flex-wrap items-end gap-2 rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white p-3">
          <label className="text-xs text-zinc-500">
            Tên gói
            <input
              value={pkgTitle}
              onChange={(e) => setPkgTitle(e.target.value)}
              className="mt-1 block w-40 rounded border border-white/10 light:border-black/10 bg-black/40 light:bg-black/5 px-2 py-1.5 text-sm text-white light:text-zinc-900"
              placeholder="8 buổi sức mạnh"
            />
          </label>
          <label className="text-xs text-zinc-500">
            Số buổi
            <input
              type="number"
              min={1}
              value={pkgSessions}
              onChange={(e) => setPkgSessions(Number(e.target.value) || 1)}
              className="mt-1 block w-20 rounded border border-white/10 light:border-black/10 bg-black/40 light:bg-black/5 px-2 py-1.5 text-sm text-white light:text-zinc-900"
            />
          </label>
          <label className="text-xs text-zinc-500">
            Giá (VND)
            <input
              type="number"
              min={0}
              value={pkgPrice}
              onChange={(e) => setPkgPrice(Number(e.target.value) || 0)}
              className="mt-1 block w-32 rounded border border-white/10 light:border-black/10 bg-black/40 light:bg-black/5 px-2 py-1.5 text-sm text-white light:text-zinc-900"
            />
          </label>
          <button
            type="button"
            disabled={busyId === "pkg-new"}
            onClick={() => void createPackage()}
            className="rounded-md bg-[#da1f27] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            {editingPkgId ? "Lưu" : "Thêm gói"}
          </button>
          {editingPkgId ? (
            <button
              type="button"
              disabled={busyId === "pkg-new"}
              onClick={resetPackageForm}
              className="rounded-md border border-white/12 light:border-black/10 px-3 py-2 text-xs font-semibold text-zinc-400 light:text-zinc-600 hover:text-white light:hover:text-zinc-900 disabled:opacity-50"
            >
              Hủy
            </button>
          ) : null}
        </div>
        {packages.length === 0 ? (
          <p className="text-sm text-zinc-600 light:text-zinc-500">Chưa có gói. Tạo gói để hội viên mua buổi tập 1-1.</p>
        ) : (
          packages.map((p) => (
            <StudioRow
              key={p.id}
              title={p.title}
              meta={`${p.session_count} buổi · ${Number(p.price || 0).toLocaleString("vi-VN")} ₫`}
              published={Boolean(p.is_public)}
              busy={busyId === `p-${p.id}`}
              onToggle={(next) => void togglePackage(p, next)}
              onEdit={() => startEditPackage(p)}
              onDelete={() => void removePackage(p)}
            />
          ))
        )}
      </Section>

      <Section
        title="Học viên"
        subtitle="Gói đã bán còn hiệu lực — chat, nhận lịch, hoàn thành buổi kèm bằng chứng"
      >
        {sold.length === 0 ? (
          <p className="text-sm text-zinc-600 light:text-zinc-500">
            Chưa có gói đã bán. Khi hội viên mua gói, họ sẽ hiện ở đây.
          </p>
        ) : (
          sold.map((p) => {
            const name = p.student_name || p.student_email || `Học viên #${p.user_id}`;
            const unread = Number(p.unread_count || 0);
            const pending = Number(p.pending_offers || 0);
            const pct = p.session_total ? Math.min(100, (p.session_used / p.session_total) * 100) : 0;
            const parts = name.trim().split(/\s+/).filter(Boolean);
            const avatar =
              parts.length >= 2
                ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
                : name.slice(0, 2).toUpperCase();
            return (
              <Link
                key={p.id}
                href={`/packages/${p.id}${unread > 0 ? "#chat" : ""}`}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition ${
                  unread > 0
                    ? "border-[#da1f27]/40 bg-[#da1f27]/[0.06] hover:border-[#da1f27]/60"
                    : "border-white/8 light:border-black/10 bg-[#141414] light:bg-white hover:border-[#da1f27]/40"
                }`}
              >
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#da1f27]/20 text-xs font-semibold text-[#ff8a90]">
                  {avatar}
                  {unread > 0 ? (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#da1f27] px-1 text-[10px] font-bold text-white">
                      {unread > 99 ? "99+" : unread}
                    </span>
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-semibold text-white light:text-zinc-900">{name}</p>
                    {pending > 0 ? (
                      <span className="rounded-full bg-white/10 light:bg-black/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-300 light:text-zinc-600">
                        {pending} chờ xử lý
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-zinc-500">
                    {p.package_title || "Gói PT"} · {p.session_used}/{p.session_total} buổi
                  </p>
                  {p.last_message ? (
                    <p className={`mt-1 truncate text-xs ${unread > 0 ? "font-medium text-zinc-200 light:text-zinc-900" : "text-zinc-500"}`}>
                      {p.last_message}
                    </p>
                  ) : (
                    <p className="mt-1 text-xs text-zinc-600 light:text-zinc-500">Chưa có tin nhắn</p>
                  )}
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10 light:bg-black/10">
                    <div className="h-full rounded-full bg-[#da1f27]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-[#ff8a90]">
                  {unread > 0 ? "Trả lời" : "Mở"}
                </span>
              </Link>
            );
          })
        )}
      </Section>

      <Section title="Thu nhập" subtitle="Phần chia của bạn từ gói PT đã bán (đối soát tại phòng tập)">
        <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white px-5 py-4">
          <p className="text-sm text-zinc-400 light:text-zinc-600">Tổng đã ghi nhận</p>
          <p className="mt-1 font-display text-3xl text-white light:text-zinc-900">
            {(earnings?.total_pt_amount ?? 0).toLocaleString("vi-VN")}{" "}
            <span className="text-sm text-zinc-500">{earnings?.currency || "VND"}</span>
          </p>
          {(earnings?.data?.length ?? 0) > 0 ? (
            <ul className="mt-4 space-y-2 border-t border-white/8 light:border-black/10 pt-3">
              {earnings!.data.slice(0, 8).map((row) => (
                <li key={row.id} className="flex justify-between gap-3 text-xs text-zinc-500">
                  <span>{new Date(row.created_at).toLocaleString("vi-VN")}</span>
                  <span className="text-zinc-300 light:text-zinc-600">
                    +{row.pt_amount.toLocaleString("vi-VN")} ({row.pt_percent}%)
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-zinc-600 light:text-zinc-500">Chưa có doanh số.</p>
          )}
        </div>
      </Section>

      {shareTarget ? (
        <ShareContentModal
          contentType={shareTarget.type}
          contentId={shareTarget.id}
          contentTitle={shareTarget.title}
          onClose={() => setShareTarget(null)}
        />
      ) : null}
    </>
  );
}

export default function PTStudioPage() {
  const { user } = useAuth();
  const isPT = isPTUser(user);

  return (
    <RequireAuth>
      <div className="relative overflow-hidden border-b border-[#da1f27]/20 bg-gradient-to-b from-[#da1f27]/10 to-transparent">
        <div className="pointer-events-none absolute -right-16 top-0 h-48 w-48 rounded-full bg-[#da1f27]/15 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#da1f27]">Khu vực HLV</p>
              <h1 className="mt-2 font-display text-4xl tracking-wide text-white light:text-zinc-900 sm:text-5xl">
                STUDIO PT
              </h1>
              <p className="mt-2 max-w-xl text-sm text-zinc-400 light:text-zinc-600">
                {isPT
                  ? `${user ? `Xin chào, ${displayName(user)} — ` : ""}tạo buổi tập & giáo án, rồi đăng lên catalog công khai dưới thẻ HLV của bạn.`
                  : "Khu vực dành riêng cho huấn luyện viên của phòng tập."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {isPT ? (
                <>
                  <Link
                    href="/train/workouts/new"
                    className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
                  >
                    Buổi tập mới
                  </Link>
                  <Link
                    href="/train/routines/new"
                    className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/40"
                  >
                    Giáo án mới
                  </Link>
                </>
              ) : null}
              <Link href="/trainers" className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600">
                Danh sách HLV
              </Link>
              <Link href="/" className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm text-zinc-500">
                ← Trang chủ
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {isPT ? (
          <StudioBody />
        ) : (
          <div className="rounded-xl border border-white/10 light:border-black/10 bg-white/[0.02] light:bg-black/5 px-6 py-16 text-center">
            <p className="text-sm text-zinc-400 light:text-zinc-600">
              Studio PT dành cho HLV phòng tập. Liên hệ admin để tạo hồ sơ trainer.
            </p>
            <Link href="/member" className="mt-4 inline-block text-sm text-[#da1f27] hover:underline">
              ← Về khu vực hội viên
            </Link>
          </div>
        )}
      </div>
    </RequireAuth>
  );
}
