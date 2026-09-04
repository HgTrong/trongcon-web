import Link from "next/link";

const pillars = [
  {
    title: "Chi phí tối ưu — giá trị vượt trội",
    description: "Gói hội viên minh bạch, ưu đãi rõ ràng, không phí ẩn khi đăng ký online.",
    icon: "◎",
  },
  {
    title: "Trang thiết bị đa dạng và hiện đại",
    description: "Sàn tạ, cardio và khu chức năng được bố trí để bạn tập đúng mục tiêu.",
    icon: "▣",
  },
  {
    title: "Hệ thống chi nhánh phủ rộng",
    description: "Chọn phòng tập gần bạn — gặp HLV và tham gia lớp nhóm tại chi nhánh.",
    icon: "◈",
  },
];

export default function BrandValuesSection() {
  return (
    <section id="services" className="relative overflow-hidden border-t border-white/8 light:border-black/10 bg-[#111] light:bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Giá trị</p>
          <h2 className="mt-2 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-5xl">
            NƠI BẠN CẢM THẤY THUỘC VỀ
          </h2>
          <p className="mt-3 text-sm text-zinc-400 light:text-zinc-600 sm:text-base">
            TrongCon kết hợp năng lượng phòng tập với công cụ số — để bạn luôn biết bước tiếp theo.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {pillars.map((item, i) => (
            <article
              key={item.title}
              className="motion-fade-up text-center"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#da1f27]/40 bg-[#da1f27]/10 font-display text-2xl text-[#da1f27]">
                {item.icon}
              </div>
              <h3 className="mt-5 text-lg font-semibold text-white light:text-zinc-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400 light:text-zinc-600">{item.description}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/co-so-vat-chat"
            className="inline-flex rounded-md border border-[#da1f27]/40 bg-[#da1f27]/10 px-5 py-2.5 text-sm font-semibold text-[#ff8a90] transition hover:bg-[#da1f27]/20"
          >
            Xem cơ sở vật chất →
          </Link>
        </div>
      </div>
    </section>
  );
}
