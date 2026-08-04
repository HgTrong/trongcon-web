import TrainerProfilePage from "@/components/trainers/TrainerProfilePage";

export const metadata = { title: "Huấn luyện viên" };

type Props = { params: Promise<{ id: string }> };

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <TrainerProfilePage trainerId={Number(id)} />;
}
