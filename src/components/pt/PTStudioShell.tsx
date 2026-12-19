"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/context/AuthProvider";
import { displayName, isPTUser } from "@/lib/user-utils";

const TABS = [
  { href: "/pt", label: "Tổng quan", exact: true },
  { href: "/pt/content", label: "Nội dung" },
  { href: "/pt/students", label: "Học viên" },
  { href: "/pt/schedule", label: "Lịch dạy" },
  { href: "/pt/packages", label: "Gói tập" },
];

function tabActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function StudioChrome({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();

  if (!isPTUser(user)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#da1f27]">Studio PT</p>
        <p className="mt-3 text-sm text-zinc-400 light:text-zinc-600">
          Studio dành cho huấn luyện viên. Liên hệ quản trị viên để được cấp quyền HLV.
        </p>
        <Link href="/member" className="mt-4 inline-block text-sm text-[#da1f27] hover:underline">
          ← Về không gian tập luyện
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="relative overflow-hidden border-b border-[#da1f27]/20 bg-gradient-to-b from-[#da1f27]/10 to-transparent">
        <div className="pointer-events-none absolute -right-16 top-0 h-48 w-48 rounded-full bg-[#da1f27]/15 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#da1f27]">Studio PT</p>
              <h1 className="mt-2 font-display text-4xl tracking-wide text-white light:text-zinc-900 sm:text-5xl">
                {user ? displayName(user).toUpperCase() : "STUDIO PT"}
              </h1>
              <p className="mt-2 max-w-xl text-sm text-zinc-400 light:text-zinc-600">
                Quản lý nội dung bạn đăng và học viên bạn đang kèm.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/train/workouts/new"
                className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
              >
                + Buổi tập
              </Link>
              <Link
                href="/train/routines/new"
                className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/40"
              >
                + Giáo án
              </Link>
              <Link
                href="/coach/meal-plans/new"
                className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/40"
              >
                + Thực đơn
              </Link>
            </div>
          </div>

          <nav className="-mb-px mt-6 flex gap-1 overflow-x-auto" aria-label="Studio PT">
            {TABS.map((t) => {
              const active = tabActive(pathname, t.href, t.exact);
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "border-[#da1f27] text-white light:text-zinc-900"
                      : "border-transparent text-zinc-500 hover:text-zinc-200 light:hover:text-zinc-800"
                  }`}
                >
                  {t.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</div>
    </>
  );
}

export default function PTStudioShell({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <StudioChrome>{children}</StudioChrome>
    </RequireAuth>
  );
}
