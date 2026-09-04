import Link from "next/link";

type Status = "working" | "ok" | "err";

export function PaymentResultPanel({
  eyebrow,
  status,
  message,
  paymentKey,
  okHref,
  okLabel,
  retryHref,
  retryLabel,
  backHref,
  backLabel,
}: {
  eyebrow: string;
  status: Status;
  message: string;
  paymentKey?: string;
  okHref?: string;
  okLabel?: string;
  retryHref: string;
  retryLabel?: string;
  backHref: string;
  backLabel: string;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">{eyebrow}</p>
      <h1 className="mt-3 font-display text-3xl text-white light:text-zinc-900">
        {status === "ok" ? "THÀNH CÔNG" : status === "err" ? "THẤT BẠI" : "ĐANG XÁC NHẬN"}
      </h1>
      <p className="mt-3 text-sm text-zinc-400 light:text-zinc-600">{message}</p>

      {status === "ok" && okHref ? (
        <Link href={okHref} className="mt-8 inline-block text-sm text-[#ff8a90] hover:underline">
          {okLabel ?? "Đi tới hub →"}
        </Link>
      ) : null}

      {status === "err" ? (
        <>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href={retryHref}
              className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
            >
              {retryLabel ?? "Thử lại"}
            </Link>
            <Link
              href={backHref}
              className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-white/30"
            >
              {backLabel}
            </Link>
          </div>
          {paymentKey ? (
            <p className="mt-6 text-xs text-zinc-600 light:text-zinc-500">
              Mã giao dịch để báo hỗ trợ: <span className="select-all font-mono text-zinc-400 light:text-zinc-600">{paymentKey}</span>
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
