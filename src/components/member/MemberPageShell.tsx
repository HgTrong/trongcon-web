"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/context/AuthProvider";
import { homePathForUser, isPTUser } from "@/lib/user-utils";

export default function MemberPageShell({
  title,
  subtitle,
  wide = false,
  /** When false, guests and free users can browse (catalog discovery). */
  requireAuth = true,
  children,
}: {
  title: string;
  subtitle?: string;
  wide?: boolean;
  requireAuth?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const home = user ? homePathForUser(user) : "/";
  const pt = isPTUser(user);
  const shellPad = wide ? "px-3 py-8 sm:px-5" : "px-4 py-8 sm:px-6";
  const contentPad = wide ? "px-3 py-8 sm:px-5" : "px-4 py-10 sm:px-6";
  const maxW = wide ? "max-w-[88rem]" : "max-w-6xl";

  const body = (
    <>
      <div className="border-b border-[#da1f27]/20 bg-gradient-to-b from-[#da1f27]/8 to-transparent">
        <div className={`mx-auto ${maxW} ${shellPad}`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              {pathname !== home ? (
                <Link
                  href={home}
                  className="mb-2 inline-flex text-xs font-medium uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]"
                >
                  ← {user ? (pt ? "Studio PT" : "Không gian tập luyện") : "Công cụ số"}
                </Link>
              ) : null}
              <h1 className="font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-4xl">{title}</h1>
              {subtitle ? <p className="mt-2 max-w-2xl text-sm text-zinc-400 light:text-zinc-600">{subtitle}</p> : null}
            </div>
            <Link href="/" className="text-sm text-zinc-500 transition hover:text-white">
              Công cụ số
            </Link>
          </div>
        </div>
      </div>
      <div className={`mx-auto ${maxW} ${contentPad}`}>{children}</div>
    </>
  );

  if (!requireAuth) {
    return body;
  }

  return <RequireAuth>{body}</RequireAuth>;
}
