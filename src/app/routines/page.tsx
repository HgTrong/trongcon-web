import RequirePremium from "@/components/premium/RequirePremium";
import RoutinesPage from "@/components/routines/RoutinesPage";

export const metadata = { title: "Programs" };

export default function Page() {
  return (
    <RequirePremium title="Programs are Premium">
      <RoutinesPage />
    </RequirePremium>
  );
}
