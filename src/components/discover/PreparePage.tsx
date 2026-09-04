"use client";

import Link from "next/link";
import DiscoverAccordion from "@/components/discover/DiscoverAccordion";
import DiscoverShell from "@/components/discover/DiscoverShell";
import { HIGHLIGHT_IMAGES } from "@/lib/home-media";

export default function PreparePage() {
  return (
    <DiscoverShell
      title="CHUẨN BỊ GÌ TRƯỚC KHI ĐẾN TẬP"
      subtitle="Checklist lần đầu tại TrongCon — đồ cá nhân, thẻ hội viên, và cách mở công cụ số trên web để tập đúng form."
    >
      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="relative min-h-[18rem] overflow-hidden rounded-2xl border border-white/10 light:border-black/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HIGHLIGHT_IMAGES[1]}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6">
            <p className="font-display text-2xl tracking-wide text-white light:text-zinc-900">LẦN ĐẦU TẠI TRONGCON</p>
            <p className="mt-1 text-sm text-zinc-300 light:text-zinc-600">Đến sớm 10–15 phút để làm quen sàn & HLV</p>
          </div>
        </div>

        <DiscoverAccordion
          defaultOpen="account"
          items={[
            {
              id: "account",
              title: "Tạo tài khoản web TrongCon",
              body: (
                <div className="space-y-3">
                  <p>
                    Đăng ký miễn phí để mở bản đồ cơ, thư viện bài tập và xem hồ sơ HLV. Không cần cài app —
                    dùng trình duyệt trên điện thoại là đủ.
                  </p>
                  <Link href="/signup" className="inline-flex text-sm font-semibold text-[#da1f27]">
                    Đăng ký ngay →
                  </Link>
                </div>
              ),
            },
            {
              id: "gear",
              title: "Đồ dùng cá nhân",
              body: (
                <ul className="list-disc space-y-1.5 pl-5">
                  <li>Giày thể thao & trang phục tập</li>
                  <li>Bình nước, khăn lau</li>
                  <li>Ổ khóa tủ locker (nếu chi nhánh yêu cầu)</li>
                  <li>Thẻ / mã hội viên nếu đã mua gói sàn</li>
                </ul>
              ),
            },
            {
              id: "lookup",
              title: "Lookup bài tập trên web",
              body: (
                <div className="space-y-3">
                  <p>
                    Trước hoặc trong buổi tập, mở thư viện bài tập / bản đồ cơ để xem form đúng nhóm cơ và
                    dụng cụ đang đứng trước mặt.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Link href="/body-map" className="rounded-md bg-[#da1f27] px-3 py-1.5 text-xs font-semibold text-white">
                      Bản đồ cơ
                    </Link>
                    <Link href="/exercises" className="rounded-md border border-white/15 light:border-black/10 px-3 py-1.5 text-xs font-semibold text-zinc-200 light:text-zinc-900">
                      Bài tập
                    </Link>
                  </div>
                </div>
              ),
            },
            {
              id: "pt",
              title: "Làm quen với HLV & thiết bị",
              body: (
                <div className="space-y-3">
                  <p>
                    Lần đầu chưa rõ máy? Hỏi HLV tại chi nhánh hoặc xem hồ sơ PT trên web. Có thể thuê gói
                    PT 1-1 khi sẵn sàng.
                  </p>
                  <Link href="/trainers" className="inline-flex text-sm font-semibold text-[#da1f27]">
                    Xem HLV →
                  </Link>
                </div>
              ),
            },
            {
              id: "premium",
              title: "Theo dõi tiến độ (Premium)",
              body: (
                <div className="space-y-3">
                  <p>
                    Ghi set, nhật ký ăn và Coach AI nằm trong Premium. Tài khoản mới có thể dùng thử 7 ngày
                    miễn phí (một lần / user).
                  </p>
                  <Link href="/premium" className="inline-flex text-sm font-semibold text-[#da1f27]">
                    Xem Premium →
                  </Link>
                </div>
              ),
            },
          ]}
        />
      </div>

      <section className="mt-16 rounded-2xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white p-6 sm:p-8">
        <h2 className="font-display text-2xl tracking-wide text-white light:text-zinc-900">BA BƯỚC NHANH</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { n: "01", t: "Chọn chi nhánh & gói", href: "/tim-phong-tap" },
            { n: "02", t: "Tạo tài khoản web", href: "/signup" },
            { n: "03", t: "Lookup bài tập & tập", href: "/exercises" },
          ].map((s) => (
            <Link
              key={s.n}
              href={s.href}
              className="rounded-xl border border-white/8 light:border-black/10 bg-[#0a0a0a] light:bg-[#f6f5f3] p-4 transition hover:border-[#da1f27]/40"
            >
              <p className="font-display text-2xl text-[#da1f27]">{s.n}</p>
              <p className="mt-2 font-semibold text-white light:text-zinc-900">{s.t}</p>
            </Link>
          ))}
        </ol>
      </section>
    </DiscoverShell>
  );
}
