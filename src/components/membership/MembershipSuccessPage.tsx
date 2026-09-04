"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import RequireAuth from "@/components/auth/RequireAuth";
import { PaymentResultPanel } from "@/components/payments/PaymentResultPanel";
import { useAuth } from "@/context/AuthProvider";
import { confirmGymMembershipStripe, confirmGymMembershipVNPay } from "@/lib/gym-commerce-api";

/**
 * Survives React Strict Mode's dev-only double-invoke of effects. The in-flight
 * confirm request is cached per payment key so it only ever fires once (no
 * duplicate confirm/email) — but each effect invocation still attaches its own
 * .then()/.catch() to that shared promise, so whichever invocation survives the
 * mount→cleanup→remount cycle is the one that updates the UI. (Bailing out early
 * on a cache hit — without still attaching a handler — left the UI stuck on
 * "confirming" forever in dev, even though the request itself had succeeded.)
 */
const confirmPromises = new Map<string, Promise<void>>();

function Body() {
  const params = useSearchParams();
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [status, setStatus] = useState<"working" | "ok" | "err">("working");
  const [message, setMessage] = useState("Đang xác nhận thẻ hội viên…");

  const sessionId = params.get("session_id") || "";
  const queryString = params.toString();

  const vnpParams = useMemo(() => {
    const out: Record<string, string> = {};
    let hasTxn = false;
    const sp = new URLSearchParams(queryString);
    sp.forEach((value, key) => {
      if (key.startsWith("vnp_")) {
        out[key] = value;
        if (key === "vnp_TxnRef") hasTxn = true;
      }
    });
    return hasTxn ? out : null;
  }, [queryString]);

  const paymentKey = sessionId || vnpParams?.vnp_TxnRef || "";

  useEffect(() => {
    if (!paymentKey) {
      setStatus("err");
      setMessage("Thiếu mã thanh toán (VNPay return hoặc Stripe session_id).");
      return;
    }

    let cancelled = false;
    const lockKey = `gym-membership:${paymentKey}`;
    let promise = confirmPromises.get(lockKey);
    if (!promise) {
      promise = sessionId
        ? confirmGymMembershipStripe(sessionId).then(() => {})
        : vnpParams
          ? confirmGymMembershipVNPay(vnpParams).then(() => {})
          : Promise.reject(new Error("Không hỗ trợ loại thanh toán này"));
      confirmPromises.set(lockKey, promise);
    }
    setMessage(sessionId ? "Đang xác nhận thanh toán Stripe…" : "Đang xác nhận thanh toán VNPay…");

    promise
      // Buying a gym membership also grants Premium server-side (see
      // GrantPremiumFromMembership) — refresh the cached profile so
      // hasPremiumAccess() picks it up without needing a re-login.
      .then(() => refreshProfile())
      .then(() => {
        if (cancelled) return;
        setStatus("ok");
        setMessage("Thẻ đã kích hoạt. Đang chuyển hướng…");
        window.setTimeout(() => router.replace("/membership"), 800);
      })
      .catch((e) => {
        confirmPromises.delete(lockKey);
        if (cancelled) return;
        setStatus("err");
        setMessage(e instanceof Error ? e.message : "Xác nhận thất bại");
      });

    return () => {
      cancelled = true;
    };
  }, [paymentKey, sessionId, vnpParams, router, refreshProfile]);

  return (
    <PaymentResultPanel
      eyebrow="Hội viên"
      status={status}
      message={message}
      paymentKey={status === "err" ? paymentKey : undefined}
      okHref="/membership"
      okLabel="Xem thẻ của tôi →"
      retryHref="/membership"
      retryLabel="Thử lại"
      backHref="/member"
      backLabel="Về khu hội viên"
    />
  );
}

export default function MembershipSuccessPage() {
  return (
    <RequireAuth>
      <Body />
    </RequireAuth>
  );
}
