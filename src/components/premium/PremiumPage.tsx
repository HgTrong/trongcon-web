"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import {
  checkoutPremiumStripe,
  checkoutPremiumVNPay,
  fetchSubscriptionPlans,
  type SubscriptionPlan,
} from "@/lib/subscription-api";
import { hasPremiumAccess, isPTUser } from "@/lib/user-utils";
import RequireAuth from "@/components/auth/RequireAuth";
import { formatVND } from "@/lib/money";

function PremiumBody() {
  const { user, refreshProfile } = useAuth();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSubscriptionPlans()
      .then((res) => setPlans(res.data || []))
      .catch(() => setError("Không tải được các gói"))
      .finally(() => setLoading(false));
  }, []);

  const buyVNPay = useCallback(async (planId: number) => {
    setBusyKey(`vnpay-${planId}`);
    setError(null);
    try {
      const res = await checkoutPremiumVNPay(planId);
      const url = res.checkout_url || res.approve_url;
      if (url) {
        window.location.href = url;
        return;
      }
      setError("Thiếu URL thanh toán VNPay");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Thanh toán VNPay thất bại");
    } finally {
      setBusyKey(null);
    }
  }, []);

  const buyStripe = useCallback(async (planId: number) => {
    setBusyKey(`stripe-${planId}`);
    setError(null);
    try {
      const res = await checkoutPremiumStripe(planId);
      if (res.checkout_url) {
        window.location.href = res.checkout_url;
        return;
      }
      setError("Thiếu URL thanh toán Stripe");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Thanh toán Stripe thất bại");
    } finally {
      setBusyKey(null);
    }
  }, []);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  const premium = hasPremiumAccess(user);
  const pt = isPTUser(user);

  if (pt) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Huấn luyện viên</p>
        <h1 className="mt-2 font-display text-4xl tracking-wide text-white light:text-zinc-900">KHÔNG CẦN PREMIUM</h1>
        <p className="mt-3 text-sm text-zinc-400 light:text-zinc-600">
          Huấn luyện viên đã có toàn quyền truy cập thư viện và Studio PT. Bạn không cần mua Premium.
        </p>
        <Link
          href="/pt"
          className="mt-8 inline-flex rounded-md bg-[#da1f27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d]"
        >
          Mở Studio PT
        </Link>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-[#da1f27]/14 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 top-64 h-56 w-56 rounded-full bg-[#da1f27]/10 blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#da1f27]">Premium số</p>
          <h1 className="mt-3 font-display text-4xl tracking-wide text-white light:text-zinc-900 sm:text-5xl">
            MỞ KHÓA TOÀN BỘ CÔNG CỤ
          </h1>
          <p className="mt-4 text-sm text-zinc-400 light:text-zinc-600 sm:text-base">
            Bản đồ cơ, bài tập và thư viện công khai luôn miễn phí để bạn khám phá HLV. Premium mở khóa ghi
            set, clone giáo án, trợ lý AI, nhật ký ăn và công cụ theo dõi tiến độ.
          </p>
        </div>

        {premium ? (
          <div className="mx-auto mt-8 flex max-w-md items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
              ✓
            </span>
            <span>
              Bạn đã có Premium đang hoạt động.{" "}
              <Link href="/member" className="font-medium underline hover:text-white">
                Về không gian tập luyện
              </Link>
            </span>
          </div>
        ) : null}

        {error ? (
          <p className="mx-auto mt-6 max-w-md rounded-lg border border-[#da1f27]/25 bg-[#da1f27]/8 px-4 py-2.5 text-center text-sm text-[#ff8a90]">
            {error}
          </p>
        ) : null}

        {loading ? (
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {[1, 2].map((i) => (
              <div key={i} className="h-64 animate-pulse rounded-2xl bg-white/5 light:bg-black/5" />
            ))}
          </div>
        ) : plans.length === 0 ? (
          <p className="mt-12 text-center text-sm text-zinc-500">
            Chưa có gói nào. Tạo gói trong Admin → Gói Premium.
          </p>
        ) : (
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {plans.map((p, i) => {
              const featured = plans.length > 1 && i === plans.length - 1;
              return (
                <article
                  key={p.id}
                  className={`relative flex flex-col rounded-2xl border p-7 transition hover:-translate-y-1 ${
                    featured
                      ? "border-[#da1f27]/55 bg-gradient-to-b from-[#da1f27]/20 to-[#141414] shadow-[0_20px_50px_rgba(218,31,39,0.2)]"
                      : "border-white/10 light:border-black/10 bg-[#141414] light:bg-white"
                  }`}
                >
                  {featured ? (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#da1f27] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                      Đáng giá nhất
                    </span>
                  ) : null}
                  <h2 className="font-display text-2xl tracking-wide text-white light:text-zinc-900">{p.plan_name}</h2>
                  {p.title ? <p className="mt-1 text-sm text-zinc-400 light:text-zinc-600">{p.title}</p> : null}
                  <p className="mt-5">
                    <span className="font-display text-4xl text-white light:text-zinc-900">{formatVND(p.price)}</span>
                    <span className="ml-2 text-sm text-zinc-500">/ {p.duration_months} tháng</span>
                  </p>
                  <ul className="mt-5 flex-1 space-y-2.5">
                    {(p.description || []).map((d) => (
                      <li key={d} className="flex gap-2 text-sm text-zinc-300 light:text-zinc-600">
                        <span className="text-[#da1f27]">✓</span>
                        {d}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-7 space-y-2">
                    <button
                      type="button"
                      disabled={premium || busyKey !== null}
                      onClick={() => void buyVNPay(p.id)}
                      className={`w-full rounded-md px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${
                        featured
                          ? "bg-white text-[#0a0a0a] hover:bg-zinc-100"
                          : "bg-[#da1f27] text-white hover:bg-[#e8353d]"
                      }`}
                    >
                      {busyKey === `vnpay-${p.id}` ? "Đang chuyển…" : "Thanh toán VNPay"}
                    </button>
                    <button
                      type="button"
                      disabled={premium || busyKey !== null}
                      onClick={() => void buyStripe(p.id)}
                      className="w-full rounded-md border border-white/14 px-4 py-2.5 text-sm text-zinc-300 light:text-zinc-600 transition hover:border-white/30 disabled:opacity-50"
                    >
                      {busyKey === `stripe-${p.id}` ? "Đang chuyển…" : "Thanh toán Stripe"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PremiumPage() {
  return (
    <RequireAuth>
      <PremiumBody />
    </RequireAuth>
  );
}
