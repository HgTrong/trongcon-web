"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/context/AuthProvider";
import {
  checkoutGymMembershipStripe,
  checkoutGymMembershipVNPay,
  fetchGymCheckInToken,
  fetchGymMembershipPlans,
  fetchMyGymMemberships,
  type GymMembershipPlan,
  type UserGymMembership,
} from "@/lib/gym-commerce-api";
import { ApiError } from "@/lib/api";
import { formatDaysLeftLabel } from "@/lib/membership-format";
import { formatVND } from "@/lib/money";

function MembershipBody() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<GymMembershipPlan[]>([]);
  const [mine, setMine] = useState<UserGymMembership[]>([]);
  const [active, setActive] = useState<UserGymMembership | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [qrToken, setQrToken] = useState<string | null>(null);
  const [qrExp, setQrExp] = useState(0);
  const [qrErr, setQrErr] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      fetchGymMembershipPlans(),
      fetchMyGymMemberships().catch(() => ({ data: [] as UserGymMembership[], active: null })),
    ])
      .then(([p, m]) => {
        setPlans((p.data || []).filter((x) => x.is_active));
        setMine(m.data || []);
        setActive(m.active || null);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Không tải được"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const refreshQR = useCallback(async () => {
    if (!active) return;
    setQrErr(null);
    try {
      const res = await fetchGymCheckInToken();
      setQrToken(res.token);
      setQrExp(Date.now() + (res.expires_in_sec || 60) * 1000);
    } catch (e) {
      setQrToken(null);
      setQrErr(e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Không tạo được mã QR");
    }
  }, [active]);

  useEffect(() => {
    if (!active) return;
    void refreshQR();
    const t = window.setInterval(() => void refreshQR(), 45000);
    return () => window.clearInterval(t);
  }, [active, refreshQR]);

  async function buyVNPay(planId: number) {
    setBusyKey(`vnpay-${planId}`);
    setError(null);
    try {
      const res = await checkoutGymMembershipVNPay(planId);
      const url = res.checkout_url || res.approve_url;
      if (!url) throw new Error("Thiếu URL thanh toán");
      window.location.href = url;
    } catch (e) {
      setError(e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Thanh toán thất bại");
      setBusyKey(null);
    }
  }

  async function buyStripe(planId: number) {
    setBusyKey(`stripe-${planId}`);
    setError(null);
    try {
      const res = await checkoutGymMembershipStripe(planId);
      const url = res.checkout_url || res.approve_url;
      if (!url) throw new Error("Thiếu URL thanh toán");
      window.location.href = url;
    } catch (e) {
      setError(e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Thanh toán thất bại");
      setBusyKey(null);
    }
  }

  const secLeft = qrExp ? Math.max(0, Math.ceil((qrExp - Date.now()) / 1000)) : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Thẻ phòng tập</p>
      <h1 className="mt-2 font-display text-4xl tracking-wide text-white light:text-zinc-900">HỘI VIÊN CLB</h1>
      <p className="mt-3 max-w-2xl text-sm text-zinc-400 light:text-zinc-600">
        Vào sàn + lớp nhóm (nếu gói có). Gói PT 1-1 mua riêng trên hồ sơ HLV. Thẻ active đồng thời mở Premium app
        theo thời hạn thẻ.
      </p>

      {active ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-4 text-sm text-emerald-100">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300/80">Thẻ của tôi</p>
            <p className="mt-1 text-lg font-semibold text-white light:text-zinc-900">Hội viên TrongCon</p>
            <p className="mt-1 text-emerald-200/90">
              {formatDaysLeftLabel(
                Math.ceil((new Date(active.end_date).getTime() - Date.now()) / (24 * 60 * 60 * 1000)),
              )}
              {" · "}Hiệu lực đến {new Date(active.end_date).toLocaleDateString("vi-VN")}
              {active.includes_classes === false ? " · Không gồm lớp nhóm" : " · Có lớp nhóm"}
            </p>
            {active.plan_name ? (
              <p className="mt-1 text-xs text-emerald-200/60">Gia hạn gần nhất: {active.plan_name}</p>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-3">
              <Link href="/classes" className="underline hover:text-white">
                Đặt lớp nhóm
              </Link>
              <a href="#plans" className="underline hover:text-white">
                Gia hạn / mua thêm
              </a>
            </div>
          </div>
          <div className="rounded-xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white px-4 py-4 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">QR check-in</p>
            {qrErr ? <p className="mt-2 text-xs text-[#ff8a90]">{qrErr}</p> : null}
            {qrToken ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=440x440&ecc=L&margin=8&data=${encodeURIComponent(qrToken)}`}
                  alt="QR check-in"
                  className="mx-auto mt-3 rounded-lg bg-white p-2"
                  width={260}
                  height={260}
                />
                <p className="mt-2 text-xs text-zinc-500">
                  Mã xoay ~{secLeft}s — để màn hình sáng tối đa, giữ cách camera lễ tân ~15-25cm cho đến khi quét được
                </p>
                <button
                  type="button"
                  onClick={() => void refreshQR()}
                  className="mt-2 text-xs text-[#ff8a90] hover:underline"
                >
                  Làm mới mã
                </button>
              </>
            ) : (
              <p className="mt-3 text-xs text-zinc-600">Đang tạo mã…</p>
            )}
          </div>
        </div>
      ) : null}

      {error ? <p className="mt-4 text-sm text-[#ff8a90]">{error}</p> : null}

      <div id="plans" className="mt-10 scroll-mt-24">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400 light:text-zinc-600">
          {active ? "Gia hạn / chọn gói" : "Chọn gói hội viên"}
        </h2>
        {loading ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {[1, 2].map((i) => (
              <div key={i} className="h-48 animate-pulse rounded-xl bg-white/5 light:bg-black/5" />
            ))}
          </div>
        ) : plans.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">Chưa có gói. Admin cần tạo gói thẻ hội viên.</p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan) => (
              <article key={plan.id} className="rounded-2xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white p-5">
                <h3 className="text-lg font-semibold text-white light:text-zinc-900">{plan.name}</h3>
                <p className="mt-1 text-xs text-zinc-500">
                  {plan.duration_months} tháng
                  {plan.branch_name ? ` · ${plan.branch_name}` : " · Mọi chi nhánh"}
                </p>
                {plan.description ? <p className="mt-3 text-sm text-zinc-400 light:text-zinc-600">{plan.description}</p> : null}
                <ul className="mt-4 space-y-1 text-sm text-zinc-300 light:text-zinc-600">
                  <li>✓ Vào sàn tập</li>
                  {plan.includes_classes ? <li>✓ Có lớp nhóm</li> : <li>· Không gồm lớp nhóm</li>}
                  <li>✓ Mở Premium app theo thời hạn thẻ</li>
                </ul>
                <p className="mt-5 font-display text-2xl text-white light:text-zinc-900">{formatVND(plan.price)}</p>
                <div className="mt-4 space-y-2">
                  <button
                    type="button"
                    disabled={busyKey !== null || !user}
                    onClick={() => void buyVNPay(plan.id)}
                    className="w-full rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
                  >
                    {busyKey === `vnpay-${plan.id}`
                      ? "Đang chuyển…"
                      : user
                        ? active
                          ? "Gia hạn VNPay"
                          : "Thanh toán VNPay"
                        : "Đăng nhập để mua"}
                  </button>
                  <button
                    type="button"
                    disabled={busyKey !== null || !user}
                    onClick={() => void buyStripe(plan.id)}
                    className="w-full rounded-md border border-white/14 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-white/30 disabled:opacity-50"
                  >
                    {busyKey === `stripe-${plan.id}` ? "Đang chuyển…" : "Thanh toán Stripe"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {mine.filter((m) => m.status !== "active").length > 0 ? (
        <div className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Lịch sử thẻ</h2>
          <ul className="mt-3 space-y-2">
            {mine
              .filter((m) => m.status !== "active")
              .slice(0, 5)
              .map((m) => (
                <li key={m.id} className="rounded-lg border border-white/8 light:border-black/10 bg-[#141414] light:bg-white px-4 py-2 text-sm text-zinc-400 light:text-zinc-600">
                  {m.plan_name || "Gói"} · {m.status} · hết {new Date(m.end_date).toLocaleDateString("vi-VN")}
                </li>
              ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-10 flex flex-wrap gap-3 text-sm">
        <Link href="/classes" className="text-[#ff8a90] hover:underline">
          Lịch lớp nhóm →
        </Link>
        <Link href="/trainers" className="text-zinc-500 hover:text-white">
          Tìm HLV
        </Link>
        <Link href="/premium" className="text-zinc-500 hover:text-white">
          Premium riêng
        </Link>
      </div>
    </div>
  );
}

export default function MembershipPage() {
  return (
    <RequireAuth>
      <MembershipBody />
    </RequireAuth>
  );
}
