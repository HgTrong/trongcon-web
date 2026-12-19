"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useMyStatus } from "@/hooks/useMyStatus";

export default function MyStatusPanel() {
  const { loading, ptPackages, nextSlot } = useMyStatus();

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-white/5 light:bg-black/5" />
        ))}
      </div>
    );
  }


  const cards: ReactNode[] = [];

  if (nextSlot) {
    cards.push(
      <Link
        key="next-slot"
        href="/train/this-week"
        className="group flex flex-col justify-between rounded-2xl border border-[#da1f27]/35 bg-gradient-to-br from-[#da1f27]/14 to-[#141414] light:to-white p-5 transition hover:border-[#da1f27]/60"
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ff8a90]">
            Buổi tập tiếp theo
          </p>
          <p className="mt-2 font-display text-lg text-white light:text-zinc-900">{nextSlot.slot.workout_title}</p>
          <p className="mt-1 text-sm text-zinc-400 light:text-zinc-600">
            Tuần {nextSlot.weekIndex} · Ngày {nextSlot.slot.day_index + 1} · {nextSlot.programTitle}
          </p>
        </div>
        <span className="mt-4 text-sm font-medium text-[#ff8a90] group-hover:text-white">
          {nextSlot.slot.session_id ? "Tiếp tục buổi tập →" : "Bắt đầu ngay →"}
        </span>
      </Link>,
    );
  }

  for (const pkg of ptPackages) {
    const unread = Number(pkg.unread_count || 0);
    cards.push(
      <Link
        key={`pt-${pkg.id}`}
        href={`/packages/${pkg.id}${unread > 0 ? "#chat" : ""}`}
        className="group flex flex-col justify-between rounded-2xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white p-5 transition hover:border-[#da1f27]/40"
      >
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
              Gói PT · {pkg.trainer_name || "HLV"}
            </p>
            {unread > 0 ? (
              <span className="rounded-full bg-[#da1f27] px-2 py-0.5 text-[10px] font-semibold text-white">
                {unread > 99 ? "99+" : unread} mới
              </span>
            ) : null}
          </div>
          <p className="mt-2 font-display text-lg text-white light:text-zinc-900">{pkg.package_title || "Gói PT"}</p>
          <p className="mt-1 text-sm text-zinc-400 light:text-zinc-600">
            Còn {pkg.session_left ?? pkg.session_total - pkg.session_used}/{pkg.session_total} buổi
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10 light:bg-black/10">
            <div
              className="h-full rounded-full bg-[#da1f27]"
              style={{
                width: `${pkg.session_total ? Math.min(100, (pkg.session_used / pkg.session_total) * 100) : 0}%`,
              }}
            />
          </div>
        </div>
        <span className="mt-4 text-sm font-medium text-[#ff8a90] group-hover:text-white">
          Mở chat với HLV →
        </span>
      </Link>,
    );
  }

  if (ptPackages.length === 0) {
    cards.push(
      <Link
        key="find-coach"
        href="/trainers"
        className="group flex flex-col justify-between rounded-2xl border border-dashed border-white/15 light:border-black/15 p-5 transition hover:border-[#da1f27]/45"
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">Huấn luyện 1-1</p>
          <p className="mt-2 font-display text-lg text-white light:text-zinc-900">Chưa tập cùng HLV nào</p>
          <p className="mt-1 text-sm text-zinc-400 light:text-zinc-600">
            Xem hồ sơ HLV qua nội dung họ đăng, mua gói và tự đặt lịch trống.
          </p>
        </div>
        <span className="mt-4 text-sm font-medium text-[#ff8a90] group-hover:text-white">Tìm HLV →</span>
      </Link>,
    );
  }

  cards.push(
    <Link
      key="shared"
      href="/shared-with-me"
      className="group flex flex-col justify-between rounded-2xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white p-5 transition hover:border-[#da1f27]/40"
    >
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">Nội dung riêng</p>
        <p className="mt-2 font-display text-lg text-white light:text-zinc-900">PT gửi cho bạn</p>
        <p className="mt-1 text-sm text-zinc-400 light:text-zinc-600">Giáo án, buổi tập, thực đơn HLV gửi riêng.</p>
      </div>
      <span className="mt-4 text-sm font-medium text-[#ff8a90] group-hover:text-white">Xem nội dung →</span>
    </Link>,
  );

  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cards}</div>;
}
