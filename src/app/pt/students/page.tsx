import { Suspense } from "react";
import PTStudentsPage from "@/components/pt/PTStudentsPage";

export const metadata = { title: "Học viên · Studio PT" };

export default function Page() {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">Đang tải…</p>}>
      <PTStudentsPage />
    </Suspense>
  );
}
