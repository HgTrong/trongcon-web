"use client";

import { useMemo } from "react";
import type { Muscle } from "@/lib/catalog-types";
import { bodyRegionMeta, bodyRegionIds, type BodyRegionId } from "@/lib/body-map-config";

type Props = {
  muscles: Muscle[];
  onSelect: (muscle: Muscle) => void;
  activeMuscleId?: number | null;
};

export default function BodyMapMuscleIndex({ muscles, onSelect, activeMuscleId }: Props) {
  const grouped = useMemo(() => {
    const map = new Map<string, Muscle[]>();
    for (const id of bodyRegionIds) map.set(id, []);
    const other: Muscle[] = [];
    for (const m of muscles) {
      if (m.region in bodyRegionMeta) {
        map.get(m.region as BodyRegionId)!.push(m);
      } else {
        other.push(m);
      }
    }
    if (other.length) map.set("other", other);
    for (const [, list] of map) {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return map;
  }, [muscles]);

  const regionKeys = useMemo(() => {
    const keys: string[] = [...bodyRegionIds];
    if (grouped.has("other")) keys.push("other");
    return keys;
  }, [grouped]);

  return (
    <div className="max-h-[280px] overflow-y-auto rounded-lg border border-white/8 light:border-black/10 bg-[#111] light:bg-white p-2">
      <p className="px-1 text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
        Tất cả nhóm cơ
      </p>
      <div className="mt-2 space-y-3">
        {regionKeys.map((region) => {
          const list = grouped.get(region) ?? [];
          if (!list.length) return null;
          const label =
            region === "other"
              ? "Khác"
              : bodyRegionMeta[region as BodyRegionId].label;
          return (
            <div key={region}>
              <p className="px-1 text-[9px] font-bold uppercase tracking-wider text-[#da1f27]/80">
                {label}
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {list.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelect(m)}
                    className={`rounded-full px-2 py-0.5 text-[10px] transition ${
                      activeMuscleId === m.id
                        ? "bg-[#da1f27] text-white"
                        : "bg-white/5 light:bg-black/5 text-zinc-400 light:text-zinc-600 hover:bg-[#da1f27]/15 hover:text-[#ff8a90]"
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
