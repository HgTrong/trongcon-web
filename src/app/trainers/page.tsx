import { Suspense } from "react";
import TrainersPage from "@/components/trainers/TrainersPage";

export const metadata = {
  title: "Huấn luyện viên",
  description: "Đội ngũ HLV tại các chi nhánh TrongCon.",
};

export default function Page() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-zinc-500">Đang tải…</p>}>
      <TrainersPage />
    </Suspense>
  );
}
