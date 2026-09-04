"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import { fetchBranches } from "@/lib/gym-api";
import { HERO_BANNER, HERO_SLIDES } from "@/lib/home-media";
import { displayName, homePathForUser, isPTUser } from "@/lib/user-utils";

const FEATURES = [
  {
    title: "Phòng tập chất lượng",
    desc: "Đối tác uy tín, thiết bị hiện đại.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
        <path
          d="M6 9v6M18 9v6M9 7h6v10H9zM4 10h2v4H4zM18 10h2v4h-2z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    title: "Bài tập khoa học",
    desc: "Hướng dẫn chi tiết, dễ áp dụng.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
        <path
          d="M5 4h10a2 2 0 012 2v14l-4-2-4 2V6a2 2 0 00-2-2H5z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M9 8h4M9 12h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Cộng đồng tích cực",
    desc: "Kết nối – chia sẻ – tiến bộ cùng nhau.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
        <circle cx="9" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="16" cy="9" r="2" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M4 18c0-2.5 2.2-4.5 5-4.5s5 2 5 4.5M13 18c.3-1.8 1.8-3.2 3.8-3.5 1.7.3 3.2 1.5 3.2 3.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
] as const;

const TRUST = [
  { title: "Hơn 10 cơ sở", sub: "Phủ các quận trung tâm" },
  { title: "Cập nhật liên tục", sub: "Ưu đãi & thông tin mới nhất" },
  { title: "Hoàn toàn miễn phí", sub: "Dễ dàng – Nhanh chóng – Tiện lợi" },
] as const;

export default function HeroSection() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [cities, setCities] = useState<string[]>([]);
  const [city, setCity] = useState("");

  useEffect(() => {
    fetchBranches({ limit: 50 })
      .then((res) => {
        const unique = Array.from(
          new Set((res.data || []).map((b) => b.city?.trim()).filter(Boolean) as string[]),
        ).sort((a, b) => a.localeCompare(b, "vi"));
        setCities(unique);
      })
      .catch(() => setCities([]));
  }, []);

  function onFindBranch(e: FormEvent) {
    e.preventDefault();
    const q = city.trim() ? `/tim-phong-tap?q=${encodeURIComponent(city.trim())}` : "/tim-phong-tap";
    router.push(q);
  }

  if (!loading && user) {
    const pt = isPTUser(user);
    const home = homePathForUser(user);
    return (
      <section className="relative min-h-[70vh] overflow-hidden border-b border-[#da1f27]/20">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 motion-kenburns"
          style={{ backgroundImage: `url('${HERO_SLIDES[0].src}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/88 to-[#0a0a0a]/55" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(218,31,39,0.22),transparent_55%)]" />

        <div className="relative mx-auto flex min-h-[70vh] max-w-6xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 sm:pb-20">
          <p className="motion-fade-up inline-flex w-fit items-center gap-2 border-l-2 border-emerald-500 pl-3 text-xs font-medium uppercase tracking-[0.14em] text-emerald-400">
            {pt ? "HLV đã đăng nhập" : "Đã đăng nhập"}
          </p>
          <h1 className="motion-fade-up mt-5 font-display text-5xl tracking-wide text-white sm:text-6xl lg:text-7xl">
            TRONGCON
          </h1>
          <p className="motion-fade-up-delay mt-2 font-display text-2xl tracking-wide text-[#da1f27] sm:text-3xl">
            CHÀO MỪNG TRỞ LẠI, {displayName(user).toUpperCase()}.
          </p>
          <p className="motion-fade-up-delay mt-4 max-w-xl text-base text-zinc-400">
            {pt
              ? "Mở Studio PT để đăng buổi tập và giáo án dưới hồ sơ HLV của bạn."
              : "Vào hub hội viên, thư viện bài tập, hoặc gặp HLV tại phòng tập."}
          </p>
          <div className="motion-fade-up-delay-2 mt-8 flex flex-wrap gap-3">
            <Link
              href={home}
              className="inline-flex items-center gap-2 rounded-md bg-[#da1f27] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(218,31,39,0.35)] transition hover:bg-[#e8353d]"
            >
              {pt ? "Mở Studio PT" : "Mở hub hội viên"}
              <span aria-hidden>→</span>
            </Link>
            <Link
              href="/tim-phong-tap"
              className="inline-flex items-center gap-2 rounded-md border border-white/14 bg-black/30 px-6 py-3 text-sm font-semibold text-zinc-200 backdrop-blur-sm transition hover:border-[#da1f27]/35 hover:text-white"
            >
              Tìm phòng tập
            </Link>
            <Link
              href={pt ? "/trainers" : "/exercises"}
              className="inline-flex items-center gap-2 rounded-md border border-transparent px-4 py-3 text-sm font-medium text-zinc-400 transition hover:text-white"
            >
              {pt ? "HLV công khai" : "Thư viện bài tập"} →
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden border-b border-white/8 light:border-black/10 bg-[#050505] light:bg-[#f6f5f3]">
      {/* Full-bleed athlete plane — right-weighted */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-[#050505] bg-cover bg-center motion-kenburns lg:bg-[position:70%_center]"
          style={{ backgroundImage: `url('${HERO_BANNER}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/88 to-[#050505]/10 lg:via-[#050505]/70 lg:to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#050505]/45" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(218,31,39,0.16),transparent_50%)]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pb-8 pt-28 sm:px-6 sm:pt-32 lg:pb-10 lg:pt-36">
        <div className="max-w-xl lg:max-w-[34rem]">
          <p className="motion-fade-up text-xs font-semibold uppercase tracking-[0.2em] text-[#da1f27]">
            TrongCon – Gym &amp; Training
          </p>

          <h1 className="motion-fade-up mt-4 font-display text-[2.75rem] leading-[0.95] tracking-wide text-white sm:text-6xl lg:text-[4.25rem]">
            MỖI BUỔI TẬP
            <br />
            MỘT BƯỚC TIẾN
          </h1>

          <p className="motion-fade-up-delay mt-5 max-w-lg text-sm leading-relaxed text-zinc-300 sm:text-base">
            Tìm phòng tập phù hợp, khám phá bài tập chuẩn khoa học và đồng hành cùng cộng đồng luyện tập
            tích cực.
          </p>

          <ul className="motion-fade-up-delay mt-8 space-y-4">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#da1f27]/15 text-[#da1f27]">
                  {f.icon}
                </span>
                <div>
                  <p className="font-display text-sm tracking-wide text-white uppercase sm:text-base">
                    {f.title}
                  </p>
                  <p className="mt-0.5 text-sm text-zinc-500">{f.desc}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="motion-fade-up-delay-2 mt-9 flex flex-wrap gap-3">
            <Link
              href="/#membership"
              className="inline-flex items-center gap-2 rounded-md bg-[#da1f27] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(218,31,39,0.35)] transition hover:bg-[#e8353d]"
            >
              Khám phá ngay
              <span aria-hidden>→</span>
            </Link>
            <Link
              href="/tim-phong-tap"
              className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-black/25 px-5 py-3 text-sm font-semibold text-zinc-100 light:text-zinc-900 backdrop-blur-sm transition hover:border-[#da1f27]/45 hover:text-white"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 text-[#da1f27]" aria-hidden>
                <path
                  d="M12 21s7-5.2 7-11a7 7 0 10-14 0c0 5.8 7 11 7 11z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <circle cx="12" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.6" />
              </svg>
              Tìm phòng tập gần bạn
            </Link>
          </div>
        </div>

        {/* Floating find-gym bar */}
        <form
          onSubmit={onFindBranch}
          className="motion-fade-up-delay-2 mt-12 overflow-hidden rounded-xl border border-white/10 light:border-black/10 bg-[#0d0d0d]/92 light:bg-white shadow-[0_20px_50px_rgba(0,0,0,0.55)] backdrop-blur-md lg:mt-16"
        >
          <div className="flex flex-col lg:flex-row lg:items-stretch">
            <div className="flex flex-1 items-center gap-3 border-b border-white/8 light:border-black/10 px-5 py-4 lg:border-b-0 lg:border-r">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#da1f27]/15 text-[#da1f27]">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
                  <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </span>
              <div>
                <p className="font-display text-sm tracking-[0.12em] text-white light:text-zinc-900 uppercase">
                  Tìm phòng tập phù hợp
                </p>
                <p className="text-xs text-zinc-500">Chọn thành phố của bạn</p>
              </div>
            </div>

            <div className="flex flex-[1.2] items-center border-b border-white/8 light:border-black/10 px-5 py-3 lg:border-b-0 lg:border-r">
              <label className="sr-only" htmlFor="hero-city">
                Thành phố
              </label>
              <select
                id="hero-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full appearance-none bg-transparent py-2 text-sm text-white light:text-zinc-900 outline-none"
              >
                <option value="" className="bg-[#0d0d0d] light:bg-white">
                  Tất cả thành phố
                </option>
                {cities.map((c) => (
                  <option key={c} value={c} className="bg-[#0d0d0d] light:bg-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 bg-[#da1f27] px-8 py-4 text-sm font-semibold text-white transition hover:bg-[#e8353d] lg:min-w-[10.5rem]"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden>
                <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              Tìm ngay
            </button>
          </div>
        </form>

        {/* Trust row */}
        <ul className="motion-fade-up-delay-2 mt-8 grid gap-5 border-t border-white/8 light:border-black/10 pt-8 sm:grid-cols-3">
          {TRUST.map((t) => (
            <li key={t.title} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#da1f27]/15 text-[#da1f27]">
                <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5" aria-hidden>
                  <path
                    d="M5 12.5l4.5 4.5L19 7.5"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{t.title}</p>
                <p className="mt-0.5 text-xs text-zinc-500">{t.sub}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
