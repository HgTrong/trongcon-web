import RequirePremium from "@/components/premium/RequirePremium";

export default function TrainLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequirePremium
      title="Công cụ tập luyện là tính năng Premium"
      description="Buổi tập, giáo án, lịch tập và lịch sử của bạn cần có Premium."
    >
      {children}
    </RequirePremium>
  );
}
