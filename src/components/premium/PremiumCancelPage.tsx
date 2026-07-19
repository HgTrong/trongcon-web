import Link from "next/link";

export default function PremiumCancelPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Premium</p>
      <h1 className="mt-3 font-display text-3xl text-white">Payment canceled</h1>
      <p className="mt-3 text-sm text-zinc-400">No charge was made. You can pick a plan whenever you are ready.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/premium" className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white">
          View plans
        </Link>
        <Link href="/member" className="rounded-md border border-white/12 px-4 py-2 text-sm text-zinc-300">
          Hub
        </Link>
      </div>
    </div>
  );
}
