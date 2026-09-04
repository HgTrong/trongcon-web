"use client";

import { useAuth } from "@/context/AuthProvider";
import { hasPremiumAccess } from "@/lib/user-utils";
import PremiumPaywall from "@/components/premium/PremiumPaywall";
import RequireAuth from "@/components/auth/RequireAuth";

export default function RequirePremium({
  children,
  title,
  description,
}: {
  children: React.ReactNode;
  title?: string;
  description?: string;
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="h-32 animate-pulse rounded-xl bg-white/5 light:bg-black/5" />
      </div>
    );
  }

  return (
    <RequireAuth>
      {hasPremiumAccess(user) ? (
        <>{children}</>
      ) : (
        <PremiumPaywall title={title} description={description} />
      )}
    </RequireAuth>
  );
}
