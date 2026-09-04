"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import ExerciseMedia, { exercisePoster } from "@/components/exercises/ExerciseMedia";
import ExerciseMuscleMap from "@/components/exercises/ExerciseMuscleMap";
import { DifficultyBadge } from "@/components/member/UtilityCard";
import { exerciseImage, fetchExerciseBySlug, fetchMuscles, trackExerciseView } from "@/lib/catalog-api";
import type { Exercise, Muscle } from "@/lib/catalog-types";
import {
  buildRegionHighlights,
  difficultyLabels,
  forceLabels,
  gripLabels,
  label,
  mechanicLabels,
  muscleRoleLabels,
  musclesByRole,
  sortedSteps,
  youtubeEmbedUrl,
} from "@/lib/exercise-utils";

function MetaRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/6 light:border-black/10 py-2.5 text-sm last:border-0">
      <dt className="shrink-0 text-zinc-500">{k}</dt>
      <dd className="text-right font-medium capitalize text-zinc-200 light:text-zinc-900">{v}</dd>
    </div>
  );
}

function PhaseDemo({
  src,
  alt,
  caption,
  poster,
}: {
  src: string;
  alt: string;
  caption: string;
  poster?: string;
}) {
  return (
    <figure className="overflow-hidden rounded-xl border border-white/10 light:border-black/10 bg-black">
      <ExerciseMedia
        src={src}
        alt={alt}
        poster={poster}
        preview
        className="aspect-[4/3] w-full object-cover"
      />
      <figcaption className="border-t border-white/8 light:border-black/10 bg-[#111] light:bg-white px-3 py-2 text-center text-xs font-medium uppercase tracking-wide text-zinc-500">
        {caption}
      </figcaption>
    </figure>
  );
}

export default function ExerciseDetailPage() {
  const params = useParams();
  const slug = String(params.slug ?? "");
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([fetchExerciseBySlug(slug), fetchMuscles()])
      .then(([ex, muscleRes]) => {
        if (!cancelled) {
          setExercise(ex);
          setMuscles(muscleRes.data);
          void trackExerciseView(slug);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Không tìm thấy bài tập.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const regionHighlights = useMemo(
    () => (exercise ? buildRegionHighlights(exercise.muscles, muscles) : []),
    [exercise, muscles],
  );

  const roleGroups = useMemo(
    () => (exercise ? musclesByRole(exercise.muscles) : null),
    [exercise],
  );

  const steps = exercise ? sortedSteps(exercise) : [];
  const embedUrl = exercise?.video_url ? youtubeEmbedUrl(exercise.video_url) : null;
  const video1 = exercise?.demo_video_1;
  const video2 = exercise?.demo_video_2;
  const poster = exercise ? exercisePoster(exercise) : "";
  const fallbackImg = exercise ? exerciseImage(exercise) : "";

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="h-8 w-48 animate-pulse rounded bg-white/5 light:bg-black/5" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_300px]">
          <div className="h-96 animate-pulse rounded-xl bg-white/5 light:bg-black/5" />
          <div className="h-96 animate-pulse rounded-xl bg-white/5 light:bg-black/5" />
        </div>
      </div>
    );
  }

  if (error || !exercise) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
        <p className="text-zinc-400 light:text-zinc-600">{error ?? "Không tìm thấy bài tập"}</p>
        <Link href="/exercises" className="mt-4 inline-block text-[#da1f27] hover:underline">
          ← Về thư viện
        </Link>
      </div>
    );
  }

  return (
      <article className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Breadcrumb */}
        <nav className="text-xs text-zinc-600">
          <Link href="/exercises" className="hover:text-[#da1f27]">
            Thư viện bài tập
          </Link>
          <span className="mx-2">/</span>
          <span className="text-zinc-400 light:text-zinc-600">{exercise.name}</span>
        </nav>

        {/* Title block */}
        <header className="mt-4 border-b border-white/8 light:border-black/10 pb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-4xl tracking-wide text-white light:text-zinc-900 sm:text-5xl">
                {exercise.name.toUpperCase()}
              </h1>
              {exercise.summary ? (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400 light:text-zinc-600">
                  {exercise.summary}
                </p>
              ) : null}
              <div className="mt-4 flex flex-wrap gap-2">
                <DifficultyBadge value={exercise.difficulty} />
                <span className="rounded bg-white/8 light:bg-black/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-zinc-400 light:text-zinc-600">
                  {label(mechanicLabels, exercise.mechanic)}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Main grid: content + sticky sidebar */}
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px] lg:items-start">
          <div className="space-y-10">
            {/* Quick start */}
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
                Bắt đầu nhanh
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Xem các pha chuyển động, sau đó đọc các bước được đánh số bên dưới.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {video1 ? (
                  <PhaseDemo
                    src={video1}
                    alt={`${exercise.name} pha 1`}
                    caption="Tư thế bắt đầu"
                    poster={poster}
                  />
                ) : fallbackImg ? (
                  <PhaseDemo src={fallbackImg} alt={exercise.name} caption="Minh họa" />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-white/10 light:border-black/10 bg-[#111] light:bg-white text-sm text-zinc-600">
                    Chưa có media demo
                  </div>
                )}
                {video2 ? (
                  <PhaseDemo
                    src={video2}
                    alt={`${exercise.name} pha 2`}
                    caption="Tư thế giữa / kết thúc"
                    poster={poster}
                  />
                ) : video1 ? (
                  <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-white/10 light:border-black/10 bg-[#111] light:bg-white text-sm text-zinc-600">
                    Demo một pha
                  </div>
                ) : null}
              </div>

              {steps.length > 0 ? (
                <ol className="mt-6 space-y-3">
                  {steps.map((step, i) => (
                    <li
                      key={step.id}
                      className="flex gap-4 rounded-xl border border-white/8 light:border-black/10 bg-[#111] light:bg-white p-4"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#da1f27]/15 font-display text-lg text-[#da1f27]">
                        {i + 1}
                      </span>
                      <p className="pt-1 text-sm leading-relaxed text-zinc-300 light:text-zinc-600">{step.content}</p>
                    </li>
                  ))}
                </ol>
              ) : exercise.summary ? (
                <p className="mt-4 text-sm leading-relaxed text-zinc-400 light:text-zinc-600">{exercise.summary}</p>
              ) : null}
            </section>

            {/* Video */}
            {embedUrl ? (
              <section>
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
                  Video hướng dẫn
                </h2>
                <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-black">
                  <div className="relative aspect-video">
                    <iframe
                      src={embedUrl}
                      title={`${exercise.name} video`}
                      className="absolute inset-0 h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              </section>
            ) : null}

            {/* Detailed content */}
            {exercise.content ? (
              <section>
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
                  Hướng dẫn chi tiết
                </h2>
                <div
                  className="prose prose-invert mt-4 max-w-none text-sm leading-relaxed text-zinc-300 light:text-zinc-600 prose-headings:font-display prose-headings:tracking-wide prose-headings:text-white prose-h2:text-xl prose-h3:text-lg prose-p:my-3 prose-li:my-1 prose-strong:text-zinc-100"
                  dangerouslySetInnerHTML={{ __html: exercise.content }}
                />
              </section>
            ) : null}

            {/* Muscle tags */}
            {exercise.muscles?.length ? (
              <section>
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
                  Nhóm cơ tác động
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {exercise.muscles.map((m) => (
                    <Link
                      key={`${m.muscle_id}-${m.role}`}
                      href={`/exercises?muscle=${m.muscle_id}`}
                      className="rounded-full border border-white/10 light:border-black/10 bg-[#111] light:bg-white px-3 py-1.5 text-xs text-zinc-300 light:text-zinc-600 transition hover:border-[#da1f27]/40 hover:text-[#ff8a90]"
                    >
                      {m.muscle_name}
                      <span className="ml-1 text-zinc-600">
                        · {label(muscleRoleLabels, m.role)}
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          {/* Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="rounded-xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white p-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                Bản đồ cơ
              </h2>
              <div className="mt-4">
                <ExerciseMuscleMap highlights={regionHighlights} />
              </div>
            </div>

            <div className="rounded-xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white p-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                Thông số bài tập
              </h2>
              <dl className="mt-3">
                <MetaRow k="Độ khó" v={label(difficultyLabels, exercise.difficulty)} />
                <MetaRow k="Lực" v={label(forceLabels, exercise.force)} />
                <MetaRow k="Dụng cụ" v={exercise.equipment_name || "Tự trọng"} />
                <MetaRow k="Cơ chế" v={label(mechanicLabels, exercise.mechanic)} />
                <MetaRow k="Kiểu cầm" v={label(gripLabels, exercise.grips)} />
              </dl>
            </div>

            {roleGroups && (roleGroups.primary.length > 0 || roleGroups.secondary.length > 0) ? (
              <div className="rounded-xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white p-5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  Nhóm cơ mục tiêu
                </h2>
                <div className="mt-3 space-y-3 text-sm">
                  {roleGroups.primary.length > 0 ? (
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#da1f27]">
                        Cơ chính
                      </p>
                      <p className="mt-1 text-zinc-300 light:text-zinc-600">
                        {roleGroups.primary.map((m) => m.muscle_name).join(", ")}
                      </p>
                    </div>
                  ) : null}
                  {roleGroups.secondary.length > 0 ? (
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#f59e0b]">
                        Cơ phụ
                      </p>
                      <p className="mt-1 text-zinc-400 light:text-zinc-600">
                        {roleGroups.secondary.map((m) => m.muscle_name).join(", ")}
                      </p>
                    </div>
                  ) : null}
                  {roleGroups.tertiary.length > 0 ? (
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#fbbf24]">
                        Cơ hỗ trợ
                      </p>
                      <p className="mt-1 text-zinc-500">
                        {roleGroups.tertiary.map((m) => m.muscle_name).join(", ")}
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            <Link
              href="/exercises"
              className="block rounded-lg border border-white/12 light:border-black/10 py-2.5 text-center text-sm font-medium text-zinc-400 light:text-zinc-600 transition hover:border-[#da1f27]/35 hover:text-white"
            >
              ← Xem thêm bài tập
            </Link>
          </aside>
        </div>
      </article>
  );
}
