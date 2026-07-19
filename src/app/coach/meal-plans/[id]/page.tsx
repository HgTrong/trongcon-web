import MyMealPlanDetailPage from "@/components/coach/MyMealPlanDetailPage";

export const metadata = { title: "Meal plan" };

type Props = { params: Promise<{ id: string }> };

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <MyMealPlanDetailPage planId={Number(id)} />;
}
