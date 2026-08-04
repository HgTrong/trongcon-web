import { Suspense } from "react";
import MembershipSuccessPage from "@/components/membership/MembershipSuccessPage";

export const metadata = { title: "Thanh toán thẻ hội viên" };

export default function Page() {
  return (
    <Suspense fallback={<div className="px-4 py-20 text-center text-sm text-zinc-500">Loading…</div>}>
      <MembershipSuccessPage />
    </Suspense>
  );
}
