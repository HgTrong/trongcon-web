import Link from "next/link";
import { HIGHLIGHT_IMAGES, HERO_SLIDES, CLUB_FALLBACKS } from "@/lib/home-media";

const featured = {
  href: "/body-map",
  title: "Bản đồ cơ",
  description: "Chạm vào nhóm cơ để mở danh sách bài tập phù hợp — kiểu lookup khi đứng trước máy.",
  image: HERO_SLIDES[0].src,
  cta: "Mở bản đồ cơ",
};

const tools = [
  {
    href: "/tools",
    title: "TDEE · Macro · 1RM",
    description: "Tính calo ngày, chia dinh dưỡng và ước lượng mức tạ tối đa.",
    image: HIGHLIGHT_IMAGES[0],
    meta: "Máy tính",
  },
  {
    href: "/exercises",
    title: "Thư viện bài tập",
    description: "Duyệt theo cơ, dụng cụ và độ khó — kèm hướng dẫn form.",
    image: HIGHLIGHT_IMAGES[1],
    meta: "Lookup",
  },
  {
    href: "/foods",
    title: "Tra cứu thực phẩm",
    description: "Xem calo, đạm, tinh bột và béo theo khẩu phần.",
    image: HIGHLIGHT_IMAGES[2],
    meta: "Dinh dưỡng",
  },
];

const catalogs = [
  {
    href: "/routines",
    title: "Giáo án",
    description: "Chương trình nhiều ngày — công khai, xem trước không cần đăng nhập.",
    image: CLUB_FALLBACKS[0],
    meta: "Tập luyện",
  },
  {
    href: "/workouts",
    title: "Buổi tập",
    description: "Session mẫu theo mục tiêu: tăng cơ, sức mạnh, giảm cân.",
    image: CLUB_FALLBACKS[1],
    meta: "Tập luyện",
  },
  {
    href: "/meal-plans",
    title: "Thực đơn mẫu",
    description: "Menu cả ngày với calo & macro tham khảo.",
    image: CLUB_FALLBACKS[2],
    meta: "Dinh dưỡng",
  },
  {
    href: "/articles",
    title: "Bài viết",
    description: "Kiến thức tập luyện, dinh dưỡng và mẹo từ TrongCon.",
    image: CLUB_FALLBACKS[3],
    meta: "Kiến thức",
  },
];

export default function CongCuHubPage() {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#0a0a0a] light:bg-[#f6f5f3] sm:min-h-[calc(100vh-4rem)]">
      <section className="relative overflow-hidden border-b border-white/8 light:border-black/10">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: `url('${featured.image}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/85 to-[#0a0a0a]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-[#0a0a0a]/50" />

        <div className="relative mx-auto flex min-h-[52vh] max-w-6xl flex-col justify-end px-4 pb-12 pt-16 sm:min-h-[58vh] sm:px-6 sm:pb-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#da1f27]">Công cụ số · Public</p>
          <h1 className="mt-3 max-w-2xl font-display text-5xl tracking-wide text-white sm:text-6xl lg:text-7xl">
            {featured.title.toUpperCase()}
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-zinc-300 sm:text-lg">
            {featured.description}
          </p>
          <div className="mt-8">
            <Link
              href={featured.href}
              className="inline-flex rounded-md bg-[#da1f27] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(218,31,39,0.35)] transition hover:bg-[#e8353d]"
            >
              {featured.cta} →
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-2xl tracking-wide text-white light:text-zinc-900 sm:text-3xl">CÔNG CỤ</h2>
          <p className="text-sm text-zinc-500">Máy tính & tra cứu nhanh</p>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {tools.map((item) => (
            <ToolCard key={item.href} {...item} />
          ))}
        </div>
      </section>

      <section className="border-t border-white/8 light:border-black/10 bg-[#0d0d0d] light:bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-2xl tracking-wide text-white light:text-zinc-900 sm:text-3xl">THƯ VIỆN</h2>
            <p className="text-sm text-zinc-500">Giáo án · buổi tập · thực đơn · bài viết</p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {catalogs.map((item) => (
              <ToolCard key={item.href} {...item} compact />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function ToolCard({
  href,
  title,
  description,
  image,
  meta,
  compact,
}: {
  href: string;
  title: string;
  description: string;
  image: string;
  meta: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group relative overflow-hidden rounded-2xl border border-white/10 light:border-black/10 ${
        compact ? "min-h-[14rem]" : "min-h-[16rem]"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/70 to-[#0a0a0a]/20" />
      <div
        className={`relative flex h-full flex-col justify-end p-5 ${compact ? "min-h-[14rem]" : "min-h-[16rem]"}`}
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ff8a90]">{meta}</p>
        <h3 className={`mt-1 font-display tracking-wide text-white ${compact ? "text-xl" : "text-2xl"}`}>
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">{description}</p>
        <p className="mt-4 text-sm font-semibold text-white group-hover:text-[#ff8a90]">Mở →</p>
      </div>
    </Link>
  );
}
