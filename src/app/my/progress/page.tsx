"use client";

import Link from "next/link";
import MemberPageShell from "@/components/member/MemberPageShell";
import MemberProgressPanel from "@/components/member/MemberProgressPanel";
import LiftProgressPanel from "@/components/train/LiftProgressPanel";
import RequirePremium from "@/components/premium/RequirePremium";

export default function ProgressPage() {
  return (
    <RequirePremium title="Theo dõi tiến độ là tính năng Premium">
      <MemberPageShell
        title="TIẾN ĐỘ CỦA TÔI"
        subtitle="Streak dinh dưỡng và lịch sử nâng tạ — theo dõi mức độ đều đặn và tiến bộ theo thời gian."
      >
        <MemberProgressPanel />

        <div className="mt-12">
          <LiftProgressPanel />
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/food-log"
            className="rounded-xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white p-5 transition hover:border-[#da1f27]/30"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-[#da1f27]">Nhật ký ăn</p>
            <p className="mt-2 font-display text-xl text-white light:text-zinc-900">Ghi bữa ăn & đạt mục tiêu macro</p>
            <p className="mt-2 text-sm text-zinc-500">Mỗi ngày ghi nhận đều được tính vào streak.</p>
          </Link>
          <Link
            href="/train/this-week"
            className="rounded-xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white p-5 transition hover:border-[#da1f27]/30"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-[#da1f27]">Tuần này</p>
            <p className="mt-2 font-display text-xl text-white light:text-zinc-900">Ghi nhận buổi tập được kê</p>
            <p className="mt-2 text-sm text-zinc-500">Cân nặng & số lần lặp để tăng dần cường độ.</p>
          </Link>
          <Link
            href="/tools"
            className="rounded-xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white p-5 transition hover:border-[#da1f27]/30"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-[#da1f27]">Công cụ tính</p>
            <p className="mt-2 font-display text-xl text-white light:text-zinc-900">Cập nhật mục tiêu TDEE & macro</p>
            <p className="mt-2 text-sm text-zinc-500">Tính lại khi cân nặng hoặc lịch tập thay đổi.</p>
          </Link>
        </div>
      </MemberPageShell>
    </RequirePremium>
  );
}
