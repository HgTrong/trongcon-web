"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ExerciseMedia, { exercisePoster } from "@/components/exercises/ExerciseMedia";
import ExerciseMuscleMap from "@/components/exercises/ExerciseMuscleMap";
import MemberPageShell from "@/components/member/MemberPageShell";
import { DifficultyBadge, GoalBadge } from "@/components/member/UtilityCard";
import AuthorBadge from "@/components/common/AuthorBadge";
import ContentVisibilityBadge from "@/components/common/ContentVisibilityBadge";
import SaveWorkoutButton, { SaveWorkoutLoginHint } from "@/components/workouts/SaveWorkoutButton";
import LikeContentButton from "@/components/common/LikeContentButton";
import { savePTAttribution } from "@/lib/pt-attribution";
import ApplyEnrollmentButton from "@/components/train/ApplyEnrollmentButton";
import PremiumActionGate from "@/components/premium/PremiumActionGate";
import { useAuth } from "@/context/AuthProvider";
import { ApiError } from "@/lib/api";
import {
  exerciseImage,
  fetchExerciseById,
  fetchMuscles,
  fetchRoutineById,
  fetchWorkoutById,
} from "@/lib/catalog-api";
import type { Exercise, Muscle, Workout, WorkoutItem } from "@/lib/catalog-types";
import {
  buildMuscleHighlights,
  difficultyLabels,
  forceLabels,
  label,
  mechanicLabels,
  muscleRoleLabels,
  musclesByRole,
  sortedSteps,
  workoutGoalLabels,
} from "@/lib/exercise-utils";
import { cloneCatalogWorkout, createSession, updateMyWorkout } from "@/lib/train-api";
import { hasPremiumAccess } from "@/lib/user-utils";

type Props = {
  id: string;
  routineId?: string;
};

type LoadedExercise = {
  item: WorkoutItem;
  exercise: Exercise | null;
};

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
    <div className="overflow-hidden rounded-xl border border-white/10 light:border-black/10 bg-[#0a0a0a] light:bg-white">
      <ExerciseMedia src={src} alt={alt} preview className="aspect-[4/3] w-full object-cover" poster={poster} />
      <p className="border-t border-white/6 light:border-black/10 px-3 py-2 text-center text-[10px] uppercase tracking-wide text-zinc-500">
        {caption}
      </p>
    </div>
  );
}

export default function WorkoutDetailContent({ id, routineId }: Props) {
  const { user } = useAuth();
  const router = useRouter();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [routineTitle, setRoutineTitle] = useState<string | null>(null);
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [loaded, setLoaded] = useState<LoadedExercise[]>([]);
  const [index, setIndex] = useState(0);
  const stripRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setIndex(0);

    async function load() {
      try {
        const [w, muscleRes] = await Promise.all([fetchWorkoutById(id), fetchMuscles({ limit: 100 })]);
        if (cancelled) return;
        setWorkout(w);
        setMuscles(muscleRes.data);
        if (w.author?.trainer_id) {
          savePTAttribution({
            trainer_profile_id: w.author.trainer_id,
            content_type: "workout",
            content_id: w.id,
            title: w.title,
          });
        }

        const details = await Promise.all(
          w.items.map(async (item) => {
            try {
              const exercise = await fetchExerciseById(item.exercise_id);
              return { item, exercise };
            } catch {
              return { item, exercise: null as Exercise | null };
            }
          }),
        );
        if (!cancelled) setLoaded(details);
      } catch {
        if (!cancelled) setError("Không tìm thấy buổi tập.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!routineId) {
      setRoutineTitle(null);
      return;
    }
    fetchRoutineById(routineId, { track: false })
      .then((routine) => setRoutineTitle(routine.title))
      .catch(() => setRoutineTitle(null));
  }, [routineId]);

  // Keep the selected exercise visible in the strip (without scrolling the page).
  useEffect(() => {
    const strip = stripRef.current;
    const card = strip?.children[index] as HTMLElement | undefined;
    if (!strip || !card) return;
    strip.scrollTo({
      left: card.offsetLeft - (strip.clientWidth - card.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [index, loaded.length]);

  const current = loaded[index] ?? null;
  const exercise = current?.exercise ?? null;
  const item = current?.item ?? null;

  const muscleHighlights = useMemo(
    () => (exercise ? buildMuscleHighlights(exercise.muscles ?? [], muscles) : {}),
    [exercise, muscles],
  );
  const roleGroups = useMemo(
    () => (exercise ? musclesByRole(exercise.muscles ?? []) : null),
    [exercise],
  );
  const steps = exercise ? sortedSteps(exercise) : [];

  const go = useCallback(
    (next: number) => {
      if (loaded.length === 0) return;
      setIndex(((next % loaded.length) + loaded.length) % loaded.length);
    },
    [loaded.length],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index]);

  async function startSession() {
    if (!workout || !user) return;
    setBusy(true);
    setActionError(null);
    try {
      const session = await createSession({ workout_id: workout.id });
      router.push(`/train/sessions/${session.id}`);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Không bắt đầu được buổi tập");
      setBusy(false);
    }
  }

  async function cloneAndEdit() {
    if (!workout || !user) return;
    setBusy(true);
    setActionError(null);
    try {
      const w = await cloneCatalogWorkout(workout.id);
      router.push(`/train/workouts/${w.id}`);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Không sao chép được");
      setBusy(false);
    }
  }

  async function togglePublish(next: boolean) {
    if (!workout || !user) return;
    setBusy(true);
    setActionError(null);
    try {
      const updated = await updateMyWorkout(workout.id, { is_public: next });
      if (!next && updated.owner_user_id != null && !updated.is_public) {
        router.push(`/train/workouts/${workout.id}`);
        return;
      }
      setWorkout((prev) =>
        prev
          ? {
              ...prev,
              is_public: updated.is_public,
              owner_user_id: updated.owner_user_id,
              user_id: updated.user_id,
              views: updated.views ?? prev.views,
            }
          : prev,
      );
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Không cập nhật được trạng thái đăng");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <MemberPageShell requireAuth={false} title="BUỔI TẬP" subtitle="Đang tải…">
        <div className="mx-auto max-w-6xl animate-pulse space-y-4">
          <div className="h-8 w-48 rounded bg-white/5 light:bg-black/5" />
          <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
            <div className="h-96 rounded-2xl bg-white/5 light:bg-black/5" />
            <div className="h-80 rounded-2xl bg-white/5 light:bg-black/5" />
          </div>
        </div>
      </MemberPageShell>
    );
  }

  if (error || !workout) {
    return (
      <MemberPageShell requireAuth={false} title="BUỔI TẬP" subtitle="Không tìm thấy">
        <p className="text-sm text-red-300">{error}</p>
        <Link href="/workouts" className="mt-4 inline-block text-sm text-[#da1f27] hover:underline">
          ← Về danh sách buổi tập
        </Link>
      </MemberPageShell>
    );
  }

  const video1 = exercise?.demo_video_1;
  const video2 = exercise?.demo_video_2;
  const poster = exercise ? exercisePoster(exercise) : "";
  const fallbackImg = exercise ? exerciseImage(exercise) : "";
  const uid = user?.id != null ? Number(user.id) : null;
  const isOwner =
    uid != null &&
    (workout.owner_user_id != null
      ? Number(workout.owner_user_id) === uid
      : workout.user_id != null && Number(workout.user_id) === uid);
  const isPublished = Boolean(workout.is_public) || workout.owner_user_id == null;
  const views = workout.views ?? 0;

  return (
    <MemberPageShell wide requireAuth={false} title={workout.title} subtitle="Duyệt bài tập · xem nhóm cơ">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
          <Link href="/workouts" className="font-medium uppercase tracking-wide hover:text-[#da1f27]">
            ← Tất cả buổi tập
          </Link>
          {isOwner ? (
            <>
              <span>·</span>
              <Link href="/pt/content" className="font-medium uppercase tracking-wide hover:text-[#da1f27]">
                Quản lý nội dung
              </Link>
            </>
          ) : null}
          {routineId ? (
            <>
              <span>·</span>
              <Link href={`/routines/${routineId}`} className="font-medium uppercase tracking-wide hover:text-[#da1f27]">
                {routineTitle || "Giáo án"}
              </Link>
            </>
          ) : null}
        </div>

        {/* Workout header */}
        <header className="mt-5 overflow-hidden rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white">
          {workout.image_url ? (
            <div className="relative h-44 w-full sm:h-56">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={workout.image_url} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-[#111]/40 to-transparent" />
            </div>
          ) : null}
          <div className="px-5 py-5 sm:px-7">
          <div className="flex flex-wrap items-center gap-3">
            <GoalBadge value={workout.goal} />
            <DifficultyBadge value={workout.difficulty} />
            {isOwner ? (
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  isPublished ? "bg-emerald-500/15 text-emerald-300" : "bg-white/5 light:bg-black/5 text-zinc-400 light:text-zinc-600"
                }`}
              >
                {isPublished ? "Đã đăng" : "Bản nháp"}
              </span>
            ) : (
              <ContentVisibilityBadge isPublic={isPublished} />
            )}
            <span className="text-xs text-zinc-500">
              {label(workoutGoalLabels, workout.goal)} · {label(difficultyLabels, workout.difficulty)}
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-4xl">{workout.title}</h1>
          {workout.author ? (
            <div className="mt-3">
              <AuthorBadge
                author={workout.author}
                tone="dark"
                size="md"
                contentType="workout"
                contentId={workout.id}
                contentTitle={workout.title}
              />
            </div>
          ) : null}
          {isOwner ? (
            <p className="mt-3 text-sm text-zinc-400 light:text-zinc-600">
              Bạn quản lý buổi tập này. Sửa nội dung, đăng lên catalog và theo dõi hội viên tìm thấy bạn.
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {isOwner ? (
              <>
                <Link
                  href={`/train/workouts/${workout.id}`}
                  className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
                >
                  Sửa buổi tập
                </Link>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void togglePublish(!isPublished)}
                  className="rounded-md border border-white/14 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/35 disabled:opacity-50"
                >
                  {busy ? "…" : isPublished ? "Gỡ đăng" : "Đăng lên catalog"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void startSession()}
                  className="rounded-md border border-white/14 light:border-black/10 px-4 py-2 text-sm text-zinc-400 light:text-zinc-600 hover:border-white/30 disabled:opacity-50"
                >
                  Bắt đầu & ghi hiệp
                </button>
              </>
            ) : (
              <PremiumActionGate label="Thao tác tập luyện">
                {({ run }) => (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => run(() => startSession())}
                      className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
                    >
                      Bắt đầu & ghi hiệp
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => run(() => cloneAndEdit())}
                      className="rounded-md border border-white/14 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/35 disabled:opacity-50"
                    >
                      Sao chép vào buổi tập của tôi
                    </button>
                    <ApplyEnrollmentButton
                      workoutId={workout.id}
                      onError={setActionError}
                      label="Áp dụng N tuần"
                      requirePremium
                    />
                  </>
                )}
              </PremiumActionGate>
            )}
            {!isOwner ? (
              <>
                <SaveWorkoutButton workoutId={workout.id} variant="button" />
                {workout.author?.trainer_id ? (
                  <LikeContentButton
                    trainerProfileId={workout.author.trainer_id}
                    contentType="workout"
                    contentId={workout.id}
                    title={workout.title}
                  />
                ) : null}
                <SaveWorkoutLoginHint />
              </>
            ) : null}
          </div>
          {!isOwner && user && !hasPremiumAccess(user) ? (
            <p className="mt-3 text-xs text-zinc-500">
              Xem miễn phí. Ghi hiệp, sao chép và kế hoạch nhiều tuần cần{" "}
              <Link href="/premium" className="text-[#ff8a90] hover:underline">
                Premium
              </Link>
              .
            </p>
          ) : null}
          {actionError ? <p className="mt-3 text-sm text-[#ff8a90]">{actionError}</p> : null}
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-zinc-500">
            <span>{workout.exercise_count} bài tập</span>
            <span>{workout.total_sets} hiệp tổng</span>
            {isOwner || views > 0 ? (
              <span>
                {views} lượt xem
              </span>
            ) : null}
            <span>
              Đang xem {index + 1} / {loaded.length || workout.items.length}
            </span>
          </div>
          </div>
        </header>

        {/* Exercise strip */}
        {loaded.length > 0 ? (
          <div ref={stripRef} className="scrollbar-slim relative mt-4 flex gap-2 overflow-x-auto pb-3">
            {loaded.map((row, i) => {
              const active = i === index;
              return (
                <button
                  key={row.item.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`shrink-0 rounded-lg border px-3 py-2 text-left transition ${
                    active
                      ? "border-[#da1f27]/50 bg-[#da1f27]/12 text-white light:text-[#c81c24]"
                      : "border-white/8 light:border-black/10 bg-[#111] light:bg-white text-zinc-400 light:text-zinc-600 hover:border-white/20"
                  }`}
                >
                  <p className="text-[10px] uppercase tracking-wide text-zinc-500">#{i + 1}</p>
                  <p className="max-w-[9rem] truncate text-sm font-medium">{row.item.exercise_name}</p>
                  <p className="text-[10px] text-zinc-600 light:text-zinc-500">
                    {row.item.sets} × {row.item.reps}
                  </p>
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Main: detail + body map */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
          <div className="space-y-5">
            {item ? (
              <section className="overflow-hidden rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white">
                <div className="border-b border-white/8 light:border-black/10 px-5 py-4 sm:px-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
                        Bài tập {index + 1} / {loaded.length}
                      </p>
                      <h2 className="mt-1 font-display text-2xl tracking-wide text-white light:text-zinc-900 sm:text-3xl">
                        {item.exercise_name}
                      </h2>
                      <p className="mt-2 text-sm text-zinc-400 light:text-zinc-600">
                        Khối lượng:{" "}
                        <span className="font-semibold text-white light:text-zinc-900">
                          {item.sets} hiệp × {item.reps} lần
                        </span>
                      </p>
                    </div>
                    {exercise ? (
                      <Link
                        href={`/exercises/${exercise.slug}`}
                        className="text-xs text-[#ff8a90] hover:text-white"
                      >
                        Hướng dẫn đầy đủ →
                      </Link>
                    ) : null}
                  </div>
                  {exercise ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <DifficultyBadge value={exercise.difficulty} />
                      {exercise.equipment_name ? (
                        <span className="rounded bg-white/8 light:bg-black/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-zinc-400 light:text-zinc-600">
                          {exercise.equipment_name}
                        </span>
                      ) : null}
                      <span className="rounded bg-white/8 light:bg-black/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-zinc-400 light:text-zinc-600">
                        {label(mechanicLabels, exercise.mechanic)}
                      </span>
                      <span className="rounded bg-white/8 light:bg-black/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-zinc-400 light:text-zinc-600">
                        {label(forceLabels, exercise.force)}
                      </span>
                    </div>
                  ) : null}
                  {exercise?.summary ? (
                    <p className="mt-3 text-sm leading-relaxed text-zinc-400 light:text-zinc-600">{exercise.summary}</p>
                  ) : null}
                </div>

                <div className="space-y-6 px-5 py-5 sm:px-6">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                      Demo chuyển động
                    </h3>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {video1 ? (
                        <PhaseDemo
                          src={video1}
                          alt={`${item.exercise_name} phase 1`}
                          caption="Tư thế bắt đầu"
                          poster={poster}
                        />
                      ) : fallbackImg ? (
                        <PhaseDemo src={fallbackImg} alt={item.exercise_name} caption="Minh họa" />
                      ) : (
                        <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-white/10 light:border-black/10 text-sm text-zinc-600 light:text-zinc-500">
                          Chưa có media demo
                        </div>
                      )}
                      {video2 ? (
                        <PhaseDemo
                          src={video2}
                          alt={`${item.exercise_name} phase 2`}
                          caption="Tư thế giữa / kết thúc"
                          poster={poster}
                        />
                      ) : video1 ? (
                        <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-white/10 light:border-black/10 text-sm text-zinc-600 light:text-zinc-500">
                          Demo một pha
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {steps.length > 0 ? (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                        Cách thực hiện
                      </h3>
                      <ol className="mt-3 space-y-2">
                        {steps.map((step, i) => (
                          <li
                            key={step.id}
                            className="flex gap-3 rounded-xl border border-white/8 light:border-black/10 bg-[#0d0d0d] light:bg-white p-3"
                          >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#da1f27]/15 text-sm font-semibold text-[#da1f27]">
                              {i + 1}
                            </span>
                            <p className="pt-0.5 text-sm leading-relaxed text-zinc-300 light:text-zinc-600">{step.content}</p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/8 light:border-black/10 pt-4">
                    <button
                      type="button"
                      onClick={() => go(index - 1)}
                      disabled={loaded.length < 2}
                      className="rounded-md border border-white/14 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/35 disabled:opacity-40"
                    >
                      ← Trước
                    </button>
                    <p className="text-[10px] uppercase tracking-wide text-zinc-600 light:text-zinc-500">Phím ← →</p>
                    <button
                      type="button"
                      onClick={() => go(index + 1)}
                      disabled={loaded.length < 2}
                      className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-40"
                    >
                      Bài tiếp theo →
                    </button>
                  </div>
                </div>
              </section>
            ) : (
              <p className="rounded-xl border border-white/8 light:border-black/10 bg-[#111] light:bg-white px-5 py-8 text-center text-sm text-zinc-500">
                Buổi tập này chưa có bài tập.
              </p>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white p-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                Nhóm cơ cho động tác này
              </h3>
              <p className="mt-1 text-xs text-zinc-600 light:text-zinc-500">
                Tô sáng theo bài tập hiện tại — không phải cả buổi.
              </p>
              <div className="mt-4">
                <ExerciseMuscleMap highlights={muscleHighlights} />
              </div>
            </div>

            {roleGroups && (roleGroups.primary.length > 0 || roleGroups.secondary.length > 0) ? (
              <div className="rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white p-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  Nhóm cơ mục tiêu
                </h3>
                <div className="mt-3 space-y-3 text-sm">
                  {roleGroups.primary.length > 0 ? (
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#da1f27]">
                        Cơ chính
                      </p>
                      <ul className="mt-1 space-y-1 text-zinc-300 light:text-zinc-600">
                        {roleGroups.primary.map((m) => (
                          <li key={`p-${m.muscle_id}`}>{m.muscle_name}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {roleGroups.secondary.length > 0 ? (
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#f59e0b]">
                        Cơ phụ
                      </p>
                      <ul className="mt-1 space-y-1 text-zinc-300 light:text-zinc-600">
                        {roleGroups.secondary.map((m) => (
                          <li key={`s-${m.muscle_id}`}>{m.muscle_name}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {roleGroups.tertiary.length > 0 ? (
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#fbbf24]">
                        Cơ hỗ trợ
                      </p>
                      <ul className="mt-1 space-y-1 text-zinc-300 light:text-zinc-600">
                        {roleGroups.tertiary.map((m) => (
                          <li key={`t-${m.muscle_id}`}>
                            {m.muscle_name}
                            <span className="ml-1 text-zinc-600 light:text-zinc-500">
                              · {label(muscleRoleLabels, m.role)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white p-5 text-sm text-zinc-600 light:text-zinc-500">
                Chưa có dữ liệu nhóm cơ cho bài này.
              </div>
            )}
          </aside>
        </div>
      </div>
    </MemberPageShell>
  );
}
