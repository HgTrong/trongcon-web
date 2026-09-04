"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import { hasPremiumAccess } from "@/lib/user-utils";

type Props = {
  /** What this action unlocks — shown in the soft paywall. */
  label: string;
  description?: string;
  children: (args: { run: (fn: () => void | Promise<void>) => void; locked: boolean }) => React.ReactNode;
};

/**
 * Soft-lock for Premium member tools (start session, clone, enroll…).
 * Catalog browsing stays free; only the action is gated.
 */
export default function PremiumActionGate({
  label,
  description = "Upgrade to log sets, clone workouts, and track progress. Browsing the catalog stays free.",
  children,
}: Props) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [showHint, setShowHint] = useState(false);
  const premium = hasPremiumAccess(user);
  const locked = !loading && !premium;

  function run(fn: () => void | Promise<void>) {
    if (loading) return;
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(pathname || "/")}`);
      return;
    }
    if (!premium) {
      setShowHint(true);
      return;
    }
    void fn();
  }

  return (
    <>
      {children({ run, locked })}
      {showHint ? (
        <div className="basis-full rounded-xl border border-[#da1f27]/30 bg-[#da1f27]/10 px-4 py-3 text-left sm:max-w-md">
          <p className="text-sm font-medium text-white light:text-zinc-900">{label} needs Premium</p>
          <p className="mt-1 text-xs text-zinc-400 light:text-zinc-600">{description}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/premium"
              className="rounded-md bg-[#da1f27] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#e8353d]"
            >
              View plans
            </Link>
            <button
              type="button"
              onClick={() => setShowHint(false)}
              className="rounded-md border border-white/12 light:border-black/10 px-3 py-1.5 text-xs text-zinc-400 light:text-zinc-600 hover:text-white"
            >
              Keep browsing
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
