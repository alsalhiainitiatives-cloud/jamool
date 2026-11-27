import { Sparkle } from "@/components/brand/Decor";
import { cn } from "@/lib/cn";

/* Fixed positions so server and client render identical markup. */
const dots = [
  [6, 12, 2], [14, 64, 1.5], [22, 30, 2.5], [31, 82, 1.5], [38, 8, 2], [46, 52, 1.5], [53, 90, 2],
  [61, 22, 1.5], [68, 70, 2.5], [74, 40, 1.5], [82, 14, 2], [88, 58, 1.5], [93, 86, 2], [97, 32, 1.5],
  [10, 92, 1.5], [27, 48, 1], [57, 6, 1], [79, 94, 1], [42, 72, 1], [65, 44, 1],
] as const;

const sparkles = [
  [8, 22, 18], [90, 18, 22], [70, 84, 16], [18, 78, 14], [50, 14, 12],
] as const;

/**
 * Deep-space backdrop: a navy night with twinkling stars, a cratered moon
 * and soft cloud hills. Decorative only; sits behind its parent's content.
 */
export function SpaceBackdrop({ className, moon = true }: { className?: string; moon?: boolean }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_80%_0%,#3b2fa8_0%,#1d1a5e_45%,#121040_100%)]" />
      {dots.map(([x, y, r], i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white animate-twinkle"
          style={{ insetInlineStart: `${x}%`, top: `${y}%`, width: r * 2, height: r * 2, animationDelay: `${(i % 7) * 0.5}s`, opacity: 0.8 }}
        />
      ))}
      {sparkles.map(([x, y, s], i) => (
        <Sparkle
          key={i}
          size={s}
          className="absolute text-[#8f86e8] animate-twinkle"
          style={{ insetInlineStart: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.7}s` }}
        />
      ))}
      {moon ? (
        <svg viewBox="0 0 120 120" className="absolute bottom-24 end-[-3.5rem] hidden w-44 opacity-90 sm:block lg:w-56">
          <circle cx="60" cy="60" r="56" fill="#E6F8F6" />
          <circle cx="40" cy="44" r="12" fill="#BFE9E4" />
          <circle cx="78" cy="78" r="16" fill="#BFE9E4" />
          <circle cx="82" cy="34" r="7" fill="#BFE9E4" />
          <circle cx="34" cy="86" r="6" fill="#BFE9E4" />
          <path d="M60 4a56 56 0 0 1 0 112 56 56 0 0 0 0-112z" fill="#2a2178" opacity="0.18" />
        </svg>
      ) : null}
      <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-28 w-full sm:h-40">
        <path d="M0 200V120c120-70 260-90 380-40s200 60 320 10 260-90 400-40 240 70 340 30v120z" fill="#2a2575" />
        <path d="M0 200v-40c160-50 300-40 440 0s300 30 460-10 360-30 540 10v40z" fill="#231f66" />
      </svg>
    </div>
  );
}
