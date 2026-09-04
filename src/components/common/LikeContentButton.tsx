"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import { touchPTFunnel } from "@/lib/gym-commerce-api";

type Props = {
  trainerProfileId: number;
  contentType: "workout" | "article" | "routine" | "meal_plan";
  contentId: number;
  title?: string;
  className?: string;
};

export default function LikeContentButton({
  trainerProfileId,
  contentType,
  contentId,
  title,
  className = "",
}: Props) {
  const { user, token } = useAuth();
  const [liked, setLiked] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!trainerProfileId) return null;

  async function onLike() {
    if (!user || !token || liked || busy) return;
    setBusy(true);
    try {
      await touchPTFunnel({
        trainer_profile_id: trainerProfileId,
        event: "like",
        content_type: contentType,
        content_id: contentId,
        title,
      });
      setLiked(true);
    } catch {
      // keep quiet — funnel is best-effort
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <span className={`text-xs text-zinc-500 ${className}`}>Đăng nhập để thích</span>
    );
  }

  return (
    <button
      type="button"
      disabled={busy || liked}
      onClick={() => void onLike()}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition disabled:opacity-60 ${
        liked
          ? "border-[#da1f27]/40 bg-[#da1f27]/15 text-[#ff8a90]"
          : "border-white/14 light:border-black/10 text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/40 hover:text-white"
      } ${className}`}
      aria-pressed={liked}
    >
      <span aria-hidden>{liked ? "♥" : "♡"}</span>
      {liked ? "Đã thích" : "Thích"}
    </button>
  );
}
