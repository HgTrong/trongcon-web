import type { GymBranch } from "@/lib/gym-api";

/** Fallback when admin chưa nhập lat/lng — đủ để demo map. */
const CITY_CENTERS: Record<string, [number, number]> = {
  "ho chi minh": [10.7769, 106.7009],
  "hồ chí minh": [10.7769, 106.7009],
  hcm: [10.7769, 106.7009],
  "ha noi": [21.0285, 105.8542],
  "hà nội": [21.0285, 105.8542],
  "ha dong": [20.9714, 105.7788],
  "hà đông": [20.9714, 105.7788],
  "thanh xuan": [20.9959, 105.8097],
  "thanh xuân": [20.9959, 105.8097],
  "da nang": [16.0544, 108.2022],
  "đà nẵng": [16.0544, 108.2022],
  "can tho": [10.0452, 105.7469],
  "cần thơ": [10.0452, 105.7469],
};

const SLUG_COORDS: Record<string, [number, number]> = {
  "trongcon-central": [10.7826, 106.6912],
  "trongcon-west": [20.9714, 105.7788],
  "trongcon-east": [20.9982, 105.8415],
};

export function branchHasExactCoords(b: GymBranch) {
  return Number.isFinite(Number(b.latitude)) && Number.isFinite(Number(b.longitude));
}

export function resolveBranchCoords(b: GymBranch): { lat: number; lng: number; approximate: boolean } {
  if (branchHasExactCoords(b)) {
    return { lat: Number(b.latitude), lng: Number(b.longitude), approximate: false };
  }
  const slug = (b.slug || "").toLowerCase();
  if (SLUG_COORDS[slug]) {
    const [lat, lng] = SLUG_COORDS[slug];
    return { lat, lng, approximate: true };
  }
  const city = (b.city || "").trim().toLowerCase();
  if (CITY_CENTERS[city]) {
    const [lat, lng] = CITY_CENTERS[city];
    // Slight offset by id so markers don't stack
    const jitter = ((b.id % 7) - 3) * 0.004;
    return { lat: lat + jitter, lng: lng + jitter * 0.8, approximate: true };
  }
  // Default HCMC
  const jitter = ((b.id % 7) - 3) * 0.004;
  return { lat: 10.7769 + jitter, lng: 106.7009 + jitter * 0.8, approximate: true };
}
