import { useId } from "react";
import type { PlanetLook } from "@/data/surahs";
import { cn } from "@/lib/cn";

/**
 * Flat, painted planet in the style of a children's space map: a sphere
 * with bands or craters, a soft terminator shade and an optional ring.
 * Purely decorative SVG; sized by the parent through `className`.
 */
export function Planet({ look, className, glow }: { look: PlanetLook; className?: string; glow?: boolean }) {
  const id = useId().replace(/:/g, "");
  const clip = `p-clip-${id}`;
  const halo = `p-halo-${id}`;
  return (
    <svg aria-hidden viewBox="0 0 160 160" className={cn("block overflow-visible", className)}>
      <defs>
        <clipPath id={clip}>
          <circle cx="80" cy="80" r="50" />
        </clipPath>
        <radialGradient id={halo}>
          <stop offset="55%" stopColor={look.base} stopOpacity="0.55" />
          <stop offset="100%" stopColor={look.base} stopOpacity="0" />
        </radialGradient>
      </defs>

      {glow ? <circle cx="80" cy="80" r="78" fill={`url(#${halo})`} className="origin-center animate-sun" /> : null}

      {look.ring ? (
        /* Back half of the ring, drawn behind the sphere. */
        <path d="M14 86c0-13 30-22 66-22s66 9 66 22" fill="none" stroke={look.band} strokeWidth="7" strokeLinecap="round" opacity="0.9" transform="rotate(-14 80 80)" />
      ) : null}

      <g clipPath={`url(#${clip})`}>
        <rect x="20" y="20" width="120" height="120" fill={look.base} />
        {look.craters ? (
          <g fill={look.shade} opacity="0.55">
            <circle cx="62" cy="58" r="11" />
            <circle cx="98" cy="74" r="7" />
            <circle cx="74" cy="100" r="9" />
            <circle cx="104" cy="104" r="5" />
            <circle cx="52" cy="86" r="4.5" />
          </g>
        ) : (
          <g fill={look.band}>
            <path d="M20 58c18-8 38 6 60 0s42-10 60-2v12c-18-8-38-2-60 4s-42-4-60 0z" />
            <path d="M20 84c22-6 40 6 62 2s38-10 58-4v9c-20-5-38 1-58 5s-40-6-62-2z" opacity="0.85" />
            <path d="M20 108c20-4 42 4 62 0s38-6 58 0v7c-20-4-38 0-58 3s-42-4-62-2z" opacity="0.7" />
          </g>
        )}
        {/* Night side */}
        <circle cx="104" cy="104" r="58" fill={look.shade} opacity="0.42" />
        {/* Day highlight */}
        <ellipse cx="60" cy="54" rx="14" ry="8" fill="#fff" opacity="0.35" transform="rotate(-35 60 54)" />
      </g>

      {look.ring ? (
        /* Front half of the ring, over the sphere. */
        <path d="M14 86c0 13 30 22 66 22s66-9 66-22" fill="none" stroke={look.band} strokeWidth="7" strokeLinecap="round" transform="rotate(-14 80 80)" />
      ) : null}
    </svg>
  );
}
