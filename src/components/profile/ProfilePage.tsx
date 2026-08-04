"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/auth/RequireAuth";
import UserAvatar from "@/components/profile/UserAvatar";
import { useAuth } from "@/context/AuthProvider";
import {
  accountLabel,
  displayName,
  homePathForUser,
  isPremium,
  isPTUser,
} from "@/lib/user-utils";

function formatDate(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function genderLabel(gender: string) {
  const map: Record<string, string> = {
    male: "Male",
    female: "Female",
    other: "Other",
    prefer_not_to_say: "Prefer not to say",
  };
  return map[gender] || "—";
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-white/6 py-4 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">{label}</dt>
      <dd className="text-sm text-zinc-200">{value || "—"}</dd>
    </div>
  );
}

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    setSyncing(true);
    refreshProfile().finally(() => setSyncing(false));
  }, [refreshProfile]);

  if (!user) return null;

  const premium = isPremium(user);
  const pt = isPTUser(user);
  const home = homePathForUser(user);

  return (
    <RequireAuth>
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-24 top-0 h-64 w-64 rounded-full bg-[#da1f27]/15 blur-[90px]" />

        <div className="relative mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
          <Link
            href={home}
            className="text-xs font-medium uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]"
          >
            ← {pt ? "PT studio" : "Member hub"}
          </Link>

          <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#111]">
            <div className="bg-gradient-to-r from-[#da1f27]/20 via-[#141414] to-[#141414] px-6 py-8 sm:px-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <UserAvatar user={user} size="lg" />
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#ff8a90]">
                    {pt ? "Trainer profile" : "Your profile"}
                  </p>
                  <h1 className="font-display text-4xl tracking-wide text-white">
                    {displayName(user).toUpperCase()}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {pt ? (
                      <span className="rounded-full bg-[#da1f27]/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#ff8a90]">
                        Personal trainer
                      </span>
                    ) : (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          premium
                            ? "bg-[#da1f27]/20 text-[#ff8a90]"
                            : "bg-white/8 text-zinc-400"
                        }`}
                      >
                        {accountLabel(user.account_type)}
                      </span>
                    )}
                    {syncing ? (
                      <span className="text-xs text-zinc-600">Syncing…</span>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-0 sm:grid-cols-2">
              <div className="border-b border-white/6 p-6 sm:border-b-0 sm:border-r">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Account
                </h2>
                <dl className="mt-2">
                  <InfoRow label="Email" value={user.email} />
                  <InfoRow label="Member since" value={formatDate(user.member_since)} />
                  <InfoRow label="Last sign in" value={formatDate(user.last_login)} />
                </dl>
              </div>
              <div className="p-6">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Personal
                </h2>
                <dl className="mt-2">
                  <InfoRow label="First name" value={user.first_name} />
                  <InfoRow label="Last name" value={user.last_name} />
                  <InfoRow label="Gender" value={genderLabel(user.gender)} />
                  <InfoRow label="Language" value={user.language?.toUpperCase() || "EN"} />
                </dl>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-white/8 bg-[#0d0d0d]/50 px-6 py-5 sm:px-8">
              <Link
                href="/profile/edit"
                className="rounded-md bg-[#da1f27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d]"
              >
                Edit profile
              </Link>
              <Link
                href="/profile/password"
                className="rounded-md border border-white/14 px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:border-[#da1f27]/35"
              >
                Change password
              </Link>
              {!premium && !pt ? (
                <Link
                  href="/premium"
                  className="rounded-md border border-[#da1f27]/30 px-5 py-2.5 text-sm text-[#ff8a90] hover:bg-[#da1f27]/10"
                >
                  Upgrade to Premium
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}
