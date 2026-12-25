"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import { DifficultyBadge, GoalBadge } from "@/components/member/UtilityCard";
import ApplyEnrollmentButton from "@/components/train/ApplyEnrollmentButton";
import LikeContentButton from "@/components/common/LikeContentButton";
import ContentVisibilityBadge from "@/components/common/ContentVisibilityBadge";
import { fetchRoutineById } from "@/lib/catalog-api";
import { trackRoutineLeave } from "@/lib/view-tracking";
import type { RoutineDetail } from "@/lib/catalog-types";
import { difficultyLabels, label } from "@/lib/exercise-utils";
import { useAuth } from "@/context/AuthProvider";
import { hasPremiumAccess } from "@/lib/user-utils";

type Props = {
  id: string;
};

export default function RoutineDetailPage({ id }: Props) {
  const { user } = useAuth();
  const [routine, setRoutine] = useState<RoutineDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchRoutineById(id)
      .then(setRoutine)
      .catch(() => setError("Không tìm thấy giáo án."))
      .finally(() => setLoading(false));
  }, [id]);

  const routineId = routine?.id;
  const viewToken = routine?.view_token;
  useEffect(() => {
    if (!routineId || !viewToken) return;
    return trackRoutineLeave(routineId, viewToken);
  }, [routineId, viewToken]);

  if (loading) {
    return (
      <MemberPageShell requireAuth={false} title="GIÁO ÁN" subtitle="Đang tải…">
        <p className="text-sm text-zinc-500">Đang tải giáo án…</p>
      </MemberPageShell>
    );
  }

  if (error || !routine) {
    return (
      <MemberPageShell requireAuth={false} title="GIÁO ÁN" subtitle="Không tìm thấy">
        <p className="text-sm text-red-300">{error}</p>
        <Link href="/routines" className="mt-4 inline-block text-sm text-[#da1f27] hover:underline">
          ← Về danh sách giáo án
        </Link>
      </MemberPageShell>
    );
  }

  return (
    <MemberPageShell
      wide
      requireAuth={false}
      title={routine.title}
      subtitle={routine.description || "Giáo án tập luyện"}
    >
      <div className="mx-auto max-w-4xl">
        <Link
          href="/routines"
          className="text-xs font-medium uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]"
        >
          ← Tất cả giáo án
        </Link>

        <section className="mt-6 overflow-hidden rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white">
          {routine.image_url ? (
            <div className="relative h-48 w-full sm:h-64">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={routine.image_url} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-[#111]/40 to-transparent" />
            </div>
          ) : null}
          <div className="border-b border-white/8 light:border-black/10 px-6 py-5 sm:px-8">
            <div className="flex flex-wrap items-center gap-3">
              <DifficultyBadge value={routine.difficulty} />
              <span className="text-xs text-zinc-500">{label(difficultyLabels, routine.difficulty)}</span>
              <ContentVisibilityBadge isPublic={Boolean(routine.is_public)} />
            </div>
            <h1 className="mt-3 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-4xl">
              {routine.title}
            </h1>
            {routine.description ? (
              <p className="mt-3 text-base leading-relaxed text-zinc-400 light:text-zinc-600">{routine.description}</p>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-zinc-500">
              <span>{routine.workout_count} buổi tập</span>
              <span>{routine.exercise_count} bài tập</span>
              <span>{routine.total_sets} hiệp tổng</span>
              {(routine.views ?? 0) > 0 ? <span>{routine.views} lượt xem</span> : null}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <ApplyEnrollmentButton
                routineId={routine.id}
                onError={setActionError}
                label="Áp dụng N tuần"
                requirePremium
              />
              {routine.author?.trainer_id ? (
                <LikeContentButton
                  trainerProfileId={routine.author.trainer_id}
                  contentType="routine"
                  contentId={routine.id}
                  title={routine.title}
                />
              ) : null}
              {user && !hasPremiumAccess(user) ? (
                <p className="text-xs text-zinc-500">
                  Xem miễn phí. Theo dõi giáo án đầy đủ cần{" "}
                  <Link href="/premium" className="text-[#ff8a90] hover:underline">
                    Premium
                  </Link>
                  .
                </p>
              ) : null}
            </div>
            {actionError ? <p className="mt-2 text-sm text-[#ff8a90]">{actionError}</p> : null}
          </div>

          <div className="px-6 py-6 sm:px-8">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
              Buổi tập trong giáo án
            </h2>
            <p className="mt-2 text-sm text-zinc-500">
              Mỗi buổi mở trang riêng với danh sách bài tập đầy đủ.
            </p>
            <div className="mt-4 space-y-3">
              {routine.items.map((workout, index) => (
                <Link
                  key={workout.id}
                  href={`/workouts/${workout.workout_id}`}
                  className="flex items-center justify-between gap-4 rounded-xl border border-white/8 light:border-black/10 bg-[#0d0d0d] light:bg-white px-4 py-4 transition hover:border-[#da1f27]/30 hover:bg-white/[0.02]"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-600 light:text-zinc-500">Ngày {index + 1}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-white light:text-zinc-900">{workout.workout_title}</span>
                      {workout.goal ? <GoalBadge value={workout.goal} /> : null}
                      {workout.difficulty ? <DifficultyBadge value={workout.difficulty} /> : null}
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">
                      {workout.exercise_count} bài tập · {workout.total_sets} hiệp
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium uppercase tracking-wide text-[#da1f27]">
                    Mở →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </MemberPageShell>
  );
}
