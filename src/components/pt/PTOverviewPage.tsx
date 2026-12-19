"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useToast } from "@/context/ToastProvider";
import { listMyRoutines, listMyWorkouts } from "@/lib/train-api";
import { listMyMealPlans } from "@/lib/ai-api";
import {
  fetchMyContentFunnel,
  fetchMyPTPackagesStudio,
  fetchMyTodayActivity,
  fetchMyWorkingHours,
  fetchSoldPTPackages,
  markStudentsSeen,
  type ContentFunnel,
  type MyTodayActivity,
  type UserPTPackage,
} from "@/lib/gym-commerce-api";
import type { MyRoutine, MyWorkout } from "@/lib/train-types";
import type { MealPlan } from "@/lib/catalog-types";
import { CONTENT_TYPE_LABEL, EmptyNote, LoadingRows, StatCard, initialsOf } from "@/components/pt/studio-ui";

type ContentCounts = { total: number; published: number };

type Setup = { hasPackages: boolean; hasHours: boolean };

function studentName(p: UserPTPackage) {
  return p.student_name || p.student_email || `Học viên #${p.user_id ?? p.id}`;
}

function attentionReasons(p: UserPTPackage) {
  const out: string[] = [];
  const unread = Number(p.unread_count || 0);
  const pending = Number(p.pending_offers || 0);
  const left = p.session_left ?? p.session_total - p.session_used;
  if (unread > 0) out.push(`${unread} tin mới`);
  if (pending > 0) out.push(`${pending} chờ xử lý`);
  if (left <= 1) out.push(left <= 0 ? "Hết buổi" : "Còn 1 buổi");
  return out;
}

export default function PTOverviewPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState<ContentCounts>({ total: 0, published: 0 });
  const [sold, setSold] = useState<UserPTPackage[]>([]);
  const [today, setToday] = useState<MyTodayActivity | null>(null);
  const [funnel, setFunnel] = useState<ContentFunnel | null>(null);
  const [setup, setSetup] = useState<Setup>({ hasPackages: true, hasHours: true });
  const [markingSeen, setMarkingSeen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      listMyWorkouts({ limit: 100 }).catch(() => ({ data: [] as MyWorkout[] })),
      listMyRoutines({ limit: 100 }).catch(() => ({ data: [] as MyRoutine[] })),
      listMyMealPlans({ limit: 100 }).catch(() => ({ data: [] as MealPlan[] })),
      fetchSoldPTPackages({ status: "active", limit: 100 }).catch(() => ({ data: [] as UserPTPackage[] })),
      fetchMyTodayActivity().catch(() => null),
      fetchMyContentFunnel().catch(() => null),
      fetchMyPTPackagesStudio().catch(() => null),
      fetchMyWorkingHours().catch(() => null),
    ]).then(([w, r, m, s, t, f, pk, hours]) => {
      if (cancelled) return;
      const workouts = w.data || [];
      const routines = r.data || [];
      const meals = m.data || [];
      setContent({
        total: workouts.length + routines.length + meals.length,
        published:
          workouts.filter((x) => Boolean(x.is_public) || x.owner_user_id == null).length +
          routines.filter((x) => x.is_public).length +
          meals.filter((x) => x.is_public).length,
      });
      setSold(s.data || []);
      setToday(t);
      setFunnel(f);
      setSetup({
        hasPackages: pk ? (pk.data || []).length > 0 : true,
        hasHours: hours ? (hours.data || []).some((h) => h.is_active) : true,
      });
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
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

  const stats = useMemo(() => {
    const students = new Set(sold.map((p) => p.user_id ?? `pkg-${p.id}`)).size;
    const unread = sold.reduce((sum, p) => sum + Number(p.unread_count || 0), 0);
    const pending = sold.reduce((sum, p) => sum + Number(p.pending_offers || 0), 0);
    return { students, unread, pending };
  }, [sold]);

  const attention = useMemo(
    () =>
      sold
        .map((p) => ({ pkg: p, reasons: attentionReasons(p) }))
        .filter((x) => x.reasons.length > 0)
        .sort(
          (a, b) =>
            Number(b.pkg.unread_count || 0) - Number(a.pkg.unread_count || 0) ||
            Number(b.pkg.pending_offers || 0) - Number(a.pkg.pending_offers || 0),
        )
        .slice(0, 6),
    [sold],
  );

  const topContent = useMemo(
    () => (funnel ? [...funnel.items].sort((a, b) => b.views - a.views).slice(0, 5) : []),
    [funnel],
  );

  if (loading) return <LoadingRows count={5} />;

  const setupSteps = [
    { done: content.published > 0, label: "Đăng nội dung công khai đầu tiên", href: "/pt/content" },
    { done: setup.hasPackages, label: "Tạo gói tập 1-1 để học viên mua", href: "/pt/packages" },
    { done: setup.hasHours, label: "Mở giờ nhận khách để học viên tự đặt lịch", href: "/pt/schedule" },
  ];
  const setupLeft = setupSteps.filter((s) => !s.done).length;

  return (
    <div className="space-y-8">
      {today && today.unseen_count > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-5 py-4">
          <div>
            <p className="font-semibold text-amber-200">{today.unseen_count} học viên mới đăng ký chưa xem</p>
            <p className="mt-0.5 text-xs text-amber-200/70">
              {today.unseen_packages
                .slice(0, 3)
                .map((p) => p.student_name)
                .join(", ")}
              {today.unseen_count > 3 ? ` và ${today.unseen_count - 3} người khác` : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/pt/students"
              className="rounded-md bg-amber-500/20 px-3 py-2 text-xs font-semibold text-amber-100 hover:bg-amber-500/30"
            >
              Xem học viên
            </Link>
            <button
              type="button"
              disabled={markingSeen}
              onClick={dismissUnseen}
              className="rounded-md border border-amber-500/40 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/15 disabled:opacity-50"
            >
              {markingSeen ? "…" : "Đã xem"}
            </button>
          </div>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Học viên đang kèm" value={stats.students} hint="có gói còn hiệu lực" href="/pt/students" />
        <StatCard
          label="Tin nhắn chưa đọc"
          value={stats.unread}
          hint={stats.pending > 0 ? `${stats.pending} đề xuất buổi chờ xử lý` : "Không có đề xuất chờ"}
          href="/pt/students?filter=unread"
          highlight={stats.unread > 0}
        />
        <StatCard
          label="Nội dung đã đăng"
          value={
            <>
              {content.published}
              <span className="text-base text-zinc-500">/{content.total}</span>
            </>
          }
          hint="giáo án · buổi tập · thực đơn"
          href="/pt/content"
        />
        <StatCard
          label="Lượt xem nội dung"
          value={(funnel?.total_views ?? 0).toLocaleString("vi-VN")}
          hint={`${(funnel?.profile_visits ?? 0).toLocaleString("vi-VN")} lượt ghé hồ sơ`}
          href="/pt/content"
        />
      </div>

      {setupLeft > 0 ? (
        <section className="rounded-xl border border-[#da1f27]/25 bg-[#da1f27]/[0.06] p-5">
          <h2 className="font-display text-xl text-white light:text-zinc-900">Hoàn tất thiết lập Studio</h2>
          <p className="mt-1 text-sm text-zinc-500">Còn {setupLeft} bước để học viên tìm thấy và đặt lịch với bạn.</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-3">
            {setupSteps.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm transition ${
                    s.done
                      ? "border-emerald-500/25 text-zinc-500 line-through"
                      : "border-white/10 light:border-black/10 text-zinc-200 light:text-zinc-800 hover:border-[#da1f27]/45"
                  }`}
                >
                  <span className={s.done ? "text-emerald-400" : "text-[#ff8a90]"}>{s.done ? "✓" : "○"}</span>
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-white light:text-zinc-900">Học viên cần chú ý</h2>
              <p className="text-sm text-zinc-500">Tin nhắn mới, đề xuất buổi, gói sắp hết</p>
            </div>
            <Link href="/pt/students" className="text-sm font-medium text-[#da1f27] hover:underline">
              Tất cả →
            </Link>
          </div>
          {attention.length === 0 ? (
            <EmptyNote>Mọi thứ đã được xử lý. Không có học viên nào đang chờ bạn.</EmptyNote>
          ) : (
            <ul className="divide-y divide-white/8 light:divide-black/10 overflow-hidden rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white">
              {attention.map(({ pkg, reasons }) => {
                const name = studentName(pkg);
                const unread = Number(pkg.unread_count || 0);
                return (
                  <li key={pkg.id}>
                    <Link
                      href={`/packages/${pkg.id}${unread > 0 ? "#chat" : ""}`}
                      className="flex items-center gap-3 px-4 py-3 transition hover:bg-white/[0.03] light:hover:bg-black/[0.03]"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#da1f27]/20 text-xs font-semibold text-[#ff8a90]">
                        {initialsOf(name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white light:text-zinc-900">{name}</p>
                        <p className="truncate text-xs text-zinc-500">
                          {pkg.last_message || pkg.package_title || "Gói PT"}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap justify-end gap-1">
                        {reasons.map((r) => (
                          <span
                            key={r}
                            className="rounded-full bg-[#da1f27]/15 px-2 py-0.5 text-[10px] font-semibold text-[#ff8a90]"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-white light:text-zinc-900">Nội dung nổi bật</h2>
              <p className="text-sm text-zinc-500">Xem nhiều nhất trong nội dung bạn đã đăng</p>
            </div>
            <Link href="/pt/content" className="text-sm font-medium text-[#da1f27] hover:underline">
              Quản lý →
            </Link>
          </div>
          {topContent.length === 0 ? (
            <EmptyNote>Đăng nội dung công khai để bắt đầu có lượt xem và học viên tìm đến bạn.</EmptyNote>
          ) : (
            <ul className="divide-y divide-white/8 light:divide-black/10 overflow-hidden rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white">
              {topContent.map((it) => (
                <li
                  key={`${it.content_type}-${it.content_id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white light:text-zinc-900">{it.title || "(không có tiêu đề)"}</p>
                    <p className="text-[11px] text-zinc-500">
                      {CONTENT_TYPE_LABEL[it.content_type] || it.content_type}
                      {it.bookings_generated > 0 ? ` · ${it.bookings_generated} lượt đặt lịch` : ""}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-zinc-500">{it.views.toLocaleString("vi-VN")} lượt xem</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {today && today.today_packages.length > 0 ? (
        <section>
          <h2 className="font-display text-2xl text-white light:text-zinc-900">Đăng ký mới hôm nay</h2>
          <div className="mt-3 divide-y divide-white/8 light:divide-black/10 overflow-hidden rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white">
            {today.today_packages.map((p) => (
              <Link
                key={p.id}
                href={`/packages/${p.id}`}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm hover:bg-white/[0.03] light:hover:bg-black/[0.03]"
              >
                <div>
                  <span className="font-medium text-white light:text-zinc-900">{p.student_name}</span>
                  <span className="text-zinc-500"> · {p.package_title}</span>
                </div>
                <span className="text-xs text-zinc-500">
                  {new Date(p.created_at).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
