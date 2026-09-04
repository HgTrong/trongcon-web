"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import { useMyStatus } from "@/hooks/useMyStatus";
import {
  fetchGymMembershipPlans,
  fetchHighlightedGymMembershipPlans,
  type GymMembershipPlan,
} from "@/lib/gym-commerce-api";
import { daysLeft, formatDaysLeftLabel } from "@/lib/membership-format";
import { formatVND } from "@/lib/money";

const FALLBACK: GymMembershipPlan[] = [
  {
    id: 0,
    code: "1m-flex",
    name: "Gói 1 tháng linh hoạt",
    description: "Truy cập phòng tập · Lớp nhóm · Không ràng buộc dài hạn",
    price: 399000,
    currency: "VND",
    duration_months: 1,
    includes_classes: true,
    is_highlighted: false,
    is_active: true,
  },
  {
    id: 0,
    code: "6m-all",
    name: "Gói 6 tháng toàn hệ thống",
    description: "Tập mọi chi nhánh · Tiết kiệm hơn · Ưu đãi nổi bật",
    price: 1794000,
    currency: "VND",
    duration_months: 6,
    includes_classes: true,
    is_highlighted: true,
    is_active: true,
  },
  {
    id: 0,
    code: "1m-auto",
    name: "Gói 1 tháng tự động",
    description: "Gia hạn linh hoạt · Lớp nhóm · Phù hợp bắt đầu",
    price: 299000,
    currency: "VND",
    duration_months: 1,
    includes_classes: true,
    is_highlighted: false,
    is_active: true,
  },
];

function monthlyPrice(plan: GymMembershipPlan) {
  const months = Math.max(1, plan.duration_months || 1);
  return Math.round(Number(plan.price || 0) / months);
}

function featureLines(plan: GymMembershipPlan): string[] {
  const lines = [
    plan.includes_classes ? "Lớp nhóm miễn phí theo lịch" : "Vào sàn tập theo giờ mở cửa",
    plan.duration_months >= 6 ? "Tập toàn hệ thống (theo gói)" : "Linh hoạt theo tháng",
    "Không phí ẩn khi đăng ký online",
  ];
  if (plan.branch_name) lines.unshift(`Chi nhánh: ${plan.branch_name}`);
  return lines;
}

export default function MembershipPackagesSection() {
  const { user } = useAuth();
  const { loading: statusLoading, gym } = useMyStatus();
  const [plans, setPlans] = useState<GymMembershipPlan[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const highlighted = await fetchHighlightedGymMembershipPlans();
        let list = highlighted.data || [];
        if (list.length === 0) {
          const all = await fetchGymMembershipPlans();
          list = (all.data || []).filter((p) => p.is_active).slice(0, 3);
        } else {
          list = list.slice(0, 3);
        }
        if (!cancelled) setPlans(list.length > 0 ? list : FALLBACK);
      } catch {
        if (!cancelled) setPlans(FALLBACK);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const display = plans.length > 0 ? plans : FALLBACK;
  const mid = Math.min(1, display.length - 1);

  if (user && !statusLoading && gym) {
    const left = daysLeft(gym.end_date);
    return (
      <section id="membership" className="relative overflow-hidden border-t border-white/8 light:border-black/10 bg-[#0d0d0d] light:bg-[#f6f5f3]">
        <div className="relative mx-auto max-w-4xl px-4 py-14 sm:px-6">
          <div className="flex flex-col items-start gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.08] p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300/80">
                Bạn đang là hội viên
              </p>
              <p className="mt-1 font-display text-2xl text-white light:text-zinc-900">Hội viên TrongCon</p>
              <p className="mt-1 text-sm text-emerald-100/80">{formatDaysLeftLabel(left)}</p>
              {gym.plan_name ? (
                <p className="mt-0.5 text-xs text-emerald-200/50">Gia hạn gần nhất: {gym.plan_name}</p>
              ) : null}
            </div>
            <Link
              href="/membership"
              className="inline-flex shrink-0 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#0a0a0a] hover:bg-zinc-100"
            >
              Xem thẻ & QR check-in →
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="membership" className="relative overflow-hidden border-t border-white/8 bg-[#0d0d0d]">
      <div className="pointer-events-none absolute -left-20 top-20 h-56 w-56 rounded-full bg-[#da1f27]/12 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-10 h-48 w-48 rounded-full bg-[#da1f27]/8 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Hội viên</p>
          <h2 className="mt-2 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-5xl">
            HỘI VIÊN TRONGCON
          </h2>
          <p className="mt-3 text-sm text-zinc-400 light:text-zinc-600 sm:text-base">
            Chọn gói phù hợp — đăng ký online nhanh. Premium số dùng thử 7 ngày miễn phí sau khi tạo tài khoản.
          </p>
        </div>

        {!loaded ? (
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-white/5 light:bg-black/5" />
            ))}
          </div>
        ) : (
          <div className="mt-12 grid gap-5 md:grid-cols-3 md:items-stretch">
            {display.map((plan, i) => {
              const featured = plan.is_highlighted || i === mid;
              const perMonth = monthlyPrice(plan);
              return (
                <article
                  key={`${plan.code}-${plan.id}-${i}`}
                  className={`relative flex flex-col rounded-2xl border p-6 transition hover:-translate-y-1 ${
                    featured
                      ? "border-[#da1f27]/55 bg-gradient-to-b from-[#da1f27]/25 to-[#141414] light:to-white shadow-[0_20px_50px_rgba(218,31,39,0.22)] md:-mt-3 md:mb-3"
                      : i % 2 === 0
                        ? "border-white/10 light:border-black/10 bg-[#141414] light:bg-white"
                        : "border-[#da1f27]/25 bg-[#1a1010] light:bg-white"
                  }`}
                >
                  {featured ? (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#da1f27] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                      Nổi bật
                    </span>
                  ) : null}
                  <h3 className="font-display text-xl tracking-wide text-white light:text-zinc-900 sm:text-2xl">
                    {plan.name.toUpperCase()}
                  </h3>
                  <p className="mt-4">
                    <span className="font-display text-4xl text-white light:text-zinc-900">{formatVND(perMonth)}</span>
                    <span className="ml-2 text-sm text-zinc-500">/ tháng</span>
                  </p>
                  {plan.duration_months > 1 ? (
                    <p className="mt-1 text-xs text-zinc-500">
                      Tổng {formatVND(plan.price)} · {plan.duration_months} tháng
                    </p>
                  ) : null}
                  <ul className="mt-6 flex-1 space-y-2.5">
                    {featureLines(plan).map((f) => (
                      <li key={f} className="flex gap-2 text-sm text-zinc-300 light:text-zinc-600">
                        <span className="text-[#da1f27]">✓</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={plan.id > 0 ? `/membership?plan=${plan.id}` : "/membership"}
                    className={`mt-8 inline-flex justify-center rounded-md px-4 py-2.5 text-sm font-semibold transition ${
                      featured
                        ? "bg-white text-[#0a0a0a] hover:bg-zinc-100"
                        : "bg-[#da1f27] text-white hover:bg-[#e8353d]"
                    }`}
                  >
                    Tham gia ngay
                  </Link>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/premium"
            className="rounded-md border border-[#da1f27]/45 bg-[#da1f27]/10 px-5 py-2.5 text-sm font-semibold text-[#ff8a90] transition hover:bg-[#da1f27]/20"
          >
            Đăng ký trải nghiệm Premium 7 ngày
          </Link>
          <Link href="/membership" className="text-sm font-medium text-zinc-400 light:text-zinc-600 hover:text-white">
            Xem tất cả gói →
          </Link>
        </div>
      </div>
    </section>
  );
}
