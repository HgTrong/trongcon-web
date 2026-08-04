import WorkoutEditorPage from "@/components/train/WorkoutEditorPage";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Sửa buổi tập" };

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <WorkoutEditorPage workoutId={Number(id)} />;
}
