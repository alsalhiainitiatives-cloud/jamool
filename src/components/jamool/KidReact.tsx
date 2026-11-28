"use client";

import { cn } from "@/lib/cn";

/**
 * Hand-drawn reaction icons in the same style as the world's filter icons:
 * a thick ink outline, white at rest and full colour when chosen.
 */
const INK = "#26213f";
const ink = { stroke: INK, strokeWidth: 3.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Thumb({ on, down }: { on: boolean; down?: boolean }) {
  const sleeve = on ? (down ? "#8D6BE8" : "#2F7BEA") : "#FFFFFF";
  const skin = on ? "#FFD3A8" : "#FFFFFF";
  const shade = on ? (down ? "#5A3BB8" : "#1A4FA6") : "#E3E0EC";
  return (
    <svg viewBox="0 0 64 64" className="size-full overflow-visible">
      <g transform={down ? "rotate(180 32 32)" : undefined}>
        <path d="M24 31 L33 13 c2 -4.5 10 -3.5 9.5 2.5 L41 26 h12 c4.5 0 7.5 4 6.5 8.5 l-4 15.5 c-.8 3 -3.2 5 -6.3 5 H24 z" fill={shade} transform="translate(2.5 2.5)" />
        <path d="M24 31 L33 13 c2 -4.5 10 -3.5 9.5 2.5 L41 26 h12 c4.5 0 7.5 4 6.5 8.5 l-4 15.5 c-.8 3 -3.2 5 -6.3 5 H24 z" fill={skin} {...ink} />
        <path d="M43 37 h11 M42 45 h9" fill="none" {...ink} strokeWidth={2.6} />
        <rect x="7" y="28" width="15" height="29" rx="3.5" fill={sleeve} {...ink} />
        <circle cx="14.5" cy="50" r="2.2" fill={on ? "#fff" : INK} />
      </g>
      {on && !down ? (
        <g className="animate-twinkle">
          <path d="M54 4 l1.8 4 4 1.8 -4 1.8 -1.8 4 -1.8 -4 -4 -1.8 4 -1.8z" fill="#FFC43D" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      ) : null}
    </svg>
  );
}

function Bubble({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="size-full overflow-visible">
      <path d="M10 12 h44 a7 7 0 0 1 7 7 v22 a7 7 0 0 1 -7 7 H30 l-12 10 v-10 h-8 a7 7 0 0 1 -7 -7 V19 a7 7 0 0 1 7 -7z" fill={on ? "#B8650E" : "#E3E0EC"} transform="translate(2.5 2.5)" />
      <path d="M10 12 h44 a7 7 0 0 1 7 7 v22 a7 7 0 0 1 -7 7 H30 l-12 10 v-10 h-8 a7 7 0 0 1 -7 -7 V19 a7 7 0 0 1 7 -7z" fill={on ? "#F5A63A" : "#FFFFFF"} {...ink} />
      {[20, 32, 44].map((x, k) => (
        <circle key={x} cx={x} cy="30" r="4" fill={on ? "#fff" : INK} className={on ? "animate-[bob_1s_ease-in-out_infinite]" : undefined} style={{ animationDelay: `${k * 0.15}s` }} />
      ))}
    </svg>
  );
}

function Mic({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="size-full overflow-visible">
      <rect x="22" y="6" width="20" height="34" rx="10" fill={on ? "#A8301A" : "#E3E0EC"} transform="translate(2.5 2.5)" />
      <rect x="22" y="6" width="20" height="34" rx="10" fill={on ? "#F0563A" : "#FFFFFF"} {...ink} />
      <path d="M27 16 h10 M27 23 h10" stroke={on ? "#fff" : INK} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M14 30 a18 18 0 0 0 36 0 M32 48 v8 M22 57 h20" fill="none" {...ink} />
      {on ? (
        <>
          <path d="M8 18 a14 14 0 0 0 0 16" fill="none" {...ink} strokeWidth={2.6} className="animate-pulse" />
          <path d="M56 18 a14 14 0 0 1 0 16" fill="none" {...ink} strokeWidth={2.6} className="animate-pulse" />
        </>
      ) : null}
    </svg>
  );
}

function Send({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="size-full overflow-visible">
      <g transform="scale(-1 1) translate(-64 0)">
        <path d="M8 30 L56 8 L44 56 L32 38 z" fill={on ? "#1A4FA6" : "#E3E0EC"} transform="translate(2.5 2.5)" />
        <path d="M8 30 L56 8 L44 56 L32 38 z" fill={on ? "#2F7BEA" : "#FFFFFF"} {...ink} />
        <path d="M32 38 L56 8" fill="none" {...ink} />
      </g>
    </svg>
  );
}

export type ReactIcon = "up" | "down" | "comment" | "mic" | "send";

export function KidReactIcon({ name, on }: { name: ReactIcon; on: boolean }) {
  if (name === "up") return <Thumb on={on} />;
  if (name === "down") return <Thumb on={on} down />;
  if (name === "comment") return <Bubble on={on} />;
  if (name === "mic") return <Mic on={on} />;
  return <Send on={on} />;
}

/** A big, squishy tile with a drawn icon and an optional count under it. */
export function ReactTile({ name, on, label, count, onClick, dark, size = "lg", disabled }: { name: ReactIcon; on: boolean; label: string; count?: string; onClick: () => void; dark?: boolean; size?: "lg" | "md"; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={on}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "group flex shrink-0 flex-col items-center gap-1 rounded-[1.6rem] p-2 transition-all duration-300 ease-[var(--ease-bounce)] hover:-translate-y-1 active:scale-90 disabled:opacity-40",
        on ? (dark ? "bg-white/18" : "bg-white shadow-[0_8px_20px_-10px_rgb(0_0_0/0.35)]") : dark ? "hover:bg-white/10" : "hover:bg-white/70",
      )}
    >
      <span className={cn("block transition-transform duration-300 ease-[var(--ease-bounce)]", size === "lg" ? "size-16 sm:size-[4.5rem]" : "size-12", on && "scale-110 -rotate-6")}>
        <KidReactIcon name={name} on={on} />
      </span>
      {count !== undefined ? <span className={cn("text-lg font-extrabold", dark ? "text-white" : "text-[#2a1d0c]")} dir="ltr">{count}</span> : null}
    </button>
  );
}
