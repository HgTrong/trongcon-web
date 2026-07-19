import RequirePremium from "@/components/premium/RequirePremium";
import MealPlansPage from "@/components/meal-plans/MealPlansPage";

export const metadata = {
  title: "Daily meal plans",
  description: "Browse full-day sample meal plans with macros split by meal.",
};

export default function Page() {
  return (
    <RequirePremium title="Meal plans are Premium">
      <MealPlansPage />
    </RequirePremium>
  );
}
