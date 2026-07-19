"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthProvider";
import { displayName } from "@/lib/user-utils";

export default function HeroSection() {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return (
      <section className="relative overflow-hidden border-b border-[#da1f27]/20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(218,31,39,0.18),transparent_55%)]" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Signed in
          </p>
          <h1 className="mt-5 font-display text-4xl tracking-wide text-white sm:text-5xl">
            WELCOME BACK, {displayName(user).toUpperCase()}.
          </h1>
          <p className="mt-4 max-w-xl text-base text-zinc-400">
            Your lookup area is ready — browse exercises, run calculators, or jump straight to your
            member hub.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/member"
              className="inline-flex items-center gap-2 rounded-md bg-[#da1f27] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(218,31,39,0.35)] hover:bg-[#e8353d]"
            >
              Open member hub
              <span aria-hidden>→</span>
            </Link>
            <Link
              href="/exercises"
              className="inline-flex items-center gap-2 rounded-md border border-white/14 bg-white/4 px-6 py-3 text-sm font-semibold text-zinc-200 hover:border-[#da1f27]/35 hover:text-white"
            >
              Exercise library
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden border-b border-white/8">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-25"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1600&q=80')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/40 via-[#0a0a0a]/85 to-[#0a0a0a]" />

      <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <p className="inline-flex items-center gap-2 rounded-full border border-[#da1f27]/30 bg-[#da1f27]/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-[#ff8a90]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#da1f27]" />
          More than a gym
        </p>

        <h1 className="mt-6 max-w-3xl font-display text-4xl leading-tight tracking-wide text-white sm:text-5xl lg:text-6xl">
          TRAIN AT TRONGCON.
          <br />
          <span className="text-[#da1f27]">LOOKUP. PROGRESS.</span>
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          World-class equipment, group classes, and a member app to browse exercises, follow
          programs, and use nutrition tools — free with your account. Premium insights unlock with
          full membership.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-md bg-[#da1f27] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(218,31,39,0.35)] transition hover:bg-[#e8353d]"
          >
            Book a free trial
            <span aria-hidden>→</span>
          </Link>
          <Link
            href="/#services"
            className="inline-flex items-center gap-2 rounded-md border border-white/14 bg-white/4 px-6 py-3 text-sm font-semibold text-zinc-200 transition hover:border-[#da1f27]/35 hover:text-white"
          >
            Explore services
          </Link>
        </div>
      </div>
    </section>
  );
}
