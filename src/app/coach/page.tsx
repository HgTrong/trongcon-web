import RequirePremium from "@/components/premium/RequirePremium";
import CoachPage from "@/components/coach/CoachPage";

export const metadata = { title: "Trợ lý AI" };

export default function Page() {
  return (
    <RequirePremium title="AI Coach is Premium" description="Generate meal plans and routines from the live catalog.">
      <CoachPage />
    </RequirePremium>
  );
}
