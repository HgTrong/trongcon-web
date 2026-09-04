"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import SessionFinishRecap from "@/components/train/SessionFinishRecap";
import { ApiError } from "@/lib/api";
import { fetchExercises } from "@/lib/catalog-api";
import type { ExerciseListItem } from "@/lib/catalog-types";
import {
  addSessionItem,
  completeSession,
  getSession,
  updateSet,
} from "@/lib/train-api";
import type { SessionItem, SetLog, WorkoutSession } from "@/lib/train-types";

type Props = {
  sessionId: number;
};

type FlushFn = () => Promise<void>;

export default function SessionPlayerPage({ sessionId }: Props) {
  const [session, setSession] = useState<WorkoutSession | null>(null);
  const sessionRef = useRef<WorkoutSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [exQuery, setExQuery] = useState("");
  const [exResults, setExResults] = useState<ExerciseListItem[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showRecap, setShowRecap] = useState(false);
  const flushers = useRef(new Set<FlushFn>());

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  const registerFlush = useCallback((fn: FlushFn) => {
    flushers.current.add(fn);
    return () => {
      flushers.current.delete(fn);
    };
  }, []);

  const load = useCallback(async () => {
    try {
      const s = await getSession(sessionId);
      setSession(s);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không tải được buổi tập");
    }
  }, [sessionId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!showAdd || exQuery.trim().length < 2) {
      setExResults([]);
      return;
    }
    const t = setTimeout(() => {
      fetchExercises({ q: exQuery.trim(), limit: 8 })
        .then((r) => setExResults(r.data))
        .catch(() => setExResults([]));
    }, 250);
    return () => clearTimeout(t);
  }, [exQuery, showAdd]);

  const patchSet = useCallback(async (setId: number, patch: Partial<SetLog>) => {
    const cur = sessionRef.current;
    if (!cur || cur.status !== "in_progress") return;

    const body: {
      weight_kg?: number | null;
      reps?: number | null;
      completed?: boolean;
    } = {};
    if ("weight_kg" in patch) body.weight_kg = patch.weight_kg ?? null;
    if ("reps" in patch) body.reps = patch.reps ?? null;
    if ("completed" in patch) body.completed = patch.completed;

    const updated = await updateSet(setId, body);
    setSession((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        items: prev.items.map((item) => ({
          ...item,
          sets: item.sets.map((s) => (s.id === setId ? { ...s, ...updated } : s)),
        })),
      };
    });
  }, []);

  async function onComplete() {
    setSaving(true);
    setError(null);
    try {
      // Persist every open kg/reps field before finishing
      await Promise.all([...flushers.current].map((fn) => fn()));
      const s = await completeSession(sessionId);
      setSession(s);
      setShowRecap(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không thể hoàn thành buổi tập");
    } finally {
      setSaving(false);
    }
  }

  async function onAddExercise(ex: ExerciseListItem) {
    setSaving(true);
    try {
      const item = await addSessionItem(sessionId, {
        exercise_id: ex.id,
        sets: 3,
        reps: "10",
      });
      setSession((prev) => (prev ? { ...prev, items: [...prev.items, item] } : prev));
      setShowAdd(false);
      setExQuery("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không thể thêm bài tập");
    } finally {
      setSaving(false);
    }
  }

  if (error && !session) {
    return (
      <MemberPageShell title="BUỔI TẬP" subtitle="Lỗi">
        <p className="text-sm text-[#ff8a90]">{error}</p>
        <Link href="/train/history" className="mt-4 inline-block text-sm text-[#da1f27]">
          ← Lịch sử tập
        </Link>
      </MemberPageShell>
    );
  }

  if (!session) {
    return (
      <MemberPageShell title="BUỔI TẬP" subtitle="Đang tải…">
        <p className="text-sm text-zinc-500">Đang tải buổi tập…</p>
      </MemberPageShell>
    );
  }

  const inProgress = session.status === "in_progress";

  return (
    <MemberPageShell
      wide
      title={session.title}
      subtitle={`${sessionSourceLabel(session.source)} · ${sessionStatusLabel(session.status)}`}
    >
      {showRecap ? (
        <SessionFinishRecap session={session} onClose={() => setShowRecap(false)} />
      ) : null}
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/train/this-week" className="text-xs uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]">
            ← Tuần này
          </Link>
          {inProgress ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => void onComplete()}
              className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
            >
              Hoàn thành buổi tập
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-white/10 light:border-black/10 px-3 py-1.5 text-xs uppercase text-zinc-400 light:text-zinc-600">
                {sessionStatusLabel(session.status)}
              </span>
              {session.status === "completed" ? (
                <button
                  type="button"
                  onClick={() => setShowRecap(true)}
                  className="rounded-md border border-[#da1f27]/35 bg-[#da1f27]/10 px-3 py-1.5 text-xs font-semibold text-[#ff8a90] hover:bg-[#da1f27]/20"
                >
                  Xem so sánh
                </button>
              ) : null}
            </div>
          )}
        </div>

        {error ? (
          <p className="rounded-lg border border-[#da1f27]/25 bg-[#da1f27]/8 px-3 py-2 text-sm text-[#ff8a90]">
            {error}
          </p>
        ) : null}

        {session.items.map((item) => (
          <ExerciseBlock
            key={item.id}
            item={item}
            disabled={!inProgress}
            onPatch={patchSet}
            registerFlush={registerFlush}
          />
        ))}

        {inProgress ? (
          <div className="rounded-xl border border-dashed border-white/15 light:border-black/10 p-4">
            {!showAdd ? (
              <button
                type="button"
                onClick={() => setShowAdd(true)}
                className="text-sm font-medium text-[#ff8a90] hover:text-white light:hover:text-zinc-900"
              >
                + Thêm bài tập
              </button>
            ) : (
              <div className="space-y-2">
                <input
                  value={exQuery}
                  onChange={(e) => setExQuery(e.target.value)}
                  placeholder="Tìm bài tập…"
                  className="w-full rounded-md border border-white/12 light:border-black/10 bg-black/40 px-3 py-2 text-sm text-white light:text-zinc-900 outline-none focus:border-[#da1f27]/50"
                />
                <ul className="space-y-1">
                  {exResults.map((ex) => (
                    <li key={ex.id}>
                      <button
                        type="button"
                        onClick={() => void onAddExercise(ex)}
                        className="w-full rounded-md px-3 py-2 text-left text-sm text-zinc-300 light:text-zinc-600 hover:bg-white/5 light:hover:bg-black/5"
                      >
                        {ex.name}
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => setShowAdd(false)} className="text-xs text-zinc-500">
                  Hủy
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </MemberPageShell>
  );
}

function ExerciseBlock({
  item,
  disabled,
  onPatch,
  registerFlush,
}: {
  item: SessionItem;
  disabled: boolean;
  onPatch: (setId: number, patch: Partial<SetLog>) => Promise<void>;
  registerFlush: (fn: FlushFn) => () => void;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white">
      <div className="border-b border-white/8 light:border-black/10 px-4 py-3 sm:px-5">
        <h2 className="font-display text-xl text-white light:text-zinc-900">{item.exercise_name}</h2>
        <p className="text-xs text-zinc-500">
          Mục tiêu {item.target_sets} × {item.target_reps || "—"}
        </p>
        {item.previous && item.previous.length > 0 ? (
          <p className="mt-1 text-xs text-zinc-600 light:text-zinc-500">
            Lần trước:{" "}
            {item.previous
              .map((s) => `${s.weight_kg ?? "—"}kg × ${s.reps ?? "—"}`)
              .join(" · ")}
          </p>
        ) : null}
      </div>
      <div className="divide-y divide-white/6 light:divide-black/10">
        <div className="grid grid-cols-[2.5rem_1fr_1fr_3rem] gap-2 px-4 py-2 text-[10px] uppercase tracking-wide text-zinc-600 light:text-zinc-500 sm:px-5">
          <span>#</span>
          <span>kg</span>
          <span>số lần</span>
          <span>✓</span>
        </div>
        {item.sets.map((set) => (
          <SetRow
            key={set.id}
            set={set}
            disabled={disabled}
            onPatch={onPatch}
            registerFlush={registerFlush}
          />
        ))}
      </div>
    </section>
  );
}

function SetRow({
  set,
  disabled,
  onPatch,
  registerFlush,
}: {
  set: SetLog;
  disabled: boolean;
  onPatch: (setId: number, patch: Partial<SetLog>) => Promise<void>;
  registerFlush: (fn: FlushFn) => () => void;
}) {
  const [weight, setWeight] = useState(set.weight_kg != null ? String(set.weight_kg) : "");
  const [reps, setReps] = useState(set.reps != null ? String(set.reps) : "");
  const weightRef = useRef(weight);
  const repsRef = useRef(reps);
  weightRef.current = weight;
  repsRef.current = reps;

  useEffect(() => {
    setWeight(set.weight_kg != null ? String(set.weight_kg) : "");
    setReps(set.reps != null ? String(set.reps) : "");
  }, [set.weight_kg, set.reps]);

  const parseDraft = useCallback(() => {
    const wRaw = weightRef.current.trim();
    const rRaw = repsRef.current.trim();
    const w = wRaw === "" ? null : Number(wRaw);
    const r = rRaw === "" ? null : Number(rRaw);
    return {
      weight_kg: w != null && Number.isFinite(w) ? w : null,
      reps: r != null && Number.isFinite(r) ? Math.round(r) : null,
    };
  }, []);

  const commit = useCallback(
    async (extra?: { completed?: boolean }) => {
      const draft = parseDraft();
      await onPatch(set.id, { ...draft, ...extra });
    },
    [onPatch, parseDraft, set.id],
  );

  useEffect(() => {
    if (disabled) return;
    return registerFlush(async () => {
      const draft = parseDraft();
      // Always push open inputs so Finish / compare never see null kg×reps.
      if (draft.weight_kg == null && draft.reps == null) return;
      const changed =
        draft.weight_kg !== set.weight_kg ||
        draft.reps !== set.reps ||
        (draft.weight_kg != null && draft.reps != null && !set.completed);
      if (!changed) return;
      await onPatch(set.id, {
        ...draft,
        completed: draft.weight_kg != null && draft.reps != null ? true : set.completed,
      });
    });
  }, [disabled, registerFlush, parseDraft, onPatch, set.id, set.weight_kg, set.reps, set.completed]);

  return (
    <div className="grid grid-cols-[2.5rem_1fr_1fr_3rem] items-center gap-2 px-4 py-2 sm:px-5">
      <span className="text-sm text-zinc-500">{set.set_number}</span>
      <input
        type="number"
        inputMode="decimal"
        disabled={disabled}
        value={weight}
        onChange={(e) => setWeight(e.target.value)}
        onBlur={() => void commit()}
        placeholder="—"
        className="rounded-md border border-white/10 light:border-black/10 bg-black/30 px-2 py-1.5 text-sm text-white light:text-zinc-900 outline-none focus:border-[#da1f27]/40 disabled:opacity-50"
      />
      <input
        type="number"
        inputMode="numeric"
        disabled={disabled}
        value={reps}
        onChange={(e) => setReps(e.target.value)}
        onBlur={() => void commit()}
        placeholder="—"
        className="rounded-md border border-white/10 light:border-black/10 bg-black/30 px-2 py-1.5 text-sm text-white light:text-zinc-900 outline-none focus:border-[#da1f27]/40 disabled:opacity-50"
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => void commit({ completed: !set.completed })}
        className={`mx-auto flex h-8 w-8 items-center justify-center rounded-md text-sm ${
          set.completed
            ? "bg-[#da1f27] text-white"
            : "border border-white/15 light:border-black/10 text-zinc-500 hover:border-[#da1f27]/40"
        } disabled:opacity-40`}
        aria-label={set.completed ? "Đánh dấu chưa hoàn thành" : "Đánh dấu hoàn thành"}
      >
        ✓
      </button>
    </div>
  );
}

function sessionStatusLabel(status: string) {
  switch (status) {
    case "completed":
      return "Đã hoàn thành";
    case "in_progress":
      return "Đang diễn ra";
    default:
      return status;
  }
}

function sessionSourceLabel(source: string) {
  switch (source) {
    case "routine":
      return "Từ lịch trình";
    case "workout":
      return "Từ bài tập";
    case "manual":
      return "Tự tạo";
    default:
      return source;
  }
}
