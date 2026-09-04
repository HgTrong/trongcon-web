import BodyMapSvg from "@/components/body-map/BodyMapSvg";
import type { RegionHighlight } from "@/lib/exercise-utils";
import type { BodyRegionId, BodyView } from "@/lib/body-map-config";

const roleToHighlight = {
  primary: "primary",
  secondary: "secondary",
  tertiary: "tertiary",
} as const;

/** Read-only dual-view muscle map for exercise detail sidebar. */
export default function ExerciseMuscleMap({ highlights }: { highlights: RegionHighlight[] }) {
  const highlightMap = Object.fromEntries(
    highlights
      .filter((h) => h.role)
      .map((h) => [h.region, roleToHighlight[h.role!]]),
  ) as Partial<Record<BodyRegionId, "primary" | "secondary" | "tertiary">>;

  const views: BodyView[] = ["front", "back"];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {views.map((view) => (
          <div key={view} className="rounded-lg border border-white/8 light:border-black/10 bg-[#0d0d0d] light:bg-white p-2">
            <p className="mb-1 text-center text-[10px] font-semibold uppercase tracking-wide text-zinc-600 light:text-zinc-500">
              {view}
            </p>
            <BodyMapSvg view={view} highlights={highlightMap} />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-3 text-[10px] text-zinc-500">
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-[#da1f27]" /> Primary
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-[#f59e0b]" /> Secondary
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-[#fbbf24]" /> Tertiary
        </span>
      </div>
    </div>
  );
}
