"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import { displayName, homePathForUser } from "@/lib/user-utils";

type PortalLink = {
  href: string;
  label: string;
  description?: string;
};

type PortalGroup = {
  type: "group";
  label: string;
  prefixes: string[];
  items: PortalLink[];
};

type PortalEntry =
  | { type: "link"; href: string; label: string; exact?: boolean }
  | PortalGroup;

/** Flat list — used by mobile chip strip & path checks. */
export const toolsPortalNav: PortalLink[] = [
  { href: "/cong-cu", label: "Tổng quan" },
  { href: "/body-map", label: "Bản đồ cơ", description: "Chọn nhóm cơ → bài tập" },
  { href: "/exercises", label: "Bài tập", description: "Thư viện form & video" },
  { href: "/routines", label: "Giáo án", description: "Chương trình nhiều ngày" },
  { href: "/workouts", label: "Buổi tập", description: "Session mẫu theo mục tiêu" },
  { href: "/meal-plans", label: "Thực đơn", description: "Menu cả ngày tham khảo" },
  { href: "/foods", label: "Thực phẩm", description: "Tra macro theo khẩu phần" },
  { href: "/tools", label: "Máy tính", description: "TDEE · macro · 1RM" },
  { href: "/articles", label: "Bài viết", description: "Kiến thức tập & dinh dưỡng" },
];

const desktopNav: PortalEntry[] = [
  { type: "link", href: "/cong-cu", label: "Tổng quan", exact: true },
  {
    type: "group",
    label: "Tập luyện",
    prefixes: ["/body-map", "/exercises", "/routines", "/workouts"],
    items: [
      { href: "/body-map", label: "Bản đồ cơ", description: "Chọn nhóm cơ → bài tập" },
      { href: "/exercises", label: "Bài tập", description: "Thư viện form & video" },
      { href: "/routines", label: "Giáo án", description: "Chương trình nhiều ngày" },
      { href: "/workouts", label: "Buổi tập", description: "Session mẫu theo mục tiêu" },
    ],
  },
  {
    type: "group",
    label: "Dinh dưỡng",
    prefixes: ["/meal-plans", "/foods", "/tools"],
    items: [
      { href: "/meal-plans", label: "Thực đơn", description: "Menu cả ngày tham khảo" },
      { href: "/foods", label: "Thực phẩm", description: "Tra macro theo khẩu phần" },
      { href: "/tools", label: "Máy tính", description: "TDEE · macro · 1RM" },
    ],
  },
  { type: "link", href: "/articles", label: "Bài viết" },
];

export function isToolsPortalPath(pathname: string) {
  return (
    pathname === "/cong-cu" ||
    pathname.startsWith("/cong-cu/") ||
    pathname.startsWith("/body-map") ||
    pathname.startsWith("/exercises") ||
    pathname.startsWith("/routines") ||
    pathname.startsWith("/workouts") ||
    pathname.startsWith("/meal-plans") ||
    pathname.startsWith("/tools") ||
    pathname.startsWith("/foods") ||
    pathname.startsWith("/articles")
  );
}

function linkActive(pathname: string, href: string, exact?: boolean) {
  if (exact || href === "/cong-cu") return pathname === "/cong-cu";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function groupActive(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function DesktopGroup({
  label,
  items,
  prefixes,
  pathname,
}: {
  label: string;
  items: PortalLink[];
  prefixes: string[];
  pathname: string;
}) {
  const active = groupActive(pathname, prefixes);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition ${
          active || open
            ? "bg-[#da1f27]/15 text-[#ff8a90]"
            : "text-zinc-300 light:text-zinc-600 hover:bg-white/5 light:hover:bg-black/5 hover:text-white light:hover:text-zinc-900"
        }`}
        aria-expanded={open}
      >
        {label}
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          className={`opacity-70 transition ${open ? "rotate-180" : ""}`}
          aria-hidden
        >
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      {open ? (
        <div className="absolute left-0 top-full z-50 mt-1.5 min-w-[17rem] overflow-hidden rounded-xl border border-white/10 light:border-black/10 bg-[#121212] light:bg-white py-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.55)]">
          {items.map((item) => {
            const on = linkActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block px-4 py-2.5 transition hover:bg-white/5 light:hover:bg-black/5 ${on ? "bg-[#da1f27]/10" : ""}`}
              >
                <span className={`text-sm font-medium ${on ? "text-[#ff8a90]" : "text-white light:text-zinc-900"}`}>
                  {item.label}
                </span>
                {item.description ? (
                  <span className="mt-0.5 block text-xs text-zinc-500">{item.description}</span>
                ) : null}
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export default function ToolsChrome() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/8 light:border-black/10 bg-[#0a0a0a]/95 light:bg-[#f6f5f3]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6">
        <Link href="/cong-cu" className="flex shrink-0 items-center gap-2.5">
          <Image
            src="/logo-trongcon.png"
            alt="TrongCon"
            width={36}
            height={36}
            className="h-9 w-9 object-contain"
            priority
          />
          <div className="hidden min-[420px]:block">
            <p className="font-display text-base leading-none tracking-widest text-white light:text-zinc-900">TRONGCON</p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#da1f27]">Công cụ số</p>
          </div>
        </Link>

        {/* Desktop: 4 slots only */}
        <nav className="hidden items-center gap-0.5 lg:flex">
          {desktopNav.map((entry) => {
            if (entry.type === "link") {
              const active = linkActive(pathname, entry.href, entry.exact);
              return (
                <Link
                  key={entry.href}
                  href={entry.href}
                  className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-[#da1f27]/15 text-[#ff8a90]"
                      : "text-zinc-300 light:text-zinc-600 hover:bg-white/5 light:hover:bg-black/5 hover:text-white light:hover:text-zinc-900"
                  }`}
                >
                  {entry.label}
                </Link>
              );
            }
            return (
              <DesktopGroup
                key={entry.label}
                label={entry.label}
                items={entry.items}
                prefixes={entry.prefixes}
                pathname={pathname}
              />
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {loading ? null : user ? (
            <>
              <Link
                href={homePathForUser(user)}
                className="hidden rounded-md border border-white/12 light:border-black/10 px-3 py-1.5 text-xs font-medium text-zinc-400 light:text-zinc-600 transition hover:border-white/25 hover:text-white sm:inline-flex"
              >
                ← Hub
              </Link>
              <Link
                href={homePathForUser(user)}
                className="rounded-md bg-[#da1f27] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#e8353d]"
              >
                {displayName(user)}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/"
                className="hidden rounded-md border border-white/12 light:border-black/10 px-3 py-1.5 text-xs font-medium text-zinc-400 light:text-zinc-600 transition hover:border-white/25 hover:text-white sm:inline-flex"
              >
                ← Trang gym
              </Link>
              <Link
                href="/login?next=/cong-cu"
                className="rounded-md border border-white/12 light:border-black/10 px-3 py-1.5 text-xs font-medium text-zinc-300 light:text-zinc-600 hover:text-white"
              >
                Đăng nhập
              </Link>
            </>
          )}

          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/12 light:border-black/10 text-zinc-300 light:text-zinc-600 transition hover:border-white/25 hover:text-white lg:hidden"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile / tablet panel */}
      {menuOpen ? (
        <div className="border-t border-white/8 light:border-black/10 bg-[#0d0d0d] light:bg-white lg:hidden">
          <div className="mx-auto max-w-6xl space-y-5 px-4 py-4 sm:px-6">
            <Link
              href="/cong-cu"
              className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                pathname === "/cong-cu" ? "bg-[#da1f27]/15 text-[#ff8a90]" : "text-zinc-200 light:text-zinc-600"
              }`}
            >
              Tổng quan
            </Link>

            <div>
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                Tập luyện
              </p>
              <div className="mt-1.5 space-y-0.5">
                {desktopNav[1].type === "group"
                  ? desktopNav[1].items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`block rounded-lg px-3 py-2.5 text-sm ${
                          linkActive(pathname, item.href)
                            ? "bg-[#da1f27]/15 text-[#ff8a90]"
                            : "text-zinc-300 light:text-zinc-600"
                        }`}
                      >
                        {item.label}
                      </Link>
                    ))
                  : null}
              </div>
            </div>

            <div>
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                Dinh dưỡng
              </p>
              <div className="mt-1.5 space-y-0.5">
                {desktopNav[2].type === "group"
                  ? desktopNav[2].items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`block rounded-lg px-3 py-2.5 text-sm ${
                          linkActive(pathname, item.href)
                            ? "bg-[#da1f27]/15 text-[#ff8a90]"
                            : "text-zinc-300 light:text-zinc-600"
                        }`}
                      >
                        {item.label}
                      </Link>
                    ))
                  : null}
              </div>
            </div>

            <Link
              href="/articles"
              className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                linkActive(pathname, "/articles") ? "bg-[#da1f27]/15 text-[#ff8a90]" : "text-zinc-200 light:text-zinc-600"
              }`}
            >
              Bài viết
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
