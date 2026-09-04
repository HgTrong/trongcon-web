"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import { useSavedWorkoutsOptional } from "@/context/SavedWorkoutsProvider";

type Props = {
  workoutId: number;
  className?: string;
  variant?: "icon" | "button";
};

export default function SaveWorkoutButton({ workoutId, className = "", variant = "icon" }: Props) {
  const router = useRouter();
  const { token } = useAuth();
  const savedCtx = useSavedWorkoutsOptional();
  const [pending, setPending] = useState(false);

  const saved = savedCtx?.isSaved(workoutId) ?? false;

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!token) {
      router.push(`/login?next=${encodeURIComponent(`/workouts/${workoutId}`)}`);
      return;
    }
    if (!savedCtx || pending) return;
    setPending(true);
    try {
      await savedCtx.toggle(workoutId);
    } finally {
      setPending(false);
    }
  }

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition disabled:opacity-60 ${
          saved
            ? "border-[#da1f27]/50 bg-[#da1f27]/15 text-[#ff8a90]"
            : "border-white/10 light:border-black/10 bg-white/5 light:bg-black/5 text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/40 hover:text-white"
        } ${className}`}
      >
        <BookmarkIcon filled={saved} />
        {saved ? "Đã lưu" : "Lưu buổi tập"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      title={saved ? "Bỏ khỏi đã lưu" : "Lưu buổi tập"}
      aria-label={saved ? "Bỏ khỏi đã lưu" : "Lưu buổi tập"}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/65 disabled:opacity-60 ${className}`}
    >
      <BookmarkIcon filled={saved} />
    </button>
  );
}

function BookmarkIcon({ filled }: { filled: boolean }) {
  if (filled) {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-[#da1f27] text-[#da1f27]" aria-hidden>
        <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-3.5L6 20V4z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
      <path
        d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-3.5L6 20V4z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SaveWorkoutLoginHint() {
  const { token } = useAuth();
  if (token) return null;
  return (
    <p className="text-xs text-zinc-500">
      <Link href="/login" className="text-[#da1f27] hover:underline">
        Đăng nhập
      </Link>{" "}
      để lưu buổi tập vào thư viện của bạn.
    </p>
  );
}
