"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import RequireAuth from "@/components/auth/RequireAuth";
import MemberHub from "@/components/member/MemberHub";
import { useAuth } from "@/context/AuthProvider";
import { homePathForUser, isPTUser } from "@/lib/user-utils";

function MemberGate() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user && isPTUser(user)) {
      router.replace(homePathForUser(user));
    }
  }, [loading, user, router]);

  if (loading || !user) return null;
  if (isPTUser(user)) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center text-sm text-zinc-500">
        Opening PT studio…
      </div>
    );
  }

  return <MemberHub />;
}

export default function MemberPage() {
  return (
    <RequireAuth>
      <MemberGate />
    </RequireAuth>
  );
}
