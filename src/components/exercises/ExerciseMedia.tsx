"use client";

import { useState } from "react";
import {
  isDemoMediaUrl,
  isImageUrl,
  isVideoUrl,
  isYouTubeUrl,
} from "@/lib/media-utils";

type ExerciseMediaProps = {
  src: string;
  alt: string;
  className?: string;
  /** Looping muted preview (detail quick-start). */
  preview?: boolean;
  poster?: string;
};

export default function ExerciseMedia({
  src,
  alt,
  className = "",
  preview = false,
  poster,
}: ExerciseMediaProps) {
  const [ready, setReady] = useState(false);

  if (!src) return null;

  if (isYouTubeUrl(src)) {
    return (
      <div
        className={`flex items-center justify-center bg-[#111] light:bg-white text-xs text-zinc-600 light:text-zinc-500 ${className}`}
      >
        Video YouTube ở trang chi tiết
      </div>
    );
  }

  if (isVideoUrl(src)) {
    const posterUrl = poster && isImageUrl(poster) ? poster : undefined;

    return (
      <div className={`relative overflow-hidden bg-[#0a0a0a] light:bg-[#f6f5f3] ${className}`}>
        {posterUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={posterUrl}
            alt=""
            aria-hidden
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
              ready ? "opacity-0" : "opacity-100"
            }`}
          />
        ) : null}
        <video
          src={src}
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            ready ? "opacity-100" : posterUrl ? "opacity-0" : "opacity-100"
          }`}
          playsInline
          muted
          loop={preview}
          autoPlay={preview}
          controls={!preview}
          preload={preview ? "metadata" : "auto"}
          aria-label={alt}
          onLoadedData={() => setReady(true)}
          onCanPlay={() => setReady(true)}
        />
      </div>
    );
  }

  if (isImageUrl(src) || src.startsWith("http")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className={`object-cover ${className}`} loading="lazy" />
    );
  }

  return null;
}

export function exercisePoster(exercise: {
  thumbnail?: string;
  demo_video_1?: string;
}): string {
  if (exercise.thumbnail && isImageUrl(exercise.thumbnail)) return exercise.thumbnail;
  if (exercise.demo_video_1 && isImageUrl(exercise.demo_video_1)) {
    return exercise.demo_video_1;
  }
  return "";
}

export function exercisePreviewSrc(exercise: {
  thumbnail?: string;
  demo_video_1?: string;
}): string {
  if (exercise.demo_video_1 && isDemoMediaUrl(exercise.demo_video_1)) {
    return exercise.demo_video_1;
  }
  if (exercise.thumbnail && isImageUrl(exercise.thumbnail)) return exercise.thumbnail;
  return "";
}

export function exerciseDemoSrc(url?: string): string | undefined {
  if (!url || !isDemoMediaUrl(url)) return undefined;
  return url;
}
