"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { capturePremium, confirmStripePremium } from "@/lib/subscription-api";
import RequireAuth from "@/components/auth/RequireAuth";

function SuccessBody() {
  const params = useSearchParams();
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [status, setStatus] = useState<"working" | "ok" | "err">("working");
  const [message, setMessage] = useState("Confirming payment…");
  const doneKey = useRef("");

  const sessionId = params.get("session_id") || "";
  const token = params.get("token") || params.get("order_id") || "";
  const orderId = params.get("order_id") || "";
  const paymentKey = sessionId || token || orderId;

  useEffect(() => {
    if (!paymentKey) {
      setStatus("err");
      setMessage("Missing payment reference (session_id or PayPal token).");
      return;
    }
    // Already finished this payment on this page load
    if (doneKey.current === paymentKey) return;

    let cancelled = false;

    (async () => {
      try {
        if (sessionId) {
          setMessage("Confirming Stripe payment…");
          await confirmStripePremium(sessionId);
        } else {
          setMessage("Confirming PayPal payment…");
          await capturePremium(token || orderId, orderId || undefined);
        }
        await refreshProfile();
        if (cancelled) return;
        doneKey.current = paymentKey;
        setStatus("ok");
        setMessage("Premium activated. Redirecting…");
        window.setTimeout(() => {
          router.replace("/member");
        }, 800);
      } catch (e) {
        if (cancelled) return;
        setStatus("err");
        setMessage(e instanceof Error ? e.message : "Capture failed");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [paymentKey, sessionId, token, orderId, refreshProfile, router]);

  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Premium</p>
      <h1 className="mt-3 font-display text-3xl text-white">
        {status === "ok" ? "Payment complete" : status === "err" ? "Payment issue" : "Processing…"}
      </h1>
      <p className="mt-3 text-sm text-zinc-400">{message}</p>
      {status === "ok" ? (
        <Link href="/member" className="mt-8 inline-block text-sm text-[#ff8a90] hover:underline">
          Go to hub →
        </Link>
      ) : null}
      {status === "err" ? (
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/premium" className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white">
            Try again
          </Link>
          <Link href="/member" className="rounded-md border border-white/12 px-4 py-2 text-sm text-zinc-300">
            Hub
          </Link>
        </div>
      ) : null}
    </div>
  );
}

export default function PremiumSuccessPage() {
  return (
    <RequireAuth>
      <SuccessBody />
    </RequireAuth>
  );
}
