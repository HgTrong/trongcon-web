import RequirePremium from "@/components/premium/RequirePremium";
import CoachPage from "@/components/coach/CoachPage";

export const metadata = { title: "Trợ lý AI" };

export default function Page() {
  return (
    <RequirePremium
      title="Trợ lý AI là tính năng Premium"
      description="Tạo thực đơn và giáo án dựa trên dữ liệu thực tế của hệ thống."
    >
      <CoachPage />
    </RequirePremium>
  );
}
