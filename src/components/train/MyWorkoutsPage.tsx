"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import { ApiError } from "@/lib/api";
import { createSession, deleteMyWorkout, listMyWorkouts } from "@/lib/train-api";
import type { MyWorkout } from "@/lib/train-types";

const DIFFICULTY_LABEL: Record<string, string> = {
  novice: "Cơ bản",
  intermediate: "Trung cấp",
  advanced: "Nâng cao",
};

const DIFFICULTY_TONE: Record<string, string> = {
  novice: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  intermediate: "bg-amber-500/15 text-amber-300 border-amber-500/35",
  advanced: "bg-[#da1f27]/15 text-[#ff8a90] border-[#da1f27]/35",
};

const GOAL_LABEL: Record<string, string> = {
  gain_muscle: "Tăng cơ",
  gain_strength: "Tăng sức mạnh",
  lose_weight: "Giảm cân",
};

function difficultyLabel(v: string) {
  return DIFFICULTY_LABEL[v] || v;
}

function difficultyTone(v: string) {
  return DIFFICULTY_TONE[v] || "bg-white/8 light:bg-black/5 text-zinc-400 light:text-zinc-600 border-white/15 light:border-black/10";
}

function goalLabel(v: string) {
  return GOAL_LABEL[v] || v;
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#111] light:bg-white px-4 py-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-1 font-display text-2xl text-white light:text-zinc-900">{value}</p>
    </div>
  );
}

function WorkoutThumb({ w }: { w: MyWorkout }) {
  if (w.image_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={w.image_url} alt="" className="h-full w-full object-cover" />;
  }
  const initial = w.title.trim().charAt(0).toUpperCase() || "?";
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#da1f27]/25 to-[#0c0c0c]">
      <span className="font-display text-3xl text-white/70">{initial}</span>
    </div>
  );
}

export default function MyWorkoutsPage() {
  const router = useRouter();
  const [list, setList] = useState<MyWorkout[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);

  useEffect(() => {
    listMyWorkouts()
      .then((r) => setList(r.data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Không thể tải dữ liệu"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return list;
    return list.filter((w) => w.title.toLowerCase().includes(needle));
  }, [list, q]);

  const stats = useMemo(() => {
    const totalSets = list.reduce((sum, w) => sum + w.total_sets, 0);
    const totalExercises = list.reduce((sum, w) => sum + w.exercise_count, 0);
    return { count: list.length, totalSets, totalExercises };
  }, [list]);

  async function start(w: MyWorkout) {
    setBusy(w.id);
    try {
      const session = await createSession({ workout_id: w.id });
      router.push(`/train/sessions/${session.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không thể bắt đầu");
      setBusy(null);
    }
  }

  async function remove(id: number) {
    if (!confirm("Xóa bài tập này?")) return;
    try {
      await deleteMyWorkout(id);
      setList((prev) => prev.filter((w) => w.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Xóa thất bại");
    }
  }

  async function startFreestyle() {
    setBusy(0);
    try {
      const session = await createSession({ title: "Buổi tập tự do", items: [] });
      router.push(`/train/sessions/${session.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không thể bắt đầu");
      setBusy(null);
    }
  }

  return (
    <MemberPageShell
      title="BÀI TẬP CỦA TÔI"
      subtitle="Tạo bài tập mẫu, sau đó ghi lại mức tạ & số lần lặp mỗi khi bạn tập."
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <Link
            href="/train/workouts/new"
            className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
          >
            Tạo bài tập mới
          </Link>
          <button
            type="button"
            onClick={() => void startFreestyle()}
            disabled={busy === 0}
            className="rounded-md border border-white/14 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/35 disabled:opacity-50"
          >
            Buổi tập tự do (trống)
          </button>
        </div>
        {list.length > 0 ? (
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm theo tên…"
            className="w-full max-w-xs rounded-md border border-white/12 light:border-black/10 bg-black/40 px-3 py-2 text-sm text-white light:text-zinc-900 placeholder:text-zinc-600 light:placeholder:text-zinc-500 outline-none focus:border-[#da1f27]/50 sm:w-56"
          />
        ) : null}
      </div>

      {error ? <p className="mt-4 text-sm text-[#ff8a90]">{error}</p> : null}

      {!loading && list.length > 0 ? (
        <div className="mt-6 grid grid-cols-3 gap-3">
          <StatTile label="Tổng bài tập" value={String(stats.count)} />
          <StatTile label="Tổng hiệp" value={String(stats.totalSets)} />
          <StatTile label="Tổng động tác" value={String(stats.totalExercises)} />
        </div>
      ) : null}

      <div className="mt-6">
        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl border border-white/8 light:border-black/10 bg-white/5 light:bg-black/5" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#111] light:bg-white px-5 py-8 text-center text-sm text-zinc-500">
            Chưa có bài tập cá nhân nào. Hãy tạo mới hoặc sao chép từ danh mục bài tập.
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#111] light:bg-white px-5 py-8 text-center text-sm text-zinc-500">
            Không tìm thấy bài tập nào khớp với &ldquo;{q}&rdquo;.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.map((w) => (
              <div
                key={w.id}
                className="flex gap-3 overflow-hidden rounded-xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white transition hover:border-[#da1f27]/30"
              >
                <Link href={`/train/workouts/${w.id}`} className="relative h-auto w-24 shrink-0 self-stretch bg-[#0c0c0c] light:bg-white sm:w-28">
                  <WorkoutThumb w={w} />
                </Link>
                <div className="min-w-0 flex-1 py-3 pr-3">
                  <Link
                    href={`/train/workouts/${w.id}`}
                    className="block truncate font-display text-lg text-white light:text-zinc-900 hover:text-[#ff8a90]"
                  >
                    {w.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {w.exercise_count} bài tập · {w.total_sets} hiệp
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${difficultyTone(w.difficulty)}`}
                    >
                      {difficultyLabel(w.difficulty)}
                    </span>
                    <span className="rounded-full border border-white/10 light:border-black/10 bg-white/5 light:bg-black/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-400 light:text-zinc-600">
                      {goalLabel(w.goal)}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy === w.id}
                      onClick={() => void start(w)}
                      className="rounded-md bg-[#da1f27] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
                    >
                      Bắt đầu
                    </button>
                    <Link
                      href={`/train/workouts/${w.id}`}
                      className="rounded-md border border-white/14 light:border-black/10 px-3 py-1.5 text-xs text-zinc-300 light:text-zinc-600"
                    >
                      Sửa
                    </Link>
                    <button
                      type="button"
                      onClick={() => void remove(w.id)}
                      className="rounded-md px-3 py-1.5 text-xs text-zinc-500 hover:text-[#ff8a90]"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MemberPageShell>
  );
}
