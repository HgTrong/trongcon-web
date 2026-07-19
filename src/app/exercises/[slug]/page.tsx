import type { Metadata } from "next";
import ExerciseDetailPage from "@/components/exercises/ExerciseDetailPage";
import { siteConfig } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const res = await fetch(`${siteConfig.apiUrl}/exercises/${slug}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return { title: "Exercise" };
    const data = (await res.json()) as { exercise: { name: string; summary: string } };
    return {
      title: data.exercise.name,
      description: data.exercise.summary || `How to perform ${data.exercise.name}`,
    };
  } catch {
    return { title: "Exercise" };
  }
}

export default function Page() {
  return <ExerciseDetailPage />;
}
