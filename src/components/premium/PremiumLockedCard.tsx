"use client";

import Link from "next/link";

type Props = {
  title?: string;
  description?: string;
  compact?: boolean;
};

export default function PremiumLockedCard({
  title = "Tính năng Premium",
  description = "Mở khóa streak, mục tiêu dinh dưỡng và lịch sử tập với Premium.",
  compact = false,
}: Props) {
  return (
    <div
      className={`rounded-xl border border-[#da1f27]/25 bg-gradient-to-br from-[#da1f27]/12 to-[#111] ${
        compact ? "px-5 py-4" : "px-6 py-6"
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Premium</p>
      <h3 className={`mt-2 font-display text-white light:text-zinc-900 ${compact ? "text-xl" : "text-2xl"}`}>{title}</h3>
      <p className="mt-2 max-w-xl text-sm text-zinc-400 light:text-zinc-600">{description}</p>
      <Link
        href="/premium"
        className="mt-4 inline-flex rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
      >
        Xem gói
      </Link>
    </div>
  );
}
