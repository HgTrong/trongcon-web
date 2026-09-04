import Link from "next/link";

export default function PremiumCancelPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Premium</p>
      <h1 className="mt-3 font-display text-3xl text-white light:text-zinc-900">Đã hủy thanh toán</h1>
      <p className="mt-3 text-sm text-zinc-400 light:text-zinc-600">Chưa có khoản phí nào bị trừ. Bạn có thể chọn gói bất cứ khi nào sẵn sàng.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/premium" className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]">
          Xem các gói
        </Link>
        <Link href="/member" className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-white/30">
          Về hub
        </Link>
      </div>
    </div>
  );
}
