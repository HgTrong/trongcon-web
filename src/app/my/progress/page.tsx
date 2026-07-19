"use client";

import Link from "next/link";
import MemberPageShell from "@/components/member/MemberPageShell";
import MemberProgressPanel from "@/components/member/MemberProgressPanel";
import LiftProgressPanel from "@/components/train/LiftProgressPanel";
import RequirePremium from "@/components/premium/RequirePremium";

export default function ProgressPage() {
  return (
    <RequirePremium title="Progress tracking is Premium">
      <MemberPageShell
        title="MY PROGRESS"
        subtitle="Nutrition streaks and lift history — track consistency and progressive overload."
      >
        <MemberProgressPanel />

        <div className="mt-12">
          <LiftProgressPanel />
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/food-log"
            className="rounded-xl border border-white/10 bg-[#141414] p-5 transition hover:border-[#da1f27]/30"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-[#da1f27]">Food diary</p>
            <p className="mt-2 font-display text-xl text-white">Log meals & hit macros</p>
            <p className="mt-2 text-sm text-zinc-500">Every logged day counts toward your streak.</p>
          </Link>
          <Link
            href="/train/this-week"
            className="rounded-xl border border-white/10 bg-[#141414] p-5 transition hover:border-[#da1f27]/30"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-[#da1f27]">This week</p>
            <p className="mt-2 font-display text-xl text-white">Log prescribed days</p>
            <p className="mt-2 text-sm text-zinc-500">Weight & reps for progressive overload.</p>
          </Link>
          <Link
            href="/tools"
            className="rounded-xl border border-white/10 bg-[#141414] p-5 transition hover:border-[#da1f27]/30"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-[#da1f27]">Calculators</p>
            <p className="mt-2 font-display text-xl text-white">Update TDEE & macro goals</p>
            <p className="mt-2 text-sm text-zinc-500">Recalculate when weight or training changes.</p>
          </Link>
        </div>
      </MemberPageShell>
    </RequirePremium>
  );
}
