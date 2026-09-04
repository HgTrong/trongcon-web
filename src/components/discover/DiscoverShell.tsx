"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { discoverTabs } from "@/lib/discover";
import { HERO_SLIDES } from "@/lib/home-media";

type Props = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
};

export default function DiscoverShell({ title, subtitle, children }: Props) {
  const pathname = usePathname();

  return (
    <div className="bg-[#0a0a0a] light:bg-[#f6f5f3]">
      <section className="relative overflow-hidden border-b border-white/8 light:border-black/10">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: `url('${HERO_SLIDES[0].src}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/88 to-[#0a0a0a]/55" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(218,31,39,0.28),transparent_55%)]" />

        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-16 sm:px-6 sm:pb-12 sm:pt-20">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a90]">TrongCon</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl tracking-wide text-white sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">{subtitle}</p>
          ) : null}
        </div>
      </section>

      <nav
        className="sticky top-16 z-40 border-b border-white/8 light:border-black/10 bg-[#0a0a0a]/95 light:bg-[#f6f5f3]/95 backdrop-blur-md"
        aria-label="Khám phá TrongCon"
      >
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-2 sm:px-6 scrollbar-hide">
          {discoverTabs.map((tab) => {
            const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`shrink-0 rounded-md px-3 py-2 text-sm font-medium transition sm:px-4 ${
                  active
                    ? "bg-[#da1f27] text-white shadow-[0_6px_20px_rgba(218,31,39,0.35)]"
                    : "text-zinc-400 light:text-zinc-600 hover:bg-white/5 light:hover:bg-black/5 hover:text-white light:hover:text-zinc-900"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">{children}</div>
    </div>
  );
}
