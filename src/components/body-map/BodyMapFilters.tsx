"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchEquipments } from "@/lib/catalog-api";
import type { Equipment } from "@/lib/catalog-types";
import {
  type BodyMapFilterState,
  bodyMapDifficultyOptions,
  defaultBodyMapFilters,
  equipmentHasIcon,
  equipmentIconHint,
  findFeaturedEquipmentId,
  isFeaturedEquipment,
  isFeaturedOnlySelection,
  sortEquipmentsFeaturedFirst,
} from "@/lib/body-map-filters";

const genderLabels: Record<BodyMapFilterState["gender"], string> = {
  male: "Nam",
  female: "Nữ",
};

function GenderToggle({
  gender,
  onChange,
}: {
  gender: BodyMapFilterState["gender"];
  onChange: (g: BodyMapFilterState["gender"]) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-medium text-zinc-400 light:text-zinc-600">Giới tính</span>
      <div className="flex rounded-md border border-white/10 light:border-black/10 p-0.5">
        {(["male", "female"] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => onChange(g)}
            className={`rounded px-2.5 py-0.5 text-[11px] font-semibold transition ${
              gender === g
                ? "bg-[#da1f27] text-white"
                : "text-zinc-400 light:text-zinc-600 hover:text-zinc-200 light:hover:text-zinc-900"
            }`}
          >
            {genderLabels[g]}
          </button>
        ))}
      </div>
    </div>
  );
}

function EquipmentIcon({ eq }: { eq: Equipment }) {
  const hasIcon = equipmentHasIcon(eq.icon);

  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-zinc-100 p-1">
      {hasIcon ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={eq.icon} alt="" className="h-full w-full object-contain" loading="lazy" />
      ) : (
        <span className="text-[9px] font-bold text-[#1e3a5f]">{equipmentIconHint(eq.name)}</span>
      )}
    </span>
  );
}

type Props = {
  filters: BodyMapFilterState;
  onChange: (filters: BodyMapFilterState) => void;
};

export default function BodyMapFilters({ filters, onChange }: Props) {
  const [equipments, setEquipments] = useState<Equipment[]>([]);

  useEffect(() => {
    fetchEquipments()
      .then((res) => {
        const sorted = sortEquipmentsFeaturedFirst(res.data);
        setEquipments(sorted);
        const featuredId = findFeaturedEquipmentId(sorted);
        if (!featuredId) return;

        onChange({
          ...filters,
          featuredEquipmentId: featuredId,
          equipmentIds:
            filters.equipmentIds.length === 0
              ? [featuredId]
              : filters.equipmentIds,
        });
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps -- init featured once on mount
  }, []);

  const featuredId = filters.featuredEquipmentId;

  const sortedEquipments = useMemo(
    () => sortEquipmentsFeaturedFirst(equipments),
    [equipments],
  );

  function patch(partial: Partial<BodyMapFilterState>) {
    onChange({ ...filters, ...partial });
  }

  function toggleEquipment(eq: Equipment) {
    const isFeatured = isFeaturedEquipment(eq.name);

    if (isFeatured && featuredId) {
      patch({ equipmentIds: [featuredId] });
      return;
    }

    let ids = filters.equipmentIds.filter((id) => id !== featuredId);
    if (ids.includes(eq.id)) {
      ids = ids.filter((id) => id !== eq.id);
    } else {
      ids = [...ids, eq.id];
    }

    if (ids.length === 0 && featuredId) {
      ids = [featuredId];
    }

    patch({ equipmentIds: ids });
  }

  function resetToFeatured() {
    if (featuredId) patch({ equipmentIds: [featuredId] });
    else patch({ equipmentIds: [] });
  }

  const featuredOnly = isFeaturedOnlySelection(filters);

  return (
    <aside className="rounded-xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white p-3 sm:p-4">
      <div className="space-y-3 border-b border-white/8 light:border-black/10 pb-3">
        <GenderToggle gender={filters.gender} onChange={(gender) => patch({ gender })} />

        <div>
          <p className="text-xs font-medium text-zinc-400 light:text-zinc-600">Độ khó</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {bodyMapDifficultyOptions.map((opt) => (
              <button
                key={opt.value || "all"}
                type="button"
                onClick={() => patch({ difficulty: opt.value })}
                className={`rounded-full px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide transition ${
                  filters.difficulty === opt.value
                    ? "bg-[#da1f27] text-white"
                    : "border border-white/10 light:border-black/10 text-zinc-500 hover:border-[#da1f27]/30 hover:text-zinc-300 light:hover:text-zinc-600"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-300 light:text-zinc-600">Dụng cụ</h2>
        <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-0.5">
          {sortedEquipments.map((eq) => {
            const isFeatured = isFeaturedEquipment(eq.name);
            const checked = isFeatured
              ? featuredOnly
              : filters.equipmentIds.includes(eq.id) && !featuredOnly;
            return (
              <label
                key={eq.id}
                className={`flex cursor-pointer items-center gap-1.5 rounded-md px-1 py-1 transition ${
                  checked ? "bg-[#da1f27]/12" : "hover:bg-white/5 light:hover:bg-black/5"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleEquipment(eq)}
                  className="h-3 w-3 shrink-0 rounded border-white/20 light:border-black/10 bg-transparent accent-[#da1f27]"
                />
                <EquipmentIcon eq={eq} />
                <span
                  className={`min-w-0 flex-1 text-[11px] leading-tight ${
                    checked ? "text-[#ff8a90]" : "text-zinc-400 light:text-zinc-600"
                  }`}
                >
                  {eq.name}
                </span>
              </label>
            );
          })}
        </div>
        {equipments.length === 0 ? (
          <p className="mt-2 text-[11px] text-zinc-600 light:text-zinc-500">Đang tải…</p>
        ) : null}
        {!featuredOnly ? (
          <button
            type="button"
            onClick={resetToFeatured}
            className="mt-2 text-[11px] text-zinc-500 hover:text-[#da1f27]"
          >
            Đặt lại về dụng cụ nổi bật (mọi dụng cụ)
          </button>
        ) : null}
      </div>
    </aside>
  );
}

export { defaultBodyMapFilters };
