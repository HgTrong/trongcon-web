"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import WorkoutCard from "@/components/workouts/WorkoutCard";
import { fetchEquipments, fetchExercises, fetchMuscles, fetchWorkouts } from "@/lib/catalog-api";
import { fetchSavedWorkouts } from "@/lib/saved-workouts-api";
import type { Equipment, ExerciseListItem, Muscle, Workout } from "@/lib/catalog-types";
import { difficultyLabels, label, workoutGoalLabels } from "@/lib/exercise-utils";

const difficulties = ["", "novice", "intermediate", "advanced"] as const;
const goals = ["", "gain_muscle", "gain_strength", "lose_weight"] as const;
const sorts = [
  { value: "id:DESC", order_by: "id", order_dir: "DESC", label: "Mới nhất" },
  { value: "title:ASC", order_by: "title", order_dir: "ASC", label: "Tên A–Z" },
  { value: "title:DESC", order_by: "title", order_dir: "DESC", label: "Tên Z–A" },
  { value: "difficulty:ASC", order_by: "difficulty", order_dir: "ASC", label: "Độ khó" },
] as const;
const PAGE_SIZE = 9;

function FilterSelect({
  label: selectLabel,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="flex min-w-[9rem] flex-col gap-1">
      <span className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">{selectLabel}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-white/10 light:border-black/10 bg-[#141414] light:bg-white px-3 py-2 text-sm text-white light:text-zinc-900 focus:border-[#da1f27]/50 focus:outline-none"
      >
        {options.map((opt) => (
          <option key={opt.value || "all"} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function WorkoutsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const difficultyFromUrl = searchParams.get("difficulty") ?? "";
  const goalFromUrl = searchParams.get("goal") ?? "";
  const qFromUrl = searchParams.get("q") ?? "";
  const sortFromUrl = searchParams.get("sort") ?? "id:DESC";
  const viewFromUrl = searchParams.get("view") === "saved" ? "saved" : "all";

  const [items, setItems] = useState<Workout[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState(qFromUrl);
  const [query, setQuery] = useState(qFromUrl);
  const [difficulty, setDifficulty] = useState(difficultyFromUrl);
  const [goal, setGoal] = useState(goalFromUrl);
  const [sort, setSort] = useState(sortFromUrl);
  const [view, setView] = useState<"all" | "saved">(viewFromUrl);
  const [loading, setLoading] = useState(true);
  const [exercises, setExercises] = useState<ExerciseListItem[]>([]);
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [equipments, setEquipments] = useState<Equipment[]>([]);

  const sortConfig = sorts.find((s) => s.value === sort) ?? sorts[0];

  useEffect(() => {
    setDifficulty(difficulties.includes(difficultyFromUrl as (typeof difficulties)[number]) ? difficultyFromUrl : "");
    setGoal(goals.includes(goalFromUrl as (typeof goals)[number]) ? goalFromUrl : "");
    setQ(qFromUrl);
    setQuery(qFromUrl);
    setSort(sorts.some((s) => s.value === sortFromUrl) ? sortFromUrl : "id:DESC");
    setView(viewFromUrl);
    setPage(1);
  }, [difficultyFromUrl, goalFromUrl, qFromUrl, sortFromUrl, viewFromUrl]);

  useEffect(() => {
    Promise.all([
      fetchExercises({ limit: 500 }),
      fetchMuscles(),
      fetchEquipments(),
    ])
      .then(([exRes, muscleRes, eqRes]) => {
        setExercises(exRes.data);
        setMuscles(muscleRes.data);
        setEquipments(eqRes.data);
      })
      .catch(() => {});
  }, []);

  const exerciseById = useMemo(
    () => new Map(exercises.map((e) => [e.id, e])),
    [exercises],
  );
  const equipmentById = useMemo(
    () => new Map(equipments.map((e) => [e.id, e])),
    [equipments],
  );

  const syncUrl = useCallback(
    (next: { q?: string; difficulty?: string; goal?: string; sort?: string; view?: string; page?: number }) => {
      const params = new URLSearchParams();
      const nextQ = next.q ?? query;
      const nextDifficulty = next.difficulty ?? difficulty;
      const nextGoal = next.goal ?? goal;
      const nextSort = next.sort ?? sort;
      const nextView = next.view ?? view;
      const nextPage = next.page ?? page;
      if (nextQ) params.set("q", nextQ);
      if (nextDifficulty) params.set("difficulty", nextDifficulty);
      if (nextGoal) params.set("goal", nextGoal);
      if (nextSort && nextSort !== "id:DESC") params.set("sort", nextSort);
      if (nextView === "saved") params.set("view", "saved");
      if (nextPage > 1) params.set("page", String(nextPage));
      const qs = params.toString();
      router.replace(qs ? `/workouts?${qs}` : "/workouts", { scroll: false });
    },
    [router, query, difficulty, goal, sort, view, page],
  );

  function filterWorkoutsLocally(list: Workout[]) {
    return list.filter((w) => {
      if (difficulty && w.difficulty !== difficulty) return false;
      if (goal && w.goal !== goal) return false;
      if (query) {
        const hay = w.title.toLowerCase();
        if (!hay.includes(query.toLowerCase())) return false;
      }
      return true;
    });
  }

  useEffect(() => {
    setLoading(true);
    if (view === "saved") {
      fetchSavedWorkouts({ page, limit: PAGE_SIZE })
        .then((res) => {
          const filtered = filterWorkoutsLocally(res.data);
          setItems(filtered);
          setTotal(res.total);
        })
        .catch(() => {
          setItems([]);
          setTotal(0);
        })
        .finally(() => setLoading(false));
      return;
    }

    fetchWorkouts({
      page,
      limit: PAGE_SIZE,
      q: query || undefined,
      difficulty: difficulty || undefined,
      goal: goal || undefined,
      order_by: sortConfig.order_by,
      order_dir: sortConfig.order_dir,
    })
      .then((res) => {
        setItems(res.data);
        setTotal(res.total);
      })
      .catch(() => {
        setItems([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [page, query, difficulty, goal, sortConfig.order_by, sortConfig.order_dir, view]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const activeFilters = useMemo(() => {
    const chips: { key: string; label: string; clear: () => void }[] = [];
    if (query) {
      chips.push({
        key: "q",
        label: `Tìm: ${query}`,
        clear: () => {
          setQ("");
          setQuery("");
          setPage(1);
          syncUrl({ q: "", page: 1 });
        },
      });
    }
    if (difficulty) {
      chips.push({
        key: "difficulty",
        label: label(difficultyLabels, difficulty),
        clear: () => {
          setDifficulty("");
          setPage(1);
          syncUrl({ difficulty: "", page: 1 });
        },
      });
    }
    if (goal) {
      chips.push({
        key: "goal",
        label: label(workoutGoalLabels, goal),
        clear: () => {
          setGoal("");
          setPage(1);
          syncUrl({ goal: "", page: 1 });
        },
      });
    }
    return chips;
  }, [query, difficulty, goal, syncUrl]);

  function applyFilter(patch: {
    difficulty?: string;
    goal?: string;
    sort?: string;
  }) {
    setPage(1);
    if (patch.difficulty !== undefined) setDifficulty(patch.difficulty);
    if (patch.goal !== undefined) setGoal(patch.goal);
    if (patch.sort !== undefined) setSort(patch.sort);
    syncUrl({ ...patch, page: 1 });
  }

  return (
    <MemberPageShell
      wide
      requireAuth={false}
      title="BUỔI TẬP"
      subtitle="Duyệt session mẫu — lọc theo mục tiêu & độ khó, xem nhóm cơ và dụng cụ trên mỗi thẻ. Ghi hiệp cần Premium."
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <FilterSelect
            label="Sắp xếp"
            value={sort}
            onChange={(value) => applyFilter({ sort: value })}
            options={sorts.map((s) => ({ value: s.value, label: s.label }))}
          />

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
            <FilterSelect
              label="Độ khó"
              value={difficulty}
              onChange={(value) => applyFilter({ difficulty: value })}
              options={[
                { value: "", label: "Mọi cấp độ" },
                { value: "novice", label: "Cơ bản" },
                { value: "intermediate", label: "Trung cấp" },
                { value: "advanced", label: "Nâng cao" },
              ]}
            />
            <FilterSelect
              label="Mục tiêu"
              value={goal}
              onChange={(value) => applyFilter({ goal: value })}
              options={[
                { value: "", label: "Mọi mục tiêu" },
                { value: "gain_muscle", label: "Tăng cơ" },
                { value: "gain_strength", label: "Tăng sức mạnh" },
                { value: "lose_weight", label: "Giảm cân" },
              ]}
            />
            <form
              className="flex min-w-[14rem] flex-1 gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                setPage(1);
                setQuery(q.trim());
                syncUrl({ q: q.trim(), page: 1 });
              }}
            >
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm buổi tập…"
                className="w-full rounded-md border border-white/10 light:border-black/10 bg-[#141414] light:bg-white px-3 py-2 text-sm text-white light:text-zinc-900 placeholder:text-zinc-600 light:placeholder:text-zinc-400 focus:border-[#da1f27]/50 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-md bg-[#da1f27] px-4 py-2 text-sm font-medium text-white hover:bg-[#b81920]"
              >
                Tìm
              </button>
            </form>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-md border border-[#1e3a5f]/40 bg-[#1e3a5f]/20 px-3 py-2 text-xs">
          <span className="font-semibold uppercase tracking-wide text-sky-300/90">Bộ lọc đang bật</span>
          <span className="text-zinc-600">|</span>
          {activeFilters.length === 0 ? (
            <span className="text-zinc-500">Không có</span>
          ) : (
            activeFilters.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="rounded-full bg-white/8 light:bg-black/10 px-2.5 py-0.5 text-zinc-300 light:text-zinc-600 transition hover:bg-white/12 light:hover:bg-black/10 hover:text-white light:hover:text-zinc-900"
              >
                {chip.label} ×
              </button>
            ))
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 light:border-black/10 pb-3">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => {
                setView("all");
                setPage(1);
                syncUrl({ view: "all", page: 1 });
              }}
              className={`rounded-t-md px-4 py-2 text-sm transition ${
                view === "all"
                  ? "border-b-2 border-[#da1f27] font-semibold text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              Buổi tập TrongCon
            </button>
            <button
              type="button"
              onClick={() => {
                setView("saved");
                setPage(1);
                syncUrl({ view: "saved", page: 1 });
              }}
              className={`rounded-t-md px-4 py-2 text-sm transition ${
                view === "saved"
                  ? "border-b-2 border-[#da1f27] font-semibold text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              Buổi tập của tôi
            </button>
            <Link
              href="/routines"
              className="rounded-t-md px-4 py-2 text-sm text-zinc-500 transition hover:text-zinc-300"
            >
              Giáo án
            </Link>
          </div>
          <p className="text-xs text-zinc-600">
            {view === "saved" ? "Đã lưu" : "Tất cả"} · {total} buổi tập
          </p>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-[28rem] animate-pulse rounded-xl bg-white/5 light:bg-black/5" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="mt-8 text-sm text-zinc-500">
          {view === "saved"
            ? "Bạn chưa lưu buổi tập nào. Duyệt catalog rồi bấm biểu tượng bookmark."
            : "Không có buổi tập khớp bộ lọc."}
        </p>
      ) : (
        <>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((w) => (
              <WorkoutCard
                key={w.id}
                workout={w}
                exerciseById={exerciseById}
                muscleCatalog={muscles}
                equipmentById={equipmentById}
              />
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  const next = page - 1;
                  setPage(next);
                  syncUrl({ page: next });
                }}
                className="rounded-lg border border-white/10 light:border-black/10 px-3 py-1.5 text-sm text-zinc-400 light:text-zinc-600 disabled:opacity-40"
              >
                Trước
              </button>
              <span className="text-sm text-zinc-500">
                Trang {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  const next = page + 1;
                  setPage(next);
                  syncUrl({ page: next });
                }}
                className="rounded-lg border border-white/10 light:border-black/10 px-3 py-1.5 text-sm text-zinc-400 light:text-zinc-600 disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          ) : null}
        </>
      )}
    </MemberPageShell>
  );
}

export default function WorkoutsPage() {
  return (
    <Suspense fallback={<p className="px-4 py-16 text-center text-zinc-500">Đang tải…</p>}>
      <WorkoutsContent />
    </Suspense>
  );
}
