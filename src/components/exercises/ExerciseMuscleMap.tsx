import MuscleWikiBodyMap, { roleFill } from "@/components/body-map/MuscleWikiBodyMap";
import { muscleRoleLabels, type MuscleHighlights } from "@/lib/exercise-utils";

const roles = ["primary", "secondary", "tertiary"] as const;

/** Read-only front/back muscle map, same model as the body map page. */
export default function ExerciseMuscleMap({ highlights }: { highlights: MuscleHighlights }) {
  return (
    <div className="space-y-3">
      <div className="rounded-lg bg-[#E7ECEF] px-3 py-4">
        <MuscleWikiBodyMap fluid highlights={highlights} />
      </div>
      <div className="flex flex-wrap justify-center gap-3 text-[10px] text-zinc-500">
        {roles.map((role) => (
          <span key={role} className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: roleFill[role] }} />
            {muscleRoleLabels[role]}
          </span>
        ))}
      </div>
    </div>
  );
}
