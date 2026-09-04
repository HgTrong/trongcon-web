"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { fetchExercises } from "@/lib/catalog-api";
import type { WorkoutItem } from "@/lib/catalog-types";

type Props = {
  items: WorkoutItem[];
};

export default function WorkoutExerciseTable({ items }: Props) {
  const [slugMap, setSlugMap] = useState<Record<number, string>>({});

  const exerciseIds = useMemo(
    () => [...new Set(items.map((item) => item.exercise_id).filter(Boolean))].sort((a, b) => a - b),
    [items],
  );

  useEffect(() => {
    if (!exerciseIds.length) return;
    let cancelled = false;
    fetchExercises({ limit: 500 })
      .then((res) => {
        if (cancelled) return;
        const map: Record<number, string> = {};
        for (const ex of res.data) {
          if (ex.id && ex.slug) map[ex.id] = ex.slug;
        }
        setSlugMap(map);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [exerciseIds]);

  if (!items.length) {
    return <p className="text-sm text-zinc-500">No exercises in this workout yet.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-white/8 light:border-black/10">
      <table className="w-full min-w-[420px] text-left text-sm">
        <thead>
          <tr className="border-b border-white/8 light:border-black/10 bg-[#0d0d0d] light:bg-white text-xs uppercase tracking-wide text-zinc-500">
            <th className="px-4 py-2.5 font-medium">#</th>
            <th className="px-4 py-2.5 font-medium">Exercise</th>
            <th className="px-4 py-2.5 font-medium">Sets</th>
            <th className="px-4 py-2.5 font-medium">Reps</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const slug = slugMap[item.exercise_id];
            return (
              <tr key={item.id || `${item.exercise_id}-${item.sort_order}`} className="border-b border-white/6 light:border-black/10 last:border-0">
                <td className="px-4 py-3 text-zinc-500">{item.sort_order}</td>
                <td className="px-4 py-3 font-medium text-white light:text-zinc-900">
                  {slug ? (
                    <Link href={`/exercises/${slug}`} className="transition hover:text-[#ff8a90]">
                      {item.exercise_name}
                    </Link>
                  ) : (
                    item.exercise_name
                  )}
                </td>
                <td className="px-4 py-3 text-zinc-300 light:text-zinc-600">{item.sets || "—"}</td>
                <td className="px-4 py-3 text-zinc-300 light:text-zinc-600">{item.reps || "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
