import RequirePremium from "@/components/premium/RequirePremium";
import MealPlanDetailPage from "@/components/meal-plans/MealPlanDetailPage";

export const metadata = {
  title: "Meal plan",
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const planId = Number(id);
  if (Number.isNaN(planId) || planId < 1) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 text-center text-zinc-500">Invalid meal plan.</div>
    );
  }
  return (
    <RequirePremium title="Meal plan details are Premium">
      <MealPlanDetailPage id={planId} />
    </RequirePremium>
  );
}
