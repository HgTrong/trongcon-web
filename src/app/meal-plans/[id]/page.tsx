import MealPlanDetailPage from "@/components/meal-plans/MealPlanDetailPage";

export const metadata = {
  title: "Thực đơn",
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const planId = Number(id);
  if (Number.isNaN(planId) || planId < 1) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 text-center text-zinc-500">Thực đơn không hợp lệ.</div>
    );
  }
  return <MealPlanDetailPage id={planId} />;
}
