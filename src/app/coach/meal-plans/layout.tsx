import RequirePremium from "@/components/premium/RequirePremium";

export default function CoachMealPlansLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequirePremium title="Thực đơn của tôi là tính năng Premium">{children}</RequirePremium>
  );
}
