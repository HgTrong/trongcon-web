export type BodyRegionId =
  | "chest"
  | "back"
  | "shoulders"
  | "arms"
  | "legs"
  | "core";

export type BodyView = "front" | "back";

export type BodyZone = {
  region: BodyRegionId;
  path: string;
  labelX: number;
  labelY: number;
};

export const bodyRegionMeta: Record<
  BodyRegionId,
  { label: string; description: string; views: BodyView[] }
> = {
  chest: {
    label: "Ngực",
    description: "Cơ ngực lớn và cơ đẩy phần ngực trên.",
    views: ["front"],
  },
  shoulders: {
    label: "Vai",
    description: "Cơ vai — đầu trước, đầu giữa và đầu sau.",
    views: ["front", "back"],
  },
  arms: {
    label: "Tay",
    description: "Cơ tay trước, tay sau và cẳng tay.",
    views: ["front", "back"],
  },
  core: {
    label: "Bụng",
    description: "Cơ bụng, cơ liên sườn và nhóm cơ ổn định thân.",
    views: ["front", "back"],
  },
  legs: {
    label: "Chân",
    description: "Cơ đùi trước, đùi sau, mông và bắp chân.",
    views: ["front", "back"],
  },
  back: {
    label: "Lưng",
    description: "Cơ xô, cơ thang, cơ trám và nhóm cơ dựng sống.",
    views: ["back"],
  },
};

/** SVG hit zones — front & back silhouettes (viewBox 0 0 140 240). */
export const bodyZones: Record<BodyView, BodyZone[]> = {
  front: [
    {
      region: "shoulders",
      path: "M28 52 Q20 44 28 38 L52 34 Q70 32 88 34 L112 38 Q120 44 112 52 L98 58 L42 58 Z",
      labelX: 70,
      labelY: 46,
    },
    {
      region: "chest",
      path: "M42 58 L98 58 L94 92 Q70 98 46 92 Z",
      labelX: 70,
      labelY: 78,
    },
    {
      region: "arms",
      path: "M18 56 L38 54 L36 118 Q34 128 22 126 L14 110 Q12 82 18 56 Z M102 54 L122 56 Q128 82 126 110 L118 126 Q106 128 104 118 L102 54 Z",
      labelX: 24,
      labelY: 90,
    },
    {
      region: "core",
      path: "M46 92 L94 92 L90 128 Q70 134 50 128 Z",
      labelX: 70,
      labelY: 112,
    },
    {
      region: "legs",
      path: "M48 128 L66 128 L68 210 Q66 222 58 224 L52 224 Q44 222 42 210 L48 128 Z M74 128 L92 128 L98 210 Q96 222 88 224 L82 224 Q74 222 72 210 L74 128 Z",
      labelX: 70,
      labelY: 175,
    },
  ],
  back: [
    {
      region: "shoulders",
      path: "M28 52 Q20 44 28 38 L52 34 Q70 32 88 34 L112 38 Q120 44 112 52 L98 58 L42 58 Z",
      labelX: 70,
      labelY: 46,
    },
    {
      region: "back",
      path: "M42 58 L98 58 L102 108 Q70 114 38 108 Z",
      labelX: 70,
      labelY: 86,
    },
    {
      region: "arms",
      path: "M18 56 L38 54 L36 118 Q34 128 22 126 L14 110 Q12 82 18 56 Z M102 54 L122 56 Q128 82 126 110 L118 126 Q106 128 104 118 L102 54 Z",
      labelX: 24,
      labelY: 90,
    },
    {
      region: "core",
      path: "M46 108 L94 108 L90 132 Q70 138 50 132 Z",
      labelX: 70,
      labelY: 122,
    },
    {
      region: "legs",
      path: "M48 132 L66 132 L68 214 Q66 226 58 228 L52 228 Q44 226 42 214 L48 132 Z M74 132 L92 132 L98 214 Q96 226 88 228 L82 228 Q74 226 72 214 L74 132 Z",
      labelX: 70,
      labelY: 178,
    },
  ],
};

export const bodyRegionIds = Object.keys(bodyRegionMeta) as BodyRegionId[];

export function isBodyRegion(v: string | null | undefined): v is BodyRegionId {
  return v != null && v in bodyRegionMeta;
}

export function regionsForView(view: BodyView): BodyRegionId[] {
  return bodyRegionIds.filter((id) => bodyRegionMeta[id].views.includes(view));
}
