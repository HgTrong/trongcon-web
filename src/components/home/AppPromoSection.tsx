import Link from "next/link";
import { HIGHLIGHT_IMAGES } from "@/lib/home-media";

const cards = [
  {
    href: "/tools",
    title: "TDEE · Macro · 1RM",
    desc: "Tính calo & mức tạ",
  },
  {
    href: "/body-map",
    title: "Bản đồ cơ",
    desc: "Chọn nhóm cơ → bài tập",
  },
  {
    href: "/exercises",
    title: "Thư viện bài tập",
    desc: "Form, dụng cụ, độ khó",
  },
  {
    href: "/foods",
    title: "Tra cứu thực phẩm",
    desc: "Calo & macro",
  },
];

export default function AppPromoSection() {
  return (
    <section id="utilities" className="relative overflow-hidden border-t border-white/8 light:border-black/10">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Công cụ số</p>
          <h2 className="mt-2 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-5xl">
            TẬP THÔNG MINH HƠN
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-400 light:text-zinc-600 sm:text-base">
            Bản đồ cơ, thư viện bài tập và máy tính dinh dưỡng — sẵn sàng trên web TrongCon.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/cong-cu"
              className="rounded-md bg-[#da1f27] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e8353d]"
            >
              Vào khu công cụ
            </Link>
            <Link
              href="/body-map"
              className="rounded-md border border-white/14 light:border-black/10 px-5 py-2.5 text-sm font-semibold text-zinc-200 light:text-zinc-900 transition hover:border-[#da1f27]/40"
            >
              Bản đồ cơ
            </Link>
          </div>
        </div>

        <div className="relative min-h-[18rem] overflow-hidden rounded-2xl border border-white/10 light:border-black/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HIGHLIGHT_IMAGES[2]}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/50 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 grid grid-cols-2 gap-2 p-4">
            {cards.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="rounded-lg border border-white/12 light:border-black/10 bg-black/55 p-3 backdrop-blur-sm transition hover:border-[#da1f27]/50"
              >
                <p className="text-sm font-semibold text-white">{c.title}</p>
                <p className="mt-0.5 text-[11px] text-zinc-400">{c.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
