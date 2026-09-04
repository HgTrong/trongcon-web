"use client";

import Link from "next/link";
import UtilityCard from "@/components/member/UtilityCard";
import { useAuth } from "@/context/AuthProvider";
import { memberUtilities } from "@/lib/site";
import { isPremium, isPTUser } from "@/lib/user-utils";

export default function MemberUtilities() {
  const { user, loading } = useAuth();
  const premium = isPremium(user) || isPTUser(user);

  if (!loading && user) {
    return (
      <section id="utilities" className="border-y border-[#da1f27]/15 bg-[#111] light:bg-[#f6f5f3]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-500">
                Unlocked for you
              </p>
              <h2 className="mt-2 font-display text-2xl tracking-wide text-white light:text-zinc-900 sm:text-3xl">
                YOUR DIGITAL TOOLKIT
              </h2>
            </div>
            <Link href="/member" className="text-sm font-medium text-[#da1f27] hover:underline">
              Full hub →
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {memberUtilities.map((item) => (
              <UtilityCard
                key={item.href}
                {...item}
                locked={item.membershipTier && !premium}
                lockReason="Premium"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="utilities" className="border-y border-white/8 light:border-black/10 bg-[#111] light:bg-[#f6f5f3]">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Member app
          </p>
          <h2 className="mt-2 font-display text-2xl tracking-wide text-white light:text-zinc-900 sm:text-3xl">
            DIGITAL TOOLS AFTER YOU SIGN UP
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400 light:text-zinc-600 sm:text-base">
            Browse workouts, programs, and coaches for free. Create an account to save favorites —
            Premium unlocks logging, AI coach, and food diary.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {memberUtilities.map((item) => (
            <div
              key={item.href}
              className="rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white p-5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold text-white light:text-zinc-900">{item.label}</h3>
                {item.membershipTier ? (
                  <span className="rounded bg-[#da1f27]/15 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-[#ff8a90]">
                    Premium
                  </span>
                ) : (
                  <span className="rounded bg-white/8 light:bg-black/5 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-zinc-500">
                    Free browse
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-zinc-500">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/signup"
            className="rounded-md bg-[#da1f27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d]"
          >
            Create free account
          </Link>
          <Link
            href="/login"
            className="rounded-md border border-white/14 light:border-black/10 px-5 py-2.5 text-sm font-semibold text-zinc-200 light:text-zinc-900 hover:border-[#da1f27]/35"
          >
            Sign in to lookup
          </Link>
        </div>
      </div>
    </section>
  );
}
