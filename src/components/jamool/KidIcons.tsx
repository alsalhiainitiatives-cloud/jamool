import type { CSSProperties } from "react";
import type { LibraryFilter } from "@/data/jamool-library";

/**
 * Hand-drawn style icons for Jamool's world filters: a thick ink outline,
 * white when resting, full colour when chosen, and a small animation of
 * their own (a heartbeat, a page turning, popcorn popping, sound waves,
 * a camera sparkle) that plays when chosen or hovered.
 */

const INK = "#26213f";
const ink = { stroke: INK, strokeWidth: 3.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

type Vars = CSSProperties & Record<`--${string}`, string>;

/** Colours swap through CSS variables so the change can transition. */
const tone = (on: boolean, c: Record<string, [string, string]>): Vars =>
  Object.fromEntries(Object.entries(c).map(([k, [active, rest]]) => [`--${k}`, on ? active : rest])) as Vars;

const REST = "#FFFFFF";
const SHADE = "#E3E0EC";

function Heart({ on }: { on: boolean }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 80 80" className="size-full overflow-visible" style={tone(on, { a: ["#F0563A", REST], s: ["#B8301A", SHADE], g: ["#FF9A80", REST] })}>
      <g className="ka-beat">
        <path d="M43 69 C 21 55 11 43 13 30 C 15 19 27 14 35 19 C 39 21 41 24 43 27 C 45 24 47 21 51 19 C 59 14 71 19 73 30 C 75 43 65 55 43 69 Z" fill="var(--s)" />
        <path d="M40 66 C 18 52 8 40 10 27 C 12 16 24 11 32 16 C 36 18 38 21 40 24 C 42 21 44 18 48 16 C 56 11 68 16 70 27 C 72 40 62 52 40 66 Z" fill="var(--a)" {...ink} />
        <path d="M17 25 C 19 20 24 18 28 19" fill="none" stroke="var(--g)" strokeWidth="4" strokeLinecap="round" />
        <path d="M12 38 H25 L30 30 L37 46 L43 31 L48 40 H68" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 38 H25 L30 30 L37 46 L43 31 L48 40 H68" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function Book({ on }: { on: boolean }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 80 80" className="size-full overflow-visible" style={tone(on, { a: ["#F5A63A", REST], s: ["#B8650E", SHADE], p: ["#FFF6E3", REST], l: ["#F5A63A", "#CFCBDB"] })}>
      <path d="M9 26 V67 C 22 63 33 65 41 70 C 49 65 60 63 73 67 V26" fill="var(--s)" transform="translate(3 3)" />
      <path d="M7 24 V65 C 20 61 32 63 40 68 C 48 63 60 61 73 65 V24" fill="var(--a)" {...ink} />
      <path d="M40 22 C 32 16 20 15 11 18 V59 C 20 56 32 57 40 63 Z" fill="var(--p)" {...ink} />
      <path d="M40 22 C 48 16 60 15 69 18 V59 C 60 56 48 57 40 63 Z" fill="var(--p)" {...ink} />
      {[28, 36, 44].map((y) => (
        <g key={y} stroke="var(--l)" strokeWidth="3" strokeLinecap="round">
          <path d={`M17 ${y} C 23 ${y - 2} 29 ${y - 1} 34 ${y + 1}`} fill="none" />
          <path d={`M46 ${y + 1} C 51 ${y - 1} 57 ${y - 2} 63 ${y}`} fill="none" />
        </g>
      ))}
      {/* the page that turns */}
      <path className="ka-flip" d="M40 22 C 48 16 58 14 66 16 V57 C 58 55 48 57 40 63 Z" fill="var(--p)" {...ink} />
      <path className="ka-twinkle" d="M62 2 l2.2 5 5 2.2 -5 2.2 -2.2 5 -2.2 -5 -5 -2.2 5 -2.2z" fill="#FFC43D" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function Popcorn({ on }: { on: boolean }) {
  const k = (cx: number, cy: number, r: number, cls = "") => <circle key={`${cx}-${cy}`} className={cls} cx={cx} cy={cy} r={r} fill="var(--k)" {...ink} />;
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 80 80" className="size-full overflow-visible" style={tone(on, { r: ["#F0563A", REST], k: ["#FFF3C4", REST], s: ["#B8301A", SHADE], y: ["#FFC43D", SHADE] })}>
      <g className="ka-wiggle">
        {k(26, 30, 9)}
        {k(40, 24, 10)}
        {k(54, 30, 9)}
        {k(33, 33, 8)}
        {k(47, 33, 8)}
        <circle cx="38" cy="22" r="3" fill="var(--y)" />
        <path d="M19 36 H61 L55 72 H25 Z" fill="#fff" {...ink} />
        <path d="M27.5 36 L31 72 H37 L35 36 Z M45 36 L43 72 H49 L52.5 36 Z" fill="var(--r)" />
        <path d="M19 36 H61 L55 72 H25 Z" fill="none" {...ink} />
        <path d="M17 36 H63" {...ink} strokeWidth="5" />
      </g>
      {k(58, 12, 5.5, "ka-pop")}
      {k(20, 14, 4.5, "ka-pop2")}
    </svg>
  );
}

function Headphones({ on }: { on: boolean }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 80 80" className="size-full overflow-visible" style={tone(on, { a: ["#2F7BEA", REST], s: ["#1A4FA6", SHADE], c: ["#7FD3FF", REST] })}>
      <path className="ka-wave" d="M6 34 C 1 42 1 52 6 60" fill="none" {...ink} />
      <path className="ka-wave2" d="M74 34 C 79 42 79 52 74 60" fill="none" {...ink} />
      <g className="ka-bob">
        <path d="M17 48 C 17 26 27 14 40 14 C 53 14 63 26 63 48" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />
        <path d="M17 48 C 17 26 27 14 40 14 C 53 14 63 26 63 48" fill="none" stroke="var(--a)" strokeWidth="4" strokeLinecap="round" />
        <rect x="11" y="42" width="16" height="26" rx="8" fill="var(--s)" transform="translate(3 3)" />
        <rect x="53" y="42" width="16" height="26" rx="8" fill="var(--s)" transform="translate(3 3)" />
        <rect x="11" y="42" width="16" height="26" rx="8" fill="var(--a)" {...ink} />
        <rect x="53" y="42" width="16" height="26" rx="8" fill="var(--a)" {...ink} />
        <path d="M16 50 V58 M58 50 V58" stroke="var(--c)" strokeWidth="3.5" strokeLinecap="round" />
        <path className="ka-note" d="M36 40 V28 L46 25 V37" fill="none" {...ink} />
        <circle className="ka-note" cx="33.5" cy="40.5" r="3.5" fill={INK} />
        <circle className="ka-note" cx="43.5" cy="37.5" r="3.5" fill={INK} />
      </g>
    </svg>
  );
}

function Photos({ on }: { on: boolean }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 80 80" className="size-full overflow-visible" style={tone(on, { a: ["#1E9E96", REST], sky: ["#BFEDE3", "#F3F1F8"], sun: ["#FFC43D", REST], h: ["#5DAA3A", SHADE], h2: ["#1E9E96", SHADE] })}>
      <g className="ka-tilt">
        <rect x="10" y="16" width="44" height="48" rx="5" transform="rotate(-12 32 40)" fill="var(--a)" {...ink} />
        <g transform="rotate(7 44 42)">
          <rect x="25" y="14" width="44" height="54" rx="5" fill="#fff" {...ink} />
          <rect x="30" y="19" width="34" height="32" rx="3" fill="var(--sky)" {...ink} strokeWidth="2.6" />
          <circle cx="54" cy="28" r="5" fill="var(--sun)" {...ink} strokeWidth="2.4" />
          <path d="M30 45 L40 35 L47 42 L52 38 L64 47 V48 a3 3 0 0 1 -3 3 H33 a3 3 0 0 1 -3 -3z" fill="var(--h)" {...ink} strokeWidth="2.6" />
          <path d="M34 59 H52" stroke="var(--h2)" strokeWidth="3.4" strokeLinecap="round" />
        </g>
      </g>
      <path className="ka-twinkle" d="M68 4 l2.6 6 6 2.6 -6 2.6 -2.6 6 -2.6 -6 -6 -2.6 6 -2.6z" fill="#FFC43D" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path className="ka-twinkle2" d="M10 62 l1.8 4 4 1.8 -4 1.8 -1.8 4 -1.8 -4 -4 -1.8 4 -1.8z" fill="#7FD3FF" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export function KidIcon({ id, on }: { id: LibraryFilter; on: boolean }) {
  switch (id) {
    case "all":
      return <Heart on={on} />;
    case "story":
      return <Book on={on} />;
    case "video":
      return <Popcorn on={on} />;
    case "audio":
      return <Headphones on={on} />;
    case "photos":
      return <Photos on={on} />;
  }
}
