import type { Metadata } from "next";
import WorkoutDetailPage from "@/components/workouts/WorkoutDetailPage";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: `Workout ${id}` };
}

export default function Page() {
  return <WorkoutDetailPage />;
}
