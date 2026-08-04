"use client";

import Link from "next/link";

export default function PremiumPaywall({
  title = "Premium required",
  description = "Browse the catalog free. Upgrade to log sets, clone workouts, AI coach, and food diary.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Premium</p>
      <h1 className="mt-3 font-display text-3xl tracking-wide text-white">{title}</h1>
      <p className="mt-3 text-sm text-zinc-400">{description}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/premium"
          className="rounded-md bg-[#da1f27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d]"
        >
          View plans
        </Link>
        <Link
          href="/member"
          className="rounded-md border border-white/12 px-5 py-2.5 text-sm text-zinc-300 hover:border-white/25"
        >
          Back to hub
        </Link>
      </div>
    </div>
  );
}
