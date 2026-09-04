import Link from "next/link";
import ExerciseDemoPreview from "@/components/exercises/ExerciseDemoPreview";
import { exerciseDemoSrc, exercisePoster } from "@/components/exercises/ExerciseMedia";
import { DifficultyBadge } from "@/components/member/UtilityCard";
import type { ExerciseListItem } from "@/lib/catalog-types";

type ExerciseListRowProps = {
  exercise: ExerciseListItem;
};

function DemoSlot({
  src,
  alt,
  caption,
  poster,
  loadDelayMs = 0,
}: {
  src?: string;
  alt: string;
  caption: string;
  poster?: string;
  loadDelayMs?: number;
}) {
  const demoSrc = exerciseDemoSrc(src);

  return (
    <figure className="overflow-hidden rounded-lg border border-white/10 light:border-black/10 bg-[#0a0a0a] light:bg-[#f6f5f3]">
      <div className="relative aspect-[4/3]">
        {demoSrc ? (
          <ExerciseDemoPreview
            src={demoSrc}
            alt={alt}
            poster={poster}
            loadDelayMs={loadDelayMs}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#141414] to-[#0a0a0a]">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 light:border-black/10 bg-[#111] light:bg-white text-zinc-600">
              ▶
            </span>
            <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-600">
              Chưa có demo
            </span>
          </div>
        )}
      </div>
      <figcaption className="border-t border-white/8 light:border-black/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
        {caption}
      </figcaption>
    </figure>
  );
}

export default function ExerciseListRow({ exercise }: ExerciseListRowProps) {
  const poster = exercisePoster(exercise);
  const steps = [...(exercise.steps ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .slice(0, 3);

  return (
    <article className="overflow-hidden rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white transition hover:border-[#da1f27]/30">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/8 light:border-black/10 px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <Link
            href={`/exercises/${exercise.slug}`}
            className="font-display text-lg tracking-wide text-white light:text-zinc-900 transition hover:text-[#ff8a90] sm:text-xl"
          >
            {exercise.name}
          </Link>
          {exercise.equipment_name ? (
            <p className="mt-1 text-xs text-zinc-500">{exercise.equipment_name}</p>
          ) : null}
        </div>
        <DifficultyBadge value={exercise.difficulty} />
      </div>

      <div className="grid gap-3 p-4 sm:grid-cols-2 sm:gap-4 sm:p-5">
        <DemoSlot
          src={exercise.demo_video_1}
          alt={`${exercise.name} phase 1`}
          caption="Demo 1"
          poster={poster}
          loadDelayMs={0}
        />
        <DemoSlot
          src={exercise.demo_video_2}
          alt={`${exercise.name} phase 2`}
          caption="Demo 2"
          loadDelayMs={350}
        />
      </div>

      {steps.length > 0 ? (
        <ol className="space-y-2 border-t border-white/8 light:border-black/10 px-4 py-4 sm:px-5">
          {steps.map((step, i) => (
            <li key={step.id} className="flex gap-3 text-sm leading-relaxed text-zinc-300 light:text-zinc-600">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#da1f27]/15 text-xs font-semibold text-[#da1f27]">
                {i + 1}
              </span>
              <span className="pt-0.5">{step.content}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="border-t border-white/8 light:border-black/10 px-4 py-4 text-sm text-zinc-600 sm:px-5">
          Chưa có các bước — mở hướng dẫn đầy đủ để xem chi tiết.
        </p>
      )}

      <div className="border-t border-white/8 light:border-black/10 px-4 py-3 sm:px-5">
        <Link
          href={`/exercises/${exercise.slug}`}
          className="text-xs font-medium text-[#da1f27] transition hover:text-[#ff8a90]"
        >
          Hướng dẫn đầy đủ →
        </Link>
      </div>
    </article>
  );
}
