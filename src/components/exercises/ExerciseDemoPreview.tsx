"use client";

import { useEffect, useRef, useState } from "react";
import { isImageUrl, isVideoUrl } from "@/lib/media-utils";

type ExerciseDemoPreviewProps = {
  src: string;
  alt: string;
  poster?: string;
  /** Stagger second demo in the same row to avoid S3 connection contention. */
  loadDelayMs?: number;
};

const LOAD_TIMEOUT_MS = 12_000;

export default function ExerciseDemoPreview({
  src,
  alt,
  poster,
  loadDelayMs = 0,
}: ExerciseDemoPreviewProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const posterUrl = poster && isImageUrl(poster) ? poster : undefined;
  const isVideo = isVideoUrl(src);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "160px", threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) {
      setShouldLoad(false);
      return;
    }
    if (loadDelayMs <= 0) {
      setShouldLoad(true);
      return;
    }
    const t = setTimeout(() => setShouldLoad(true), loadDelayMs);
    return () => clearTimeout(t);
  }, [inView, loadDelayMs]);

  useEffect(() => {
    setVideoReady(false);
    setFailed(false);
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isVideo || !shouldLoad) return;

    if (inView && videoReady) {
      void video.play().catch(() => {});
      return;
    }
    video.pause();
  }, [inView, videoReady, isVideo, shouldLoad]);

  useEffect(() => {
    if (!shouldLoad || videoReady || failed) return;
    const t = setTimeout(() => setFailed(true), LOAD_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [shouldLoad, videoReady, failed]);

  if (!isVideo && isImageUrl(src)) {
    return (
      <div ref={rootRef} className="relative h-full w-full bg-[#0a0a0a] light:bg-[#f6f5f3]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="h-full w-full object-cover" loading="lazy" />
      </div>
    );
  }

  if (!isVideo) return null;

  const showPoster = posterUrl && (!videoReady || failed);

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden bg-[#0a0a0a] light:bg-[#f6f5f3]">
      {showPoster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={posterUrl}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : !posterUrl && !videoReady && !failed ? (
        <div className="absolute inset-0 bg-gradient-to-br from-[#141414] to-[#0a0a0a]" />
      ) : null}

      {shouldLoad ? (
        <video
          ref={videoRef}
          src={src}
          muted
          loop
          playsInline
          preload="auto"
          aria-label={alt}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            videoReady && !failed ? "opacity-100" : "opacity-0"
          }`}
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onError={() => setFailed(true)}
        />
      ) : null}

      {failed ? (
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 text-center"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#111] light:bg-white text-sm text-white">
            ▶
          </span>
          <span className="px-3 text-[10px] font-medium text-zinc-300 light:text-zinc-600">Tap to open video</span>
        </a>
      ) : null}
    </div>
  );
}
