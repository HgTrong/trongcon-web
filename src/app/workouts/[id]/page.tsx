import type { Metadata } from "next";
import RequirePremium from "@/components/premium/RequirePremium";
import WorkoutDetailPage from "@/components/workouts/WorkoutDetailPage";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: `Workout ${id}` };
}

export default function Page() {
  return (
    <RequirePremium title="Workout details are Premium">
      <WorkoutDetailPage />
    </RequirePremium>
  );
}
