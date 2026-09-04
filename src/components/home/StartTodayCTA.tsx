import Link from "next/link";

const actions = [
  {
    title: "Tìm phòng tập gần nhất",
    description: "Chọn chi nhánh theo thành phố và gặp HLV tại chỗ.",
    href: "/tim-phong-tap",
    mark: "01",
  },
  {
    title: "Khám phá gói hội viên",
    description: "So sánh gói tháng / dài hạn và đăng ký online.",
    href: "/#membership",
    mark: "02",
  },
  {
    title: "Công cụ tập luyện",
    description: "Bản đồ cơ, thư viện bài tập và máy tính dinh dưỡng.",
    href: "/cong-cu",
    mark: "03",
  },
];

export default function StartTodayCTA() {
  return (
    <section className="border-t border-white/8 light:border-black/10 bg-[#0d0d0d] light:bg-[#f6f5f3]">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Bắt đầu</p>
          <h2 className="mt-2 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-5xl">
            BẮT ĐẦU NGAY HÔM NAY
          </h2>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {actions.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group flex gap-4 rounded-xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white p-5 transition hover:border-[#da1f27]/40 hover:bg-[#1a1010]"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#da1f27]/35 bg-[#da1f27]/10 font-display text-lg text-[#da1f27]">
                {item.mark}
              </span>
              <div>
                <h3 className="font-semibold text-white light:text-zinc-900 group-hover:text-[#ff8a90]">{item.title}</h3>
                <p className="mt-1 text-sm text-zinc-500">{item.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
