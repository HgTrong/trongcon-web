"use client";

import { useMemo } from "react";
import mapData from "@/lib/body-map/musclewiki-map.json";
import {
  isMuscleWikiMuscleId,
  muscleWikiSlugMap,
  type MuscleWikiMuscleId,
} from "@/lib/body-map/musclewiki-slug-map";

export type MuscleWikiSelection = {
  id: MuscleWikiMuscleId;
  muscleSlug: string;
  region: import("@/lib/body-map-config").BodyRegionId;
  label: string;
};

type OutlineEl =
  | { type: "path"; d: string }
  | { type: "line"; x1: string; y1: string; x2: string; y2: string };

type Props = {
  interactive?: boolean;
  hoveredId?: MuscleWikiMuscleId | null;
  activeId?: MuscleWikiMuscleId | null;
  muscleNames?: Record<string, string>;
  onMuscleClick?: (muscle: MuscleWikiSelection) => void;
  onMuscleHover?: (muscle: MuscleWikiSelection | null) => void;
  className?: string;
};

const PANEL_BG = "#E7ECEF";
const MUSCLE_HOVER = "#fe5b7f";
const OUTLINE_STROKE = "#484a68";
// The outline/muscle paths in musclewiki-map.json already draw the FULL body
// silhouette (both left and right sides) at 0..width — `halfWidth` is just
// metadata (width/2), not the drawing's real extent. Using it as the SVG
// viewBox width clips off roughly the right half of every figure, which is
// the "only shows half a body" bug.
const BODY_WIDTH = mapData.width;
const BODY_HEIGHT = mapData.height;
const BODY_VIEWBOX = `0 0 ${BODY_WIDTH} ${BODY_HEIGHT}`;
const BODY_ASPECT = BODY_WIDTH / BODY_HEIGHT;

function halfPanelStyle() {
  return {
    height: "min(60vh, 520px)",
    width: `calc(min(60vh, 520px) * ${BODY_ASPECT})`,
  } as const;
}

function MuscleLayer({
  muscles,
  layerKey,
  interactive,
  hoveredId,
  activeId,
  muscleNames,
  onMuscleClick,
  onMuscleHover,
}: {
  muscles: Record<string, string[]>;
  layerKey: string;
  interactive: boolean;
  hoveredId: MuscleWikiMuscleId | null;
  activeId: MuscleWikiMuscleId | null;
  muscleNames: Record<string, string>;
  onMuscleClick?: (muscle: MuscleWikiSelection) => void;
  onMuscleHover?: (muscle: MuscleWikiSelection | null) => void;
}) {
  const ids = useMemo(
    () => Object.keys(muscles) as MuscleWikiMuscleId[],
    [muscles],
  );

  function muscleFill(id: MuscleWikiMuscleId) {
    if (hoveredId === id || activeId === id) return MUSCLE_HOVER;
    return PANEL_BG;
  }

  function selectMuscle(id: string) {
    if (!isMuscleWikiMuscleId(id)) return null;
    return { id, ...muscleWikiSlugMap[id] };
  }

  function muscleLabel(id: MuscleWikiMuscleId) {
    const slug = muscleWikiSlugMap[id].muscleSlug;
    return muscleNames[slug] || muscleWikiSlugMap[id].label;
  }

  return (
    <>
      {ids.map((id) => {
        const paths = muscles[id];
        if (!paths?.length) return null;
        const fill = muscleFill(id);
        return (
          <g
            key={`${layerKey}-${id}`}
            className={interactive ? "cursor-pointer" : undefined}
            onClick={
              interactive && onMuscleClick
                ? () => {
                    const m = selectMuscle(id);
                    if (m) onMuscleClick(m);
                  }
                : undefined
            }
            onMouseEnter={
              interactive && onMuscleHover
                ? () => {
                    const m = selectMuscle(id);
                    if (m) onMuscleHover(m);
                  }
                : undefined
            }
            onMouseLeave={
              interactive && onMuscleHover ? () => onMuscleHover(null) : undefined
            }
            role={interactive ? "button" : undefined}
            aria-label={muscleLabel(id)}
          >
            {paths.map((d, i) => (
              <path
                key={`${layerKey}-${id}-${i}`}
                d={d}
                fill={fill}
                className="transition-[fill] duration-[25ms] ease-in-out"
              />
            ))}
          </g>
        );
      })}
    </>
  );
}

function BodyHalfMap({
  viewBox,
  muscles,
  bodyOutline,
  layerKey,
  interactive,
  hoveredId,
  activeId,
  muscleNames,
  onMuscleClick,
  onMuscleHover,
}: {
  viewBox: string;
  muscles: Record<string, string[]>;
  bodyOutline: OutlineEl[];
  layerKey: string;
  interactive: boolean;
  hoveredId: MuscleWikiMuscleId | null;
  activeId: MuscleWikiMuscleId | null;
  muscleNames: Record<string, string>;
  onMuscleClick?: (muscle: MuscleWikiSelection) => void;
  onMuscleHover?: (muscle: MuscleWikiSelection | null) => void;
}) {
  return (
    <svg
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
      className="block h-full w-full"
      role={interactive ? "img" : "presentation"}
    >
      <MuscleLayer
        muscles={muscles}
        layerKey={layerKey}
        interactive={interactive}
        hoveredId={hoveredId}
        activeId={activeId}
        muscleNames={muscleNames}
        onMuscleClick={onMuscleClick}
        onMuscleHover={onMuscleHover}
      />

      <g className="pointer-events-none" aria-hidden>
        {bodyOutline.map((el, i) =>
          el.type === "line" ? (
            <line
              key={`${layerKey}-o-${i}`}
              x1={el.x1}
              y1={el.y1}
              x2={el.x2}
              y2={el.y2}
              stroke={OUTLINE_STROKE}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3.46"
            />
          ) : (
            <path
              key={`${layerKey}-o-${i}`}
              d={el.d}
              fill="none"
              stroke={OUTLINE_STROKE}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3.46"
            />
          ),
        )}
      </g>
    </svg>
  );
}

export default function MuscleWikiBodyMap({
  interactive = false,
  hoveredId = null,
  activeId = null,
  muscleNames = {},
  onMuscleClick,
  onMuscleHover,
  className = "",
}: Props) {
  const panelStyle = halfPanelStyle();

  return (
    <div className={`flex items-end justify-center gap-6 sm:gap-10 ${className}`.trim()}>
      <div className="flex flex-col items-center">
        <div style={panelStyle}>
          <BodyHalfMap
            viewBox={BODY_VIEWBOX}
            muscles={mapData.front.muscles as Record<string, string[]>}
            bodyOutline={mapData.front.bodyOutline as OutlineEl[]}
            layerKey="front"
            interactive={interactive}
            hoveredId={hoveredId}
            activeId={activeId}
            muscleNames={muscleNames}
            onMuscleClick={onMuscleClick}
            onMuscleHover={onMuscleHover}
          />
        </div>
        <p className="pointer-events-none mt-2 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-[#484a68]/70">
          Mặt trước
        </p>
      </div>

      <div className="flex flex-col items-center">
        <div style={panelStyle}>
          <BodyHalfMap
            viewBox={BODY_VIEWBOX}
            muscles={mapData.back.muscles as Record<string, string[]>}
            bodyOutline={mapData.back.bodyOutline as OutlineEl[]}
            layerKey="back"
            interactive={interactive}
            hoveredId={hoveredId}
            activeId={activeId}
            muscleNames={muscleNames}
            onMuscleClick={onMuscleClick}
            onMuscleHover={onMuscleHover}
          />
        </div>
        <p className="pointer-events-none mt-2 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-[#484a68]/70">
          Mặt sau
        </p>
      </div>
    </div>
  );
}
