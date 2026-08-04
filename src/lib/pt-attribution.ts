const KEY = "tc_pt_attribution";

export type PTAttribution = {
  trainer_profile_id: number;
  content_type: string;
  content_id: number;
  title?: string;
};

export function savePTAttribution(attr: PTAttribution) {
  if (typeof window === "undefined") return;
  if (!attr.trainer_profile_id || !attr.content_type || !attr.content_id) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(attr));
  } catch {
    // ignore
  }
}

export function readPTAttribution(trainerProfileId?: number): PTAttribution | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PTAttribution;
    if (trainerProfileId && Number(parsed.trainer_profile_id) !== Number(trainerProfileId)) return null;
    return parsed;
  } catch {
    return null;
  }
}
