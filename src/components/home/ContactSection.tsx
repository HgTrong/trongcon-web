"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthProvider";
import { HERO_SLIDES } from "@/lib/home-media";
import { siteConfig } from "@/lib/site";
import { displayName, homePathForUser, isPTUser } from "@/lib/user-utils";

export default function ContactSection() {
  const { user } = useAuth();
  const pt = isPTUser(user);
  const home = homePathForUser(user);

  return (
    <section id="contact" className="relative overflow-hidden border-t border-white/8 light:border-black/10">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-30"
        style={{ backgroundImage: `url('${HERO_SLIDES[2].src}')` }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/92 to-[#0a0a0a]/70 light:from-[#f6f5f3] light:via-[#f6f5f3]/92 light:to-[#f6f5f3]/70" />

      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Liên hệ</p>
        <h2 className="mt-2 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-5xl">KẾT NỐI VỚI CHÚNG TÔI</h2>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <div className="space-y-4 text-sm text-zinc-300 light:text-zinc-600">
            <p>
              <span className="text-zinc-500">Điện thoại:</span>{" "}
              <a href={`tel:${siteConfig.contact.phone}`} className="text-white light:text-zinc-900 hover:text-[#da1f27]">
                {siteConfig.contact.phone}
              </a>
            </p>
            <p>
              <span className="text-zinc-500">Email:</span>{" "}
              <a href={`mailto:${siteConfig.contact.email}`} className="text-white light:text-zinc-900 hover:text-[#da1f27]">
                {siteConfig.contact.email}
              </a>
            </p>
            <p>
              <span className="text-zinc-500">Giờ mở cửa:</span> {siteConfig.contact.hours}
            </p>
          </div>

          <div className="rounded-2xl border border-white/12 light:border-black/10 bg-black/40 light:bg-white/40 p-6 backdrop-blur-md">
            {user ? (
              <>
                <h3 className="font-semibold text-white light:text-zinc-900">Chào {displayName(user)} 👋</h3>
                <p className="mt-2 text-sm text-zinc-400 light:text-zinc-600">
                  {pt
                    ? "Vào Studio PT để quản lý lịch, gói tập và học viên của bạn."
                    : "Vào khu hội viên để tiếp tục lịch tập, thư viện bài tập và công cụ số."}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href={home}
                    className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
                  >
                    {pt ? "Mở Studio PT" : "Mở khu hội viên"}
                  </Link>
                  <Link
                    href="/profile"
                    className="rounded-md border border-white/14 light:border-black/10 px-4 py-2 text-sm font-semibold text-zinc-200 light:text-zinc-900 hover:border-[#da1f27]/40"
                  >
                    Hồ sơ của tôi
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h3 className="font-semibold text-white light:text-zinc-900">Đã là hội viên?</h3>
                <p className="mt-2 text-sm text-zinc-400 light:text-zinc-600">
                  Đăng nhập để mở thư viện bài tập và công cụ số dành cho hội viên.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/login"
                    className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    href="/signup"
                    className="rounded-md border border-white/14 light:border-black/10 px-4 py-2 text-sm font-semibold text-zinc-200 light:text-zinc-900 hover:border-[#da1f27]/40"
                  >
                    Đăng ký
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
