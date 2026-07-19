import { Suspense } from "react";
import PremiumPage from "@/components/premium/PremiumPage";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <PremiumPage />
    </Suspense>
  );
}
