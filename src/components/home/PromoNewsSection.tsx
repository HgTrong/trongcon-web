import Link from "next/link";
import { HIGHLIGHT_IMAGES } from "@/lib/home-media";

const promos = [
  {
    title: "KHAI TRƯƠNG & ƯU ĐÃI HỘI VIÊN",
    description: "Gói mới, chi nhánh mới — xem bảng giá và đăng ký online trong vài phút.",
    href: "/#membership",
    image: HIGHLIGHT_IMAGES[0],
    cta: "Xem chi tiết",
  },
  {
    title: "LỚP NHÓM & HUẤN LUYỆN VIÊN",
    description: "Yoga, strength, cardio — đặt lịch lớp và gặp HLV tại chi nhánh gần bạn.",
    href: "/classes",
    image: HIGHLIGHT_IMAGES[1],
    cta: "Khám phá lớp",
  },
];

export default function PromoNewsSection() {
  return (
    <section className="border-t border-white/8 light:border-black/10">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Tin & ưu đãi</p>
        <h2 className="mt-2 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-4xl">
          CẬP NHẬT TỪ TRONGCON
        </h2>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {promos.map((item) => (
            <article
              key={item.title}
              className="group relative min-h-[16rem] overflow-hidden rounded-2xl border border-white/10 light:border-black/10"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/85 to-[#0a0a0a]/35" />
              <div className="relative flex h-full min-h-[16rem] flex-col justify-end p-6 sm:p-8">
                <h3 className="font-display text-2xl tracking-wide text-white sm:text-3xl">{item.title}</h3>
                <p className="mt-2 max-w-md text-sm text-zinc-300">{item.description}</p>
                <Link
                  href={item.href}
                  className="mt-5 inline-flex w-fit rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#e8353d]"
                >
                  {item.cta}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
