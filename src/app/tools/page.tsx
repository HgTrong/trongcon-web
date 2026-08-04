import type { Metadata } from "next";
import ToolsPage from "@/components/tools/ToolsPage";

export const metadata: Metadata = {
  title: "Máy tính tập luyện",
  description: "TDEE, macro và 1RM — dùng miễn phí, không cần đăng nhập.",
};

export default function Page() {
  return <ToolsPage />;
}
