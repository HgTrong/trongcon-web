import RequirePremium from "@/components/premium/RequirePremium";

export default function CoachMealPlansLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequirePremium title="My meal plans are Premium">{children}</RequirePremium>
  );
}
