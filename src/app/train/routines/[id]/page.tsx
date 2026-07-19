import { RoutineEditorPage } from "@/components/train/MyRoutinesPage";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Edit program" };

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <RoutineEditorPage routineId={Number(id)} />;
}
