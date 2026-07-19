import RequirePremium from "@/components/premium/RequirePremium";
import WorkoutsPage from "@/components/workouts/WorkoutsPage";

export const metadata = {
  title: "Workouts",
};

export default function Page() {
  return (
    <RequirePremium title="Workouts are Premium">
      <WorkoutsPage />
    </RequirePremium>
  );
}
