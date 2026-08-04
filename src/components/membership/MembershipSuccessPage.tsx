"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import RequireAuth from "@/components/auth/RequireAuth";
import { confirmGymMembershipStripe, confirmGymMembershipVNPay } from "@/lib/gym-commerce-api";

/** Survives React Strict Mode remount — prevents double confirm/email. */
const confirmLocks = new Set<string>();

function Body() {
  const params = useSearchParams();
  const router = useRouter();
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

    const lockKey = `gym-membership:${paymentKey}`;
    if (confirmLocks.has(lockKey)) {
      return;
    }
    confirmLocks.add(lockKey);

    let cancelled = false;
    (async () => {
      try {
        if (sessionId) {
          setMessage("Đang xác nhận thanh toán Stripe…");
          await confirmGymMembershipStripe(sessionId);
        } else if (vnpParams) {
          setMessage("Đang xác nhận thanh toán VNPay…");
          await confirmGymMembershipVNPay(vnpParams);
        } else {
          throw new Error("Không hỗ trợ loại thanh toán này");
        }
        if (cancelled) return;
        setStatus("ok");
        setMessage("Thẻ đã kích hoạt. Đang chuyển hướng…");
        window.setTimeout(() => router.replace("/membership"), 800);
      } catch (e) {
        confirmLocks.delete(lockKey);
        if (cancelled) return;
        setStatus("err");
        setMessage(e instanceof Error ? e.message : "Xác nhận thất bại");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [paymentKey, sessionId, vnpParams, router]);

  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Hội viên</p>
      <h1 className="mt-3 font-display text-3xl text-white">
        {status === "ok" ? "THÀNH CÔNG" : status === "err" ? "THẤT BẠI" : "ĐANG XÁC NHẬN"}
      </h1>
      <p className="mt-3 text-sm text-zinc-400">{message}</p>
      {status === "err" ? (
        <Link href="/membership" className="mt-6 inline-block text-sm text-[#da1f27] hover:underline">
          ← Về trang hội viên
        </Link>
      ) : null}
    </div>
  );
}

export default function MembershipSuccessPage() {
  return (
    <RequireAuth>
      <Body />
    </RequireAuth>
  );
}
