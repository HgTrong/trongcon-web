import { Suspense } from "react";
import PremiumSuccessPage from "@/components/premium/PremiumSuccessPage";

export default function Page() {
  return (
    <Suspense fallback={<div className="px-4 py-20 text-center text-zinc-500">Loading…</div>}>
      <PremiumSuccessPage />
    </Suspense>
  );
}
