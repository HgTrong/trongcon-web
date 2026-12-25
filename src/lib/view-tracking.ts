import { siteConfig } from "@/lib/site";

const VISITOR_KEY = "trongcon_visitor_id";

/** Random per-browser id so repeat visits by the same guest can be grouped. */
export function getVisitorId(): string {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return "";
  }
}

/** Reports visible time when the page is hidden or left. Returns a cleanup for SPA navigation. */
export function trackRoutineLeave(routineId: number, viewToken: string): () => void {
  let visibleMs = 0;
  let visibleSince: number | null = document.visibilityState === "visible" ? performance.now() : null;

  const pause = () => {
    if (visibleSince === null) return;
    visibleMs += performance.now() - visibleSince;
    visibleSince = null;
    // text/plain beacon: survives tab close and needs no CORS preflight
    navigator.sendBeacon?.(
      `${siteConfig.apiUrl}/routines/${routineId}/leave`,
      JSON.stringify({ view_token: viewToken, duration_seconds: Math.round(visibleMs / 1000) }),
    );
  };
  const onVisibility = () => {
    if (document.visibilityState === "hidden") pause();
    else visibleSince ??= performance.now();
  };
  const onPageShow = () => {
    if (document.visibilityState === "visible") visibleSince ??= performance.now();
  };

  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", pause);
  window.addEventListener("pageshow", onPageShow);
  return () => {
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", pause);
    window.removeEventListener("pageshow", onPageShow);
    pause();
  };
}
