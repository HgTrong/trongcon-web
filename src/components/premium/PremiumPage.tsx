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
      .catch(() => setError("Could not load plans"))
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
      setError("Missing VNPay payment URL");
    } catch (e) {
      setError(e instanceof Error ? e.message : "VNPay checkout failed");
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
      setError("Missing Stripe checkout URL");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Stripe checkout failed");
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
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Trainer</p>
        <h1 className="mt-2 font-display text-4xl tracking-wide text-white">NO PREMIUM NEEDED</h1>
        <p className="mt-3 text-sm text-zinc-400">
          Personal trainers already have full catalog and studio access. You do not need to buy Premium.
        </p>
        <Link
          href="/pt"
          className="mt-8 inline-flex rounded-md bg-[#da1f27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d]"
        >
          Open PT studio
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Digital premium</p>
      <h1 className="mt-2 font-display text-4xl tracking-wide text-white">UNLOCK THE FULL STACK</h1>
      <p className="mt-3 max-w-2xl text-sm text-zinc-400">
        Body map, exercises, and the public catalog stay free so you can discover coaches. Premium unlocks
        logging sets, cloning programs, AI coach, food diary, and progress tools. Pay with VNPay (sandbox) or
        Stripe.
      </p>

      {premium ? (
        <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          You already have Premium active.{" "}
          <Link href="/member" className="underline hover:text-white">
            Back to hub
          </Link>
        </div>
      ) : null}

      {error ? <p className="mt-4 text-sm text-[#ff8a90]">{error}</p> : null}

      {loading ? (
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-56 animate-pulse rounded-xl bg-white/5" />
          ))}
        </div>
      ) : plans.length === 0 ? (
        <p className="mt-10 text-sm text-zinc-500">No plans yet. Create one in admin → Premium plans.</p>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {plans.map((p) => (
            <article
              key={p.id}
              className="flex flex-col rounded-xl border border-white/10 bg-[#141414] p-6"
            >
              <h2 className="font-display text-2xl text-white">{p.plan_name}</h2>
              {p.title ? <p className="mt-1 text-sm text-zinc-400">{p.title}</p> : null}
              <p className="mt-4">
                <span className="font-display text-3xl text-white">{formatVND(p.price)}</span>
                <span className="ml-2 text-sm text-zinc-500">/ {p.duration_months} tháng</span>
              </p>
              <ul className="mt-4 flex-1 space-y-2">
                {(p.description || []).map((d) => (
                  <li key={d} className="flex gap-2 text-sm text-zinc-300">
                    <span className="text-[#da1f27]">✓</span>
                    {d}
                  </li>
                ))}
              </ul>
              <div className="mt-6 space-y-2">
                <button
                  type="button"
                  disabled={premium || busyKey !== null}
                  onClick={() => void buyVNPay(p.id)}
                  className="w-full rounded-md bg-[#da1f27] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
                >
                  {busyKey === `vnpay-${p.id}` ? "Redirecting…" : "Pay with VNPay"}
                </button>
                <button
                  type="button"
                  disabled={premium || busyKey !== null}
                  onClick={() => void buyStripe(p.id)}
                  className="w-full rounded-md border border-white/14 px-4 py-2.5 text-sm text-zinc-300 hover:border-white/30 disabled:opacity-50"
                >
                  {busyKey === `stripe-${p.id}` ? "Redirecting…" : "Pay with Stripe"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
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
