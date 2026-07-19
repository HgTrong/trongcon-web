import RequirePremium from "@/components/premium/RequirePremium";
import RoutineDetailPage from "@/components/routines/RoutineDetailPage";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Program" };

export default async function Page({ params }: Props) {
  const { id } = await params;
  return (
    <RequirePremium title="Program details are Premium">
      <RoutineDetailPage id={id} />
    </RequirePremium>
  );
}
