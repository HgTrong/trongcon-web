"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthProvider";
import { useMyStatus } from "@/hooks/useMyStatus";
import { HIGHLIGHT_IMAGES } from "@/lib/home-media";
import { hasPremiumAccess } from "@/lib/user-utils";

const plans = [
  {
    name: "Miễn phí",
    price: "0₫",
    period: "mãi mãi",
    features: [
      "Bản đồ cơ & thư viện bài tập",
      "Xem buổi tập, giáo án, thực đơn",
      "Hồ sơ HLV & nội dung PT",
    ],
  },
  {
    name: "Premium",
    price: "Số",
    period: "công cụ đầy đủ",
    featured: true,
    features: ["Ghi set & tiến độ", "Clone & kế hoạch nhiều tuần", "AI coach & nhật ký ăn"],
    href: "/premium",
  },
  {
    name: "Thẻ hội viên",
    price: "CLB",
    period: "sàn + lớp",
    features: ["Vào sàn tập", "Lớp nhóm (yoga, zumba…)", "Quản lý trong Thẻ hội viên"],
    href: "/membership",
  },
];

export default function PricingSection() {
  const { user } = useAuth();
  const { loading: statusLoading, gym } = useMyStatus();
  const premium = hasPremiumAccess(user);

  if (user && !statusLoading && gym) return null;

  return (
    <section id="pricing" className="relative overflow-hidden border-t border-white/8 light:border-black/10">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage: `url('${HIGHLIGHT_IMAGES[0]}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-[#0a0a0a]/95 to-[#0a0a0a] light:from-[#f6f5f3] light:via-[#f6f5f3]/95 light:to-[#f6f5f3]" />

      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Hội viên</p>
        <h2 className="mt-2 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-4xl">CHỌN GÓI PHÙ HỢP</h2>
        <p className="mt-3 max-w-xl text-zinc-400 light:text-zinc-600">
          Miễn phí khám phá HLV và nội dung. Premium mở công cụ số. Thẻ hội viên mở sàn tập và lớp nhóm.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`rounded-2xl border p-6 backdrop-blur-sm transition hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(0,0,0,0.35)] ${
                plan.featured
                  ? "border-[#da1f27]/45 bg-[#da1f27]/12"
                  : "border-white/10 light:border-black/10 bg-[#141414]/85 light:bg-white/85"
              }`}
            >
              <h3 className="text-lg font-semibold text-white light:text-zinc-900">{plan.name}</h3>
              <p className="mt-2">
                <span className="font-display text-3xl text-white light:text-zinc-900">{plan.price}</span>
                <span className="ml-2 text-sm text-zinc-500">{plan.period}</span>
              </p>
              <ul className="mt-5 space-y-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2 text-sm text-zinc-300 light:text-zinc-600">
                    <span className="text-[#da1f27]">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              {"href" in plan && plan.href ? (
                <Link
                  href={plan.name === "Premium" && premium ? "/profile" : plan.href}
                  className="mt-6 inline-flex rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
                >
                  {plan.name === "Premium"
                    ? premium
                      ? "Đã kích hoạt"
                      : "Mua Premium"
                    : plan.name === "Thẻ hội viên"
                      ? "Xem gói gym"
                      : "Bắt đầu"}
                </Link>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
