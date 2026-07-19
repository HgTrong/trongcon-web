"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import {
  checkoutPremiumPayPal,
  checkoutPremiumStripe,
  fetchSubscriptionPlans,
  type SubscriptionPlan,
} from "@/lib/subscription-api";
import { isPremium } from "@/lib/user-utils";
import RequireAuth from "@/components/auth/RequireAuth";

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

  const buyPayPal = useCallback(async (planId: number) => {
    setBusyKey(`paypal-${planId}`);
    setError(null);
    try {
      const res = await checkoutPremiumPayPal(planId);
      if (res.approve_url) {
        window.location.href = res.approve_url;
        return;
      }
      setError("Missing PayPal approval URL");
    } catch (e) {
      setError(e instanceof Error ? e.message : "PayPal checkout failed");
    } finally {
      setBusyKey(null);
    }
  }, []);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  const premium = isPremium(user);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Digital premium</p>
      <h1 className="mt-2 font-display text-4xl tracking-wide text-white">UNLOCK THE FULL STACK</h1>
      <p className="mt-3 max-w-2xl text-sm text-zinc-400">
        Body map and exercises stay free. Premium unlocks workout and program details, AI coach and chat, food diary,
        and personal training tools.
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
                <span className="font-display text-3xl text-white">{p.price}</span>
                <span className="ml-2 text-sm text-zinc-500">
                  {p.currency} / {p.duration_months} mo
                </span>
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
                  onClick={() => void buyStripe(p.id)}
                  className="w-full rounded-md bg-[#da1f27] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
                >
                  {busyKey === `stripe-${p.id}` ? "Redirecting…" : "Pay with Stripe"}
                </button>
                <button
                  type="button"
                  disabled={premium || busyKey !== null}
                  onClick={() => void buyPayPal(p.id)}
                  className="w-full rounded-md border border-white/14 px-4 py-2.5 text-sm text-zinc-300 hover:border-white/30 disabled:opacity-50"
                >
                  {busyKey === `paypal-${p.id}` ? "Redirecting…" : "Pay with PayPal"}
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
