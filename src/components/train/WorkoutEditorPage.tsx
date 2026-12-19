"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import { useAuth } from "@/context/AuthProvider";
import { ApiError } from "@/lib/api";
import { fetchExercises } from "@/lib/catalog-api";
import type { ExerciseListItem } from "@/lib/catalog-types";
import { createMyWorkout, getMyWorkout, updateMyWorkout } from "@/lib/train-api";
import { uploadUserFile } from "@/lib/upload-api";
import { isPTUser } from "@/lib/user-utils";

type DraftItem = {
  exercise_id: number;
  exercise_name: string;
  sets: number;
  reps: string;
};

type Props = {
  workoutId?: number;
};

export default function WorkoutEditorPage({ workoutId }: Props) {
  const router = useRouter();
  const { user } = useAuth();
  const isPT = isPTUser(user);
  const backHref = isPT ? "/pt/content" : "/train/workouts";
  const backLabel = isPT ? "← Nội dung của tôi" : "← Buổi tập của tôi";
  const fileRef = useRef<HTMLInputElement>(null);
  const isEdit = Boolean(workoutId);
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState("novice");
  const [goal, setGoal] = useState("gain_muscle");
  const [imageUrl, setImageUrl] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [views, setViews] = useState(0);
  const [items, setItems] = useState<DraftItem[]>([]);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<ExerciseListItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!workoutId) return;
    getMyWorkout(workoutId)
      .then((w) => {
        setTitle(w.title);
        setDifficulty(w.difficulty);
        setGoal(w.goal);
        setImageUrl(w.image_url || "");
        setIsPublic(Boolean(w.is_public) || w.owner_user_id == null);
        setViews(w.views ?? 0);
        setItems(
          w.items.map((it) => ({
            exercise_id: it.exercise_id,
            exercise_name: it.exercise_name,
            sets: it.sets,
            reps: it.reps,
          })),
        );
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Tải dữ liệu thất bại"));
  }, [workoutId]);

  useEffect(() => {
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    const t = setTimeout(() => {
      fetchExercises({ q: q.trim(), limit: 10 })
        .then((r) => setResults(r.data))
        .catch(() => setResults([]));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  function addExercise(ex: ExerciseListItem) {
    if (items.some((i) => i.exercise_id === ex.id)) return;
    setItems((prev) => [...prev, { exercise_id: ex.id, exercise_name: ex.name, sets: 3, reps: "10" }]);
    setQ("");
    setResults([]);
  }

  async function onPickImage(file: File | null) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadUserFile(file, "workouts");
      setImageUrl(url);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Tải ảnh lên thất bại");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function save() {
    if (!title.trim()) {
      setError("Vui lòng nhập tiêu đề");
      return;
    }
    setSaving(true);
    setError(null);
    const willBePublic = isPT && isPublic;
    const body = {
      title: title.trim(),
      difficulty,
      goal,
      image_url: imageUrl.trim(),
      is_public: willBePublic,
      items: items.map((i) => ({
        exercise_id: i.exercise_id,
        sets: i.sets,
        reps: i.reps,
      })),
    };
    try {
      const w = isEdit && workoutId ? await updateMyWorkout(workoutId, body) : await createMyWorkout(body);
      router.push(willBePublic ? `/workouts/${w.id}` : backHref);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Lưu thất bại");
    } finally {
      setSaving(false);
    }
  }

  return (
    <MemberPageShell
      title={isEdit ? "SỬA BUỔI TẬP" : "TẠO BUỔI TẬP MỚI"}
      subtitle="Chọn bài tập và đặt số hiệp/số lần lặp mục tiêu."
    >
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="flex flex-wrap gap-3 text-xs uppercase tracking-wide text-zinc-500">
          <Link href={backHref} className="hover:text-[#da1f27]">
            {backLabel}
          </Link>
          {isEdit && workoutId && isPublic ? (
            <Link href={`/workouts/${workoutId}`} className="hover:text-[#da1f27]">
              Xem công khai
            </Link>
          ) : null}
        </div>

        {error ? <p className="text-sm text-[#ff8a90]">{error}</p> : null}

        <label className="block text-sm text-zinc-400 light:text-zinc-600">
          Tiêu đề
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-md border border-white/12 light:border-black/10 bg-black/40 px-3 py-2 text-white light:text-zinc-900 outline-none focus:border-[#da1f27]/50"
          />
        </label>

        <div>
          <p className="text-sm text-zinc-400 light:text-zinc-600">Ảnh bìa</p>
          <div className="mt-2 overflow-hidden rounded-xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white">
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl} alt="" className="h-44 w-full object-cover" />
            ) : (
              <div className="flex h-36 items-center justify-center text-xs uppercase tracking-wide text-zinc-600 light:text-zinc-500">
                Chưa có ảnh bìa
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2 border-t border-white/8 light:border-black/10 px-3 py-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void onPickImage(e.target.files?.[0] ?? null)}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="rounded-md bg-[#da1f27] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
              >
                {uploading ? "Đang tải lên…" : imageUrl ? "Đổi ảnh" : "Tải ảnh lên"}
              </button>
              {imageUrl ? (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => setImageUrl("")}
                  className="rounded-md border border-white/12 light:border-black/10 px-3 py-1.5 text-xs text-zinc-400 light:text-zinc-600 hover:text-white light:hover:text-zinc-900 disabled:opacity-50"
                >
                  Xóa
                </button>
              ) : null}
            </div>
            <div className="border-t border-white/8 light:border-black/10 px-3 py-2">
              <input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Hoặc dán URL ảnh"
                className="w-full rounded-md border border-white/10 light:border-black/10 bg-black/30 px-2 py-1.5 text-xs text-zinc-300 light:text-zinc-600 outline-none focus:border-[#da1f27]/40"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm text-zinc-400 light:text-zinc-600">
            Độ khó
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="mt-1 w-full rounded-md border border-white/12 light:border-black/10 bg-black/40 px-3 py-2 text-white light:text-zinc-900"
            >
              <option value="novice">Cơ bản</option>
              <option value="intermediate">Trung cấp</option>
              <option value="advanced">Nâng cao</option>
            </select>
          </label>
          <label className="block text-sm text-zinc-400 light:text-zinc-600">
            Mục tiêu
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="mt-1 w-full rounded-md border border-white/12 light:border-black/10 bg-black/40 px-3 py-2 text-white light:text-zinc-900"
            >
              <option value="gain_muscle">Tăng cơ</option>
              <option value="gain_strength">Tăng sức mạnh</option>
              <option value="lose_weight">Giảm cân</option>
            </select>
          </label>
        </div>

        {isPT ? (
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/8 light:border-black/10 bg-[#111] light:bg-white px-4 py-3">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="mt-1"
            />
            <span>
              <span className="block text-sm font-medium text-white light:text-zinc-900">Đăng lên catalog công khai</span>
              <span className="mt-0.5 block text-xs text-zinc-500">
                Hội viên sẽ tìm thấy bài tập này trong Catalog và trên hồ sơ HLV của bạn.{" "}
                {isEdit ? `Đã có ${views} lượt xem.` : null}
              </span>
            </span>
          </label>
        ) : (
          <p className="rounded-xl border border-white/8 light:border-black/10 bg-[#111] light:bg-white px-4 py-3 text-xs text-zinc-500">
            Buổi tập này chỉ hiển thị riêng cho bạn, dùng để tự ghi lại lịch sử tập luyện.
          </p>
        )}

        <div>
          <p className="text-sm text-zinc-400 light:text-zinc-600">Thêm bài tập</p>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm trong danh mục…"
            className="mt-1 w-full rounded-md border border-white/12 light:border-black/10 bg-black/40 px-3 py-2 text-sm text-white light:text-zinc-900 outline-none focus:border-[#da1f27]/50"
          />
          {results.length > 0 ? (
            <ul className="mt-1 max-h-48 overflow-auto rounded-md border border-white/10 light:border-black/10 bg-[#0a0a0a] light:bg-[#f6f5f3]">
              {results.map((ex) => (
                <li key={ex.id}>
                  <button
                    type="button"
                    onClick={() => addExercise(ex)}
                    className="w-full px-3 py-2 text-left text-sm text-zinc-300 light:text-zinc-600 hover:bg-white/5 light:hover:bg-black/5"
                  >
                    {ex.name}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <ul className="space-y-2">
          {items.map((it, idx) => (
            <li
              key={it.exercise_id}
              className="flex flex-wrap items-center gap-2 rounded-lg border border-white/8 light:border-black/10 bg-[#111] light:bg-white px-3 py-2"
            >
              <span className="min-w-0 flex-1 text-sm text-white light:text-zinc-900">{it.exercise_name}</span>
              <input
                type="number"
                min={1}
                value={it.sets}
                onChange={(e) => {
                  const v = Number(e.target.value) || 1;
                  setItems((prev) => prev.map((p, i) => (i === idx ? { ...p, sets: v } : p)));
                }}
                className="w-16 rounded border border-white/10 light:border-black/10 bg-black/30 px-2 py-1 text-sm text-white light:text-zinc-900"
                title="Số hiệp"
              />
              <input
                value={it.reps}
                onChange={(e) => {
                  const v = e.target.value;
                  setItems((prev) => prev.map((p, i) => (i === idx ? { ...p, reps: v } : p)));
                }}
                className="w-20 rounded border border-white/10 light:border-black/10 bg-black/30 px-2 py-1 text-sm text-white light:text-zinc-900"
                title="Số lần lặp"
              />
              <button
                type="button"
                onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                className="text-xs text-zinc-500 hover:text-[#ff8a90]"
              >
                Xóa
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          disabled={saving || uploading}
          onClick={() => void save()}
          className="rounded-md bg-[#da1f27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
        >
          {saving ? "Đang lưu…" : isPublic ? "Lưu & đăng công khai" : "Lưu bản nháp"}
        </button>
      </div>
    </MemberPageShell>
  );
}
