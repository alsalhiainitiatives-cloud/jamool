import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Building blocks for Maha's painted world: a stage that fills the screen,
 * a scene box that covers it while keeping the painting's proportions (so
 * anything placed in % stays on its spot), soft cream buttons and small
 * wooden signs whose words stay live text.
 */

export const INK = "#20302C";

export function SceneStage({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={cn("scene-stage relative h-[var(--stage)] min-h-[34rem] overflow-hidden bg-[#F3E6CC]", className)} style={style}>
      {children}
    </div>
  );
}

/** A painting that covers the stage; children are positioned in % of the painting. */
export function SceneBox({ src, kind, alt = "", priority, children }: { src: string; kind: "wide" | "tall"; alt?: string; priority?: boolean; children?: ReactNode }) {
  return (
    <div className={cn("scene-box", kind === "wide" ? "scene-wide" : "scene-tall")}>
      <Image src={src} alt={alt} fill priority={priority} sizes="(orientation: portrait) 100vw, 100vw" className="select-none object-cover" draggable={false} />
      {children}
    </div>
  );
}

/** Places a child with its bottom-centre at (x%, y%) of the painting. */
export function At({ x, y, h, w, children, className, style }: { x: number; y: number; h?: string; w?: string; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={cn("absolute -translate-x-1/2", className)} style={{ left: `${x}%`, bottom: `${100 - y}%`, height: h, width: w, ...style }}>
      {children}
    </div>
  );
}

/** Small hand-made wooden sign; the words are real text. */
export function Sign({ children, className, tone = "#C99A63" }: { children: ReactNode; className?: string; tone?: string }) {
  return (
    <span className={cn("relative inline-flex items-center justify-center whitespace-nowrap rounded-[0.6rem] px-4 py-1.5 text-base font-extrabold text-[#FFF8EA] shadow-[0_3px_0_rgb(32_48_44/0.25)] sm:text-lg", className)} style={{ background: `linear-gradient(180deg, color-mix(in oklab, ${tone} 88%, #fff), ${tone})` }}>
      <span aria-hidden className="absolute inset-x-2 top-1 h-px bg-white/30" />
      {children}
    </span>
  );
}

const btnBase = "inline-flex items-center justify-center gap-2 rounded-full font-extrabold transition-all duration-200 ease-[var(--ease-soft)] hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#176D65]/40 disabled:pointer-events-none disabled:opacity-40";

/** Soft cream round icon button, used for back and tools. */
export function SoftRound({ label, href, onClick, children, className }: { label: string; href?: string; onClick?: () => void; children: ReactNode; className?: string }) {
  const cls = cn(btnBase, "size-14 bg-[#FFF8EA]/95 text-[#20302C] shadow-[0_4px_0_rgb(32_48_44/0.16),0_10px_24px_-12px_rgb(32_48_44/0.4)] backdrop-blur sm:size-16", className);
  return href ? (
    <Link href={href} aria-label={label} title={label} className={cls}>
      {children}
    </Link>
  ) : (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={cls}>
      {children}
    </button>
  );
}

/** The one main action on a screen: muted gold, generous, with a label. */
export function PrimaryAction({ href, onClick, children, className, icon }: { href?: string; onClick?: () => void; children: ReactNode; className?: string; icon?: ReactNode }) {
  const cls = cn(btnBase, "min-h-16 bg-[#E9BB68] px-8 text-xl text-[#20302C] shadow-[0_5px_0_#B98A3C,0_16px_30px_-14px_rgb(32_48_44/0.5)] sm:min-h-[4.5rem] sm:text-2xl", className);
  return href ? (
    <Link href={href} className={cls}>
      {icon}
      {children}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {icon}
      {children}
    </button>
  );
}

/** A soft speech bubble for Maha. */
export function Bubble({ children, className, tail = "bottom" }: { children: ReactNode; className?: string; tail?: "bottom" | "start" | "end" }) {
  return (
    <div className={cn("relative rounded-[1.4rem] bg-[#FFF8EA]/95 px-5 py-3 text-lg font-bold leading-relaxed text-[#20302C] shadow-[0_8px_24px_-12px_rgb(32_48_44/0.45)] sm:text-xl", className)}>
      {children}
      <span
        aria-hidden
        className={cn(
          "absolute size-4 rotate-45 bg-[#FFF8EA]/95",
          tail === "bottom" && "-bottom-1.5 left-1/2 -translate-x-1/2",
          tail === "start" && "-right-1.5 bottom-5",
          tail === "end" && "-left-1.5 bottom-5",
        )}
      />
    </div>
  );
}

/** Back arrow drawn in the soft style (points right: back in RTL). */
export function BackArrow() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export type MahaPose = "wave" | "water" | "cheer" | "paint";
const poseSize: Record<MahaPose, [number, number]> = { wave: [610, 1200], water: [620, 1135], cheer: [599, 1200], paint: [620, 1100] };

/** Maha in one of her extra poses (drawn from the approved character). */
export function MahaPoseImg({ pose, className, priority, sizes = "400px" }: { pose: MahaPose; className?: string; priority?: boolean; sizes?: string }) {
  const [w, h] = poseSize[pose];
  return <Image src={`/assets/maha3d/poses/maha-${pose}.webp`} alt="" width={w} height={h} sizes={sizes} priority={priority} className={cn("h-full w-auto select-none", className)} draggable={false} />;
}
