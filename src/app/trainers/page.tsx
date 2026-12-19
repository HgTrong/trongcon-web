import { Suspense } from "react";
import TrainersPage from "@/components/trainers/TrainersPage";

export const metadata = {
  title: "Huấn luyện viên",
  description: "Huấn luyện viên 1-1 — hồ sơ, nội dung đã đăng và gói tập.",
};

export default function Page() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-zinc-500">Đang tải…</p>}>
      <TrainersPage />
    </Suspense>
  );
}
