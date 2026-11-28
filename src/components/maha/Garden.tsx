"use client";

import { gardenValues, type GardenValue } from "@/data/maha";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/cn";
import { MahaIcon, type MahaIconName } from "./MahaIcons";

const INK = "#26213f";
const o = { stroke: INK, strokeWidth: 3.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** How far a value's flower has grown: one step for each activity done (0–3). */
export function useGrowth() {
  const p = useProgress();
  return (v: GardenValue) => {
    const steps = [p.has(`story:value-${v.id}`), p.has(`storygame:value-${v.id}`), p.has(`color:${v.page}`)];
    return { stage: steps.filter(Boolean).length, steps };
  };
}

/**
 * The value's plant in its garden bed: a seed, then a sprout, then a bud,
 * then a full flower in the value's colour with sparkles around it.
 */
export function GardenPlant({ stage, color, className }: { stage: number; color: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={cn("overflow-visible", className)} aria-hidden>
      {/* bed */}
      <ellipse cx="62" cy="104" rx="46" ry="12" fill="rgb(38 33 63 / 0.22)" />
      <ellipse cx="60" cy="100" rx="46" ry="12" fill="#A8743F" {...o} />
      <ellipse cx="60" cy="97" rx="36" ry="7" fill="#7A4F25" />
      {stage === 0 ? (
        <g className="origin-bottom animate-[sway_3s_ease-in-out_infinite]" style={{ transformBox: "fill-box" }}>
          <path d="M60 96 V80" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M60 96 V80" stroke="#5DAA3A" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M60 84 C 54 74 44 74 40 77 C 45 85 53 86 60 84 Z" fill="#9BD67A" {...o} strokeWidth={2.8} />
          <path d="M60 81 C 66 71 76 71 80 74 C 75 82 67 83 60 81 Z" fill="#7CC95A" {...o} strokeWidth={2.8} />
        </g>
      ) : null}
      {stage >= 1 ? (
        <g className="origin-bottom animate-[sway_4s_ease-in-out_infinite]" style={{ transformBox: "fill-box" }}>
          <path d={`M60 96 V${stage === 1 ? 70 : stage === 2 ? 52 : 44}`} stroke={INK} strokeWidth="8" strokeLinecap="round" />
          <path d={`M60 96 V${stage === 1 ? 70 : stage === 2 ? 52 : 44}`} stroke="#5DAA3A" strokeWidth="4" strokeLinecap="round" />
          <path d="M60 82 C 50 68 36 68 30 72 C 38 82 50 84 60 82 Z" fill="#7CC95A" {...o} />
          <path d="M60 76 C 70 62 84 62 90 66 C 82 76 70 78 60 76 Z" fill="#5DAA3A" {...o} />
          {stage === 2 ? <path d="M60 54 C 50 40 54 30 60 26 C 66 30 70 40 60 54 Z" fill={color} {...o} /> : null}
          {stage >= 3 ? (
            <g>
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <g key={a} transform={`rotate(${a} 60 38)`}>
                  <path d="M60 38 C 46 26 50 10 60 12 C 70 10 74 26 60 38 Z" fill={color} {...o} />
                </g>
              ))}
              <circle cx="60" cy="38" r="9" fill="#FFC43D" {...o} />
              <circle cx="57" cy="36" r="1.8" fill={INK} />
              <circle cx="63" cy="36" r="1.8" fill={INK} />
            </g>
          ) : null}
        </g>
      ) : null}
      {stage >= 3
        ? [[18, 30], [100, 22], [96, 64], [22, 66]].map(([x, y], k) => (
            <path key={k} d={`M${x} ${y - 6} l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6z`} fill="#FFC43D" stroke={INK} strokeWidth="1.6" className="animate-twinkle" style={{ animationDelay: `${k * 0.4}s` }} />
          ))
        : null}
    </svg>
  );
}

/** The chevron badge from the ministry's values chart, in kids' sticker style. */
export function ValueBadge({ v, size = "md" }: { v: GardenValue; size?: "sm" | "md" | "lg" }) {
  const box = size === "lg" ? "w-28 h-32" : size === "sm" ? "w-14 h-16" : "w-20 h-24";
  return (
    <span className={cn("relative grid place-items-center", box)}>
      <svg viewBox="0 0 80 96" className="absolute inset-0 size-full overflow-visible" aria-hidden>
        <path d="M4 4 H76 V72 L40 92 L4 72 Z" fill="rgb(38 33 63 / 0.25)" transform="translate(3 4)" />
        <path d="M4 4 H76 V72 L40 92 L4 72 Z" fill={v.color} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M10 10 H70" stroke="#fff" strokeOpacity=".4" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <span className="relative -mt-[18%] grid place-items-center rounded-full bg-white/95 p-[12%]" style={{ width: "72%", aspectRatio: "1" }}>
        <MahaIcon name={v.id as MahaIconName} size={size === "lg" ? 58 : size === "sm" ? 26 : 40} />
      </span>
    </span>
  );
}

export { gardenValues };
