"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import WorkoutDetailContent from "@/components/workouts/WorkoutDetailContent";

export default function WorkoutDetailPage() {
  return (
    <Suspense fallback={<p className="px-4 py-16 text-center text-zinc-500">Loading…</p>}>
      <WorkoutDetailInner />
    </Suspense>
  );
}

function WorkoutDetailInner() {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = String(params.id ?? "");
  const routineId = searchParams.get("routine") ?? undefined;

  return <WorkoutDetailContent id={id} routineId={routineId} />;
}
