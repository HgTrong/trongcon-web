/** True when URL points to a video file (mp4, webm, mov). */
export function isVideoUrl(url: string): boolean {
  if (!url) return false;
  const path = url.split("?")[0].toLowerCase();
  return /\.(mp4|webm|mov|m4v)$/.test(path);
}

export function isImageUrl(url: string): boolean {
  if (!url) return false;
  const path = url.split("?")[0].toLowerCase();
  return /\.(gif|jpe?g|png|webp|avif)$/.test(path);
}

export function isYouTubeUrl(url: string): boolean {
  if (!url) return false;
  return /(?:youtube\.com|youtu\.be)/i.test(url);
}

/** Safe preview source for list cards — skips YouTube links. */
export function isDemoMediaUrl(url: string): boolean {
  if (!url || isYouTubeUrl(url)) return false;
  return isVideoUrl(url) || isImageUrl(url);
}
