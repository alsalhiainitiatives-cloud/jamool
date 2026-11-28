import type { Drawing } from "@/data/coloring";
import { cn } from "@/lib/cn";

const INK = "#26213f";

/** Draws a colouring page; regions take colours from `fills` and can be tapped. */
export function LineArt({ drawing, fills, onRegion, className, popped }: { drawing: Drawing; fills: Record<string, string>; onRegion?: (id: string) => void; className?: string; popped?: string | null }) {
  return (
    <svg viewBox="0 0 400 400" className={cn("size-full", className)} role={onRegion ? "group" : "img"} aria-label={drawing.name}>
      {drawing.regions.map((r) => (
        <path
          key={r.id}
          d={r.d}
          fill={fills[r.id] ?? "#FFFFFF"}
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
          onClick={onRegion ? () => onRegion(r.id) : undefined}
          className={cn(onRegion && "cursor-pointer transition-[fill] duration-300 hover:brightness-95", popped === r.id && "animate-[fillpop_0.45s_var(--ease-bounce)]")}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        />
      ))}
      {drawing.lines?.map((d, k) => <path key={k} d={d} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />)}
      {drawing.dots?.map(([cx, cy, r], k) => <circle key={k} cx={cx} cy={cy} r={r} fill={INK} pointerEvents="none" />)}
      {drawing.shines?.map(([cx, cy, r], k) => <circle key={k} cx={cx} cy={cy} r={r} fill="#fff" pointerEvents="none" />)}
    </svg>
  );
}
