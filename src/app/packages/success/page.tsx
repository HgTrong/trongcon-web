import { Suspense } from "react";
import PackageSuccessPage from "@/components/packages/PackageSuccessPage";

export const metadata = { title: "Thanh toán gói PT" };

export default function Page() {
  return (
    <Suspense fallback={<div className="px-4 py-20 text-center text-sm text-zinc-500">Loading…</div>}>
      <PackageSuccessPage />
    </Suspense>
  );
}
