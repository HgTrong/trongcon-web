"use client";

import type { BodyRegionId, BodyView } from "@/lib/body-map-config";
import { muscleZonesForView, type MuscleMapZone } from "@/lib/body-map-muscles";

export type HighlightRole = "primary" | "secondary" | "tertiary" | "active" | null;
export type BodyMapVariant = "dark" | "light";

const darkFill = {
  idle: "rgba(255, 255, 255, 0.06)",
  hover: "rgba(218, 31, 39, 0.42)",
  active: "rgba(218, 31, 39, 0.65)",
  regionHover: "rgba(218, 31, 39, 0.18)",
  primary: "rgba(218, 31, 39, 0.85)",
  secondary: "rgba(245, 158, 11, 0.8)",
  tertiary: "rgba(251, 191, 36, 0.75)",
};

type Props = {
  view: BodyView;
  variant?: BodyMapVariant;
  interactive?: boolean;
  hoveredZoneId?: string | null;
  hoveredRegion?: BodyRegionId | null;
  activeZoneId?: string | null;
  highlights?: Partial<Record<BodyRegionId, HighlightRole>>;
  muscleNames?: Record<string, string>;
  onMuscleClick?: (zone: MuscleMapZone) => void;
  onZoneHover?: (zone: MuscleMapZone | null) => void;
  className?: string;
  showLabels?: boolean;
};

export default function BodyMapSvg({
  view,
  variant = "dark",
  interactive = false,
  hoveredZoneId = null,
  hoveredRegion = null,
  activeZoneId = null,
  highlights = {},
  muscleNames = {},
  onMuscleClick,
  onZoneHover,
  className = "",
  showLabels = false,
}: Props) {
  const zones = muscleZonesForView(view);
  const palette = darkFill;
  const strokeIdle = variant === "light" ? "#334155" : "rgba(255,255,255,0.14)";
  const strokeActive = variant === "light" ? "#1d4ed8" : "rgba(218, 31, 39, 0.95)";
  const silhouetteStroke = variant === "light" ? "#94a3b8" : "rgba(255,255,255,0.07)";
  const headFill = variant === "light" ? "#f8fafc" : "rgba(255,255,255,0.04)";

  function zoneFill(zone: MuscleMapZone) {
    const region = zone.region;
    if (hoveredZoneId === zone.id && interactive) return palette.hover;
    if (activeZoneId === zone.id) return palette.active;
    if (hoveredRegion === region && interactive && !hoveredZoneId) return palette.regionHover;
    if (highlights[region]) {
      const role = highlights[region];
      if (role === "primary") return palette.primary;
      if (role === "secondary") return palette.secondary;
      if (role === "tertiary") return palette.tertiary;
      if (role === "active") return palette.active;
    }
    return palette.idle;
  }

  function zoneLabel(zone: MuscleMapZone) {
    return muscleNames[zone.muscleSlug] || zone.shortLabel;
  }

  return (
    <svg
      viewBox="0 0 140 240"
      className={`mx-auto w-full max-w-[min(100%,240px)] sm:max-w-[280px] ${className}`}
      role={interactive ? "img" : "presentation"}
      aria-label={interactive ? "Interactive muscle map" : "Muscle map"}
    >
      <ellipse
        cx="70"
        cy="22"
        rx="16"
        ry="18"
        fill={headFill}
        stroke={silhouetteStroke}
        strokeWidth="1.2"
      />
      <path
        d="M52 40 Q70 36 88 40 L102 228 Q70 234 38 228 Z"
        fill="none"
        stroke={silhouetteStroke}
        strokeWidth="1.4"
      />

      {zones.map((zone) => {
        const isHovered = hoveredZoneId === zone.id;
        const isActive = activeZoneId === zone.id;
        const isRegionLit = hoveredRegion === zone.region && !hoveredZoneId;
        const showTag = showLabels && (isHovered || isActive || isRegionLit);
        return (
          <g key={zone.id}>
            <path
              d={zone.path}
              fill={zoneFill(zone)}
              stroke={isHovered || isActive || isRegionLit ? strokeActive : strokeIdle}
              strokeWidth={isHovered || isActive ? 2 : 1.4}
              strokeLinejoin="round"
              className={interactive ? "cursor-pointer transition-all duration-100" : ""}
              onClick={interactive && onMuscleClick ? () => onMuscleClick(zone) : undefined}
              onMouseEnter={
                interactive && onZoneHover ? () => onZoneHover(zone) : undefined
              }
              onMouseLeave={interactive && onZoneHover ? () => onZoneHover(null) : undefined}
              onKeyDown={
                interactive && onMuscleClick
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onMuscleClick(zone);
                      }
                    }
                  : undefined
              }
              tabIndex={interactive ? 0 : undefined}
              role={interactive ? "button" : undefined}
              aria-label={zoneLabel(zone)}
            />
            {showTag ? (
              <text
                x={zone.labelX}
                y={zone.labelY}
                textAnchor="middle"
                className="pointer-events-none fill-[#ff8a90] text-[5.5px] font-bold uppercase"
              >
                {zone.shortLabel}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
