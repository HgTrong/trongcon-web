"use client";

import RequireAuth from "@/components/auth/RequireAuth";
import MemberHub from "@/components/member/MemberHub";

export default function MemberPage() {
  return (
    <RequireAuth>
      <MemberHub />
    </RequireAuth>
  );
}
