import { Suspense } from "react";
import TrainersPage from "@/components/trainers/TrainersPage";

export const metadata = { title: "Coaches" };

export default function Page() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-zinc-500">Loading…</p>}>
      <TrainersPage />
    </Suspense>
  );
}
