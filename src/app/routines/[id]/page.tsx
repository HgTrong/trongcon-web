import RoutineDetailPage from "@/components/routines/RoutineDetailPage";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Lịch tập" };

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <RoutineDetailPage id={id} />;
}
