"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import { useMyStatus } from "@/hooks/useMyStatus";
import { mainNav, memberTopNav, ptTopNav, type MemberTopNavEntry, type NavLink } from "@/lib/site";
import { displayName, hasPremiumAccess, homePathForUser, isPTUser } from "@/lib/user-utils";
import UserAvatar from "@/components/profile/UserAvatar";
import ThemeToggle from "@/components/layout/ThemeToggle";
import type { User } from "@/lib/auth-types";

function StatusBadge({ user }: { user: User }) {
  const { loading, gym, ptPackages } = useMyStatus();
  if (loading) return null;

  if (ptPackages.length > 0) {
    const totalLeft = ptPackages.reduce(
      (sum, p) => sum + (p.session_left ?? p.session_total - p.session_used),
      0,
    );
    return (
      <span className="hidden rounded-full bg-[#da1f27]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#ff8a90] sm:inline-block">
        Gói PT · còn {totalLeft} buổi
      </span>
    );
  }

  if (gym) {
    return (
      <span className="hidden rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300 sm:inline-block">
        Hội viên gym
      </span>
    );
  }

  if (hasPremiumAccess(user)) {
    return (
      <span className="hidden rounded-full bg-[#da1f27]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#ff8a90] sm:inline-block">
        Premium
      </span>
    );
  }

  return null;
}

function pathActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function groupActive(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function NavLinkButton({
  href,
  label,
  active,
  onClick,
}: {
  href: string;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition ${
        active
          ? "bg-[#da1f27]/15 text-[#ff8a90] light:bg-[#da1f27]/10 light:text-[#c81c24]"
          : "text-zinc-300 hover:bg-white/5 hover:text-white light:text-zinc-600 light:hover:bg-black/5 light:hover:text-zinc-900"
      }`}
    >
      {label}
    </Link>
  );
}

function DesktopNavGroup({
  label,
  items,
  matchPrefixes,
  pathname,
}: {
  label: string;
  items: NavLink[];
  matchPrefixes: string[];
  pathname: string;
}) {
  const active = groupActive(pathname, matchPrefixes);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition ${
          active || open
            ? "bg-[#da1f27]/15 text-[#ff8a90] light:bg-[#da1f27]/10 light:text-[#c81c24]"
            : "text-zinc-300 hover:bg-white/5 hover:text-white light:text-zinc-600 light:hover:bg-black/5 light:hover:text-zinc-900"
        }`}
        aria-expanded={open}
      >
        {label}
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          className={`transition ${open ? "rotate-180" : ""}`}
          aria-hidden
        >
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      {open ? (
        <div className="absolute left-0 top-full z-50 mt-1 min-w-[15rem] overflow-hidden rounded-xl border border-white/10 bg-[#141414] py-1 shadow-xl light:border-black/10 light:bg-white light:shadow-lg">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`block px-4 py-2.5 transition hover:bg-white/5 light:hover:bg-black/5 ${
                pathActive(pathname, item.href) ? "bg-[#da1f27]/10" : ""
              }`}
            >
              <span className="text-sm font-medium text-white light:text-zinc-900">{item.label}</span>
              {item.description ? (
                <span className="mt-0.5 block text-xs text-zinc-500 light:text-zinc-500">{item.description}</span>
              ) : null}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function MobileNavGroup({
  label,
  items,
  pathname,
  onNavigate,
}: {
  label: string;
  items: NavLink[];
  pathname: string;
  onNavigate: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="rounded-lg border border-white/6 bg-white/[0.02] light:border-black/8 light:bg-black/[0.02]">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-medium text-zinc-300 light:text-zinc-700"
      >
        {label}
        <span className="text-zinc-600 light:text-zinc-400">{expanded ? "−" : "+"}</span>
      </button>
      {expanded ? (
        <div className="border-t border-white/6 pb-1 light:border-black/8">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`block px-4 py-2 text-sm ${
                pathActive(pathname, item.href)
                  ? "text-[#ff8a90] light:text-[#c81c24]"
                  : "text-zinc-400 hover:text-white light:text-zinc-500 light:hover:text-zinc-900"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function renderAppNav(
  pathname: string,
  nav: MemberTopNavEntry[],
  mode: "desktop" | "mobile",
  onNavigate?: () => void,
) {
  return nav.map((entry: MemberTopNavEntry) => {
    if (entry.type === "link") {
      return (
        <NavLinkButton
          key={entry.href}
          href={entry.href}
          label={entry.label}
          active={pathActive(pathname, entry.href)}
          onClick={onNavigate}
        />
      );
    }
    if (mode === "desktop") {
      return (
        <DesktopNavGroup
          key={entry.label}
          label={entry.label}
          items={entry.items}
          matchPrefixes={entry.matchPrefixes}
          pathname={pathname}
        />
      );
    }
    return (
      <MobileNavGroup
        key={entry.label}
        label={entry.label}
        items={entry.items}
        pathname={pathname}
        onNavigate={onNavigate ?? (() => {})}
      />
    );
  });
}

function isMemberPath(pathname: string) {
  return (
    pathname.startsWith("/member") ||
    pathname.startsWith("/body-map") ||
    pathname.startsWith("/exercises") ||
    pathname.startsWith("/articles") ||
    pathname.startsWith("/routines") ||
    pathname.startsWith("/workouts") ||
    pathname.startsWith("/train") ||
    pathname.startsWith("/tools") ||
    pathname.startsWith("/foods") ||
    pathname.startsWith("/meal-plans") ||
    pathname.startsWith("/food-log") ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/my") ||
    pathname.startsWith("/coach") ||
    pathname.startsWith("/trainers") ||
    pathname.startsWith("/tim-phong-tap") ||
    pathname.startsWith("/membership") ||
    pathname.startsWith("/classes") ||
    pathname.startsWith("/packages") ||
    pathname.startsWith("/pt")
  );
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();

  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const inMemberArea = isMemberPath(pathname);
  const isPT = isPTUser(user);
  const appHome = homePathForUser(user);
  const appNav = isPT ? ptTopNav : memberTopNav;

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-md ${
        user && inMemberArea
          ? "border-[#da1f27]/25 bg-[#0a0a0a]/95 shadow-[0_4px_24px_rgba(218,31,39,0.08)] light:bg-[#f6f5f3]/95"
          : "border-white/8 bg-[#0a0a0a]/90 light:border-black/8 light:bg-[#f6f5f3]/90"
      }`}
    >
      {user && inMemberArea ? (
        <div className="border-b border-[#da1f27]/15 bg-[#da1f27]/8">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5 text-[11px] sm:px-6">
            <Link href={appHome} className="font-medium text-[#ff8a90] hover:text-white light:text-[#c81c24] light:hover:text-zinc-900">
              {isPT ? "Studio PT" : "Hub hội viên"}
            </Link>
            <div className="flex items-center gap-3">
              <Link href="/tim-phong-tap" className="text-zinc-400 transition hover:text-white light:text-zinc-600 light:hover:text-zinc-900">
                Tìm CLB
              </Link>
              <span className="text-zinc-700 light:text-zinc-400" aria-hidden>
                ·
              </span>
              <Link href="/cong-cu" className="text-zinc-400 transition hover:text-white light:text-zinc-600 light:hover:text-zinc-900">
                Công cụ số
              </Link>
              <span className="text-zinc-700 light:text-zinc-400" aria-hidden>
                ·
              </span>
              <Link href="/" className="text-zinc-500 transition hover:text-zinc-300 light:text-zinc-500 light:hover:text-zinc-700">
                Trang gym
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href={user ? appHome : "/"} className="flex shrink-0 items-center gap-3">
          <Image
            src="/logo-trongcon.png"
            alt="TrongCon"
            width={40}
            height={40}
            className="h-10 w-10 object-contain"
            priority
          />
          <div className="hidden sm:block">
            <p className="font-display text-lg leading-none tracking-widest text-white light:text-zinc-900">TRONGCON</p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#da1f27]">
              {user ? (isPT ? "Khu vực PT" : "Khu vực HV") : "Gym & Training"}
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {user
            ? renderAppNav(pathname, appNav, "desktop")
            : mainNav.map((item) => (
                <NavLinkButton
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  active={pathActive(pathname, item.href)}
                />
              ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />
          {loading ? (
            <span className="hidden text-sm text-zinc-600 sm:inline">…</span>
          ) : user ? (
            <>
              <Link
                href="/profile"
                className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-3 transition hover:border-[#da1f27]/30 sm:flex light:border-black/10 light:bg-black/5"
              >
                <UserAvatar user={user} size="sm" className="!rounded-full" />
                <span className="max-w-[100px] truncate text-sm text-zinc-300 light:text-zinc-700">{displayName(user)}</span>
              </Link>
              {!isPT ? <StatusBadge user={user} /> : null}
              <button
                type="button"
                onClick={logout}
                className="hidden rounded-md border border-white/12 px-3 py-2 text-sm font-medium text-zinc-300 transition hover:border-[#da1f27]/40 hover:text-white sm:inline-flex light:border-black/12 light:text-zinc-700 light:hover:text-zinc-900"
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              {!isAuthPage ? (
                <Link
                  href="/login"
                  className="hidden whitespace-nowrap rounded-md border border-white/12 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:border-[#da1f27]/40 hover:text-white sm:inline-flex light:border-black/12 light:text-zinc-700 light:hover:text-zinc-900"
                >
                  Đăng nhập
                </Link>
              ) : null}
              <Link
                href="/signup"
                className="hidden whitespace-nowrap rounded-md border border-white/12 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:border-[#da1f27]/40 hover:text-white lg:inline-flex light:border-black/12 light:text-zinc-700 light:hover:text-zinc-900"
              >
                Tham gia
              </Link>
              <Link
                href="/premium"
                className="whitespace-nowrap rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white shadow-[0_4px_20px_rgba(218,31,39,0.35)] transition hover:bg-[#e8353d]"
              >
                Premium 7 ngày
              </Link>
            </>
          )}
          <button
            type="button"
            className="inline-flex rounded-md p-2 text-zinc-300 hover:bg-white/5 lg:hidden light:text-zinc-700 light:hover:bg-black/5"
            aria-label="Open menu"
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-white/8 bg-[#111] px-4 py-3 lg:hidden light:border-black/8 light:bg-white">
          <nav className="flex flex-col gap-1">
            <div className="flex justify-end pb-1 sm:hidden">
              <ThemeToggle />
            </div>
            {user
              ? renderAppNav(pathname, appNav, "mobile", () => setOpen(false))
              : mainNav.map((item) => (
                  <NavLinkButton
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    active={pathActive(pathname, item.href)}
                    onClick={() => setOpen(false)}
                  />
                ))}
            {user ? (
              <>
                <Link
                  href="/profile"
                  onClick={() => setOpen(false)}
                  className="mt-2 rounded-md border border-white/12 px-3 py-2 text-center text-sm text-zinc-300 light:border-black/12 light:text-zinc-700"
                >
                  Hồ sơ
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setOpen(false);
                  }}
                  className="rounded-md border border-white/12 px-3 py-2 text-center text-sm text-zinc-300 light:border-black/12 light:text-zinc-700"
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="mt-2 rounded-md border border-white/12 px-3 py-2 text-center text-sm text-zinc-300 light:border-black/12 light:text-zinc-700"
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/premium"
                  onClick={() => setOpen(false)}
                  className="rounded-md bg-[#da1f27] px-3 py-2 text-center text-sm font-semibold text-white"
                >
                  Premium 7 ngày
                </Link>
              </>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
