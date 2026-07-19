"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import RequireAuth from "@/components/auth/RequireAuth";

export default function MemberPageShell({
  title,
  subtitle,
  wide = false,
  children,
}: {
  title: string;
  subtitle?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const shellPad = wide ? "px-3 py-8 sm:px-5" : "px-4 py-8 sm:px-6";
  const contentPad = wide ? "px-3 py-8 sm:px-5" : "px-4 py-10 sm:px-6";
  const maxW = wide ? "max-w-[88rem]" : "max-w-6xl";

  return (
    <RequireAuth>
      <div className="border-b border-[#da1f27]/20 bg-gradient-to-b from-[#da1f27]/8 to-transparent">
        <div className={`mx-auto ${maxW} ${shellPad}`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              {pathname !== "/member" ? (
                <Link
                  href="/member"
                  className="mb-2 inline-flex text-xs font-medium uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]"
                >
                  ← Member hub
                </Link>
              ) : null}
              <h1 className="font-display text-3xl tracking-wide text-white sm:text-4xl">{title}</h1>
              {subtitle ? <p className="mt-2 max-w-2xl text-sm text-zinc-400">{subtitle}</p> : null}
            </div>
            <Link
              href="/"
              className="text-sm text-zinc-500 transition hover:text-white"
            >
              ← Home
            </Link>
          </div>
        </div>
      </div>
      <div className={`mx-auto ${maxW} ${contentPad}`}>{children}</div>
    </RequireAuth>
  );
}
