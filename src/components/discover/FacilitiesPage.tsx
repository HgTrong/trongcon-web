"use client";

import Link from "next/link";
import { useState } from "react";
import DiscoverAccordion from "@/components/discover/DiscoverAccordion";
import DiscoverShell from "@/components/discover/DiscoverShell";
import { HIGHLIGHT_IMAGES, HERO_SLIDES } from "@/lib/home-media";

const gallery = [
  { src: HERO_SLIDES[0].src, label: "Sàn tạ tự do" },
  { src: HERO_SLIDES[1].src, label: "Khu strength" },
  { src: HIGHLIGHT_IMAGES[0], label: "Cardio zone" },
  { src: HIGHLIGHT_IMAGES[1], label: "Functional" },
];

const amenities = [
  { title: "Check-in hội viên", desc: "Xác nhận thẻ / tài khoản tại quầy hoặc quét khi vào sàn" },
  { title: "Wi‑Fi miễn phí", desc: "Mở lookup bài tập, giáo án trên web ngay tại phòng tập" },
  { title: "Tủ locker", desc: "Giữ đồ cá nhân — mang ổ khóa riêng để an toàn hơn" },
  { title: "Phòng thay đồ & tắm", desc: "Vệ sinh sạch sẽ sau buổi tập" },
  { title: "Khu nước uống", desc: "Bổ sung nước giữa set" },
  { title: "Bãi gửi xe", desc: "Theo chính sách từng chi nhánh" },
];

export default function FacilitiesPage() {
  const [active, setActive] = useState(0);

  return (
    <DiscoverShell
      title="TRONGCON CÓ NHỮNG GÌ BẠN CẦN"
      subtitle="Sàn tập hiện đại + công cụ số trên web: bản đồ cơ, thư viện bài tập, giáo án và Coach AI — cá nhân hóa theo mục tiêu của bạn."
    >
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Thiết bị</p>
        <h2 className="mt-2 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-4xl">
          SỨC MẠNH · CARDIO · FUNCTIONAL
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-zinc-400 light:text-zinc-600">
          Mỗi chi nhánh bố trí máy theo nhóm cơ rõ ràng. Không chắc form? Mở thư viện bài tập TrongCon trên
          điện thoại / máy tính để xem hướng dẫn ngay tại máy.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-2 lg:items-start">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 light:border-black/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={gallery[active].src}
                alt={gallery[active].label}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                <p className="text-sm font-semibold text-white">{gallery[active].label}</p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {gallery.map((g, i) => (
                <button
                  key={g.src}
                  type="button"
                  onClick={() => setActive(i)}
                  className={`relative aspect-[4/3] overflow-hidden rounded-lg border transition ${
                    i === active ? "border-[#da1f27]" : "border-white/10 light:border-black/10 opacity-70 hover:opacity-100"
                  }`}
                  aria-label={g.label}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <DiscoverAccordion
            defaultOpen="strength"
            items={[
              {
                id: "strength",
                title: "Hệ thống máy sức mạnh",
                body: (
                  <ul className="list-disc space-y-1.5 pl-5">
                    <li>Cable tower / máy kéo cáp đa năng</li>
                    <li>Smith machine & ghế tập đa năng</li>
                    <li>Khu tạ tự do (tạ đơn, tạ đòn)</li>
                    <li>Máy cô lập nhóm cơ (ngực, lưng, chân, vai)</li>
                    <li>Khu bụng & giãn cơ / phục hồi nhẹ</li>
                  </ul>
                ),
              },
              {
                id: "cardio",
                title: "Thiết bị cardio",
                body: (
                  <ul className="list-disc space-y-1.5 pl-5">
                    <li>Máy chạy bộ (treadmill)</li>
                    <li>Leo dốc / stair climber</li>
                    <li>Xe đạp đứng & đạp nằm</li>
                    <li>Máy chèo thuyền</li>
                  </ul>
                ),
              },
              {
                id: "functional",
                title: "Tập chức năng (Functional)",
                body: (
                  <ul className="list-disc space-y-1.5 pl-5">
                    <li>Dây thừng, kettlebell, bóng tập, dây kháng lực</li>
                    <li>Khung multifunctional / TRX-style</li>
                    <li>Khu vực buổi PT 1-1</li>
                  </ul>
                ),
              },
              {
                id: "digital",
                title: "Công cụ số TrongCon (trên web)",
                body: (
                  <div className="space-y-3">
                    <p>
                      Không cần cài app riêng — đăng nhập web TrongCon để lookup bài tập theo nhóm cơ, xem
                      form, lưu giáo án và dùng Coach AI.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Link href="/body-map" className="rounded-md bg-[#da1f27] px-3 py-1.5 text-xs font-semibold text-white">
                        Bản đồ cơ
                      </Link>
                      <Link href="/exercises" className="rounded-md border border-white/15 light:border-black/10 px-3 py-1.5 text-xs font-semibold text-zinc-200 light:text-zinc-600">
                        Thư viện bài tập
                      </Link>
                      <Link href="/trainers" className="rounded-md border border-white/15 light:border-black/10 px-3 py-1.5 text-xs font-semibold text-zinc-200 light:text-zinc-600">
                        Gặp HLV
                      </Link>
                    </div>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </section>

      <section className="mt-20 grid gap-8 lg:grid-cols-2 lg:items-center">
        <div className="relative min-h-[16rem] overflow-hidden rounded-2xl border border-white/10 light:border-black/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={HIGHLIGHT_IMAGES[2]} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Tiện ích</p>
          <h2 className="mt-2 font-display text-3xl tracking-wide text-white light:text-zinc-900">TIỆN ÍCH PHÒNG TẬP</h2>
          <ul className="mt-6 space-y-4">
            {amenities.map((a) => (
              <li key={a.title} className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#da1f27]/15 text-xs text-[#ff8a90]">
                  ✓
                </span>
                <div>
                  <p className="font-semibold text-white light:text-zinc-900">{a.title}</p>
                  <p className="text-sm text-zinc-500">{a.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-20 rounded-2xl border border-[#da1f27]/30 bg-gradient-to-br from-[#da1f27]/15 to-[#141414] p-8 text-center sm:p-10">
        <h2 className="font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-4xl">SẴN SÀNG BƯỚC VÀO SÀN?</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400 light:text-zinc-600">
          Xem gói hội viên, tìm chi nhánh gần bạn, hoặc tạo tài khoản để dùng công cụ số ngay.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/#membership"
            className="rounded-md bg-[#da1f27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d]"
          >
            Xem gói hội viên
          </Link>
          <Link
            href="/tim-phong-tap"
            className="rounded-md border border-white/15 light:border-black/10 px-5 py-2.5 text-sm font-semibold text-zinc-200 light:text-zinc-600 hover:border-[#da1f27]/40"
          >
            Tìm phòng tập
          </Link>
          <Link
            href="/chuan-bi"
            className="rounded-md border border-white/15 light:border-black/10 px-5 py-2.5 text-sm font-semibold text-zinc-200 light:text-zinc-600 hover:border-[#da1f27]/40"
          >
            Checklist lần đầu
          </Link>
        </div>
      </section>
    </DiscoverShell>
  );
}
