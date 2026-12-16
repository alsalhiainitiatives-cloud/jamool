import type { CSSProperties } from "react";
import { KidIcon } from "@/components/jamool/KidIcons";

/**
 * The app's icon language is the one used in "Jamool's world": a thick ink
 * outline, a soft offset shade, white when resting and full colour when
 * chosen. These extend that set (home, letters, games, painting, values,
 * Quran, Zizou, trophy) in exactly the same hand.
 */
const INK = "#26213f";
const o = { stroke: INK, strokeWidth: 3.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const REST = "#FFFFFF";
const SHADE = "#E3E0EC";
type Vars = CSSProperties & Record<`--${string}`, string>;
const tone = (on: boolean, c: Record<string, [string, string]>): Vars =>
  Object.fromEntries(Object.entries(c).map(([k, [a, r]]) => [`--${k}`, on ? a : r])) as Vars;

function Svg({ on, c, children }: { on: boolean; c: Record<string, [string, string]>; children: React.ReactNode }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 80 80" style={{ width: "100%", height: "100%", overflow: "visible", ...tone(on, c) }}>
      {children}
    </svg>
  );
}
const Spark = ({ x, y, s = 1, cls = "ka-twinkle" }: { x: number; y: number; s?: number; cls?: string }) => (
  <path className={cls} transform={`translate(${x} ${y}) scale(${s})`} d="M0 -7 l2.2 4.8 4.8 2.2 -4.8 2.2 -2.2 4.8 -2.2 -4.8 -4.8 -2.2 4.8 -2.2z" fill="#FFC43D" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
);

function Home({ on }: { on: boolean }) {
  return (
    <Svg on={on} c={{ r: ["#F0563A", REST], b: ["#FFC43D", REST], d: ["#2F7BEA", REST], s: ["#B8860B", SHADE] }}>
      <path d="M16 38 V66 a4 4 0 0 0 4 4 H60 a4 4 0 0 0 4 -4 V38" fill="var(--s)" transform="translate(3 3)" />
      <path d="M16 38 V66 a4 4 0 0 0 4 4 H60 a4 4 0 0 0 4 -4 V38" fill="var(--b)" {...o} />
      <path d="M33 70 V55 a7 7 0 0 1 14 0 V70" fill="var(--d)" {...o} />
      <path d="M7 41 L40 12 L73 41 a3 3 0 0 1 -4 4.4 L40 20 L11 45.4 a3 3 0 0 1 -4 -4.4z" fill="var(--r)" {...o} />
      <Spark x={66} y={10} />
    </Svg>
  );
}

function Letters({ on }: { on: boolean }) {
  const t = { fontFamily: "var(--font-platform), sans-serif", fontWeight: 900, textAnchor: "middle" as const, fill: INK };
  return (
    <Svg on={on} c={{ a: ["#8D6BE8", REST], b: ["#FFC43D", REST], c: ["#2F7BEA", REST] }}>
      <g className="ka-tilt">
        <rect x="6" y="30" width="36" height="36" rx="9" transform="rotate(-10 24 48)" fill="var(--a)" {...o} />
        <text x="24" y="59" fontSize="26" transform="rotate(-10 24 48)" {...t}>ب</text>
        <rect x="36" y="22" width="38" height="38" rx="9" transform="rotate(8 55 41)" fill="var(--b)" {...o} />
        <text x="55" y="52" fontSize="30" transform="rotate(8 55 41)" {...t}>أ</text>
        <rect x="28" y="50" width="30" height="26" rx="8" fill="var(--c)" {...o} />
        <text x="43" y="70" fontSize="21" {...t}>1</text>
      </g>
      <Spark x={14} y={16} s={0.8} cls="ka-twinkle2" />
    </Svg>
  );
}

function Game({ on }: { on: boolean }) {
  const body = "M14 36 C 19 26 28 24 34 26 H46 C 52 24 61 26 66 36 L72 56 C 74 65 66 69 60 63 L54 55 H26 L20 63 C 14 69 6 65 8 56 Z";
  return (
    <Svg on={on} c={{ a: ["#2F7BEA", REST], s: ["#1A4FA6", SHADE], r: ["#F0563A", REST], y: ["#FFC43D", REST] }}>
      <g className="ka-wiggle">
        <path d={body} fill="var(--s)" transform="translate(3 3)" />
        <path d={body} fill="var(--a)" {...o} />
        <path d="M27 34 V46 M21 40 H33" stroke={INK} strokeWidth="9" strokeLinecap="round" />
        <path d="M27 34 V46 M21 40 H33" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <circle cx="55" cy="36" r="4.4" fill="var(--r)" {...o} strokeWidth="2.6" />
        <circle cx="63" cy="43" r="4.4" fill="var(--y)" {...o} strokeWidth="2.6" />
      </g>
      <Spark x={64} y={12} />
    </Svg>
  );
}

function Palette({ on }: { on: boolean }) {
  const d = "M40 10 C 20 10 8 24 8 40 C 8 58 22 70 38 70 C 46 70 48 64 44 59 C 40 54 44 48 50 48 H60 C 69 48 74 42 72 34 C 69 20 56 10 40 10Z";
  return (
    <Svg on={on} c={{ a: ["#FFB020", REST], s: ["#C97F00", SHADE], r: ["#F0563A", REST], b: ["#2F7BEA", REST], g: ["#5DAA3A", REST] }}>
      <g className="ka-wiggle">
        <path d={d} fill="var(--s)" transform="translate(3 3)" />
        <path d={d} fill="var(--a)" {...o} />
        <circle cx="23" cy="38" r="5" fill="var(--r)" {...o} strokeWidth="2.6" />
        <circle cx="34" cy="25" r="5" fill="var(--b)" {...o} strokeWidth="2.6" />
        <circle cx="50" cy="24" r="5" fill="var(--g)" {...o} strokeWidth="2.6" />
        <circle cx="30" cy="57" r="5" fill="#fff" {...o} strokeWidth="2.6" />
        <path d="M52 66 L74 28" stroke={INK} strokeWidth="10" strokeLinecap="round" />
        <path d="M52 66 L74 28" stroke="var(--r)" strokeWidth="4.4" strokeLinecap="round" />
      </g>
    </Svg>
  );
}

function Tree({ on }: { on: boolean }) {
  const cs = [[40, 26, 16], [24, 40, 13], [56, 40, 13]] as const;
  return (
    <Svg on={on} c={{ a: ["#5DAA3A", REST], t: ["#B9722E", REST], h: ["#FF9A80", REST] }}>
      <g className="ka-bob">
        <path d="M34 72 V52 C 34 47 36 45 40 45 C 44 45 46 47 46 52 V72 Z" fill="var(--t)" {...o} />
        {cs.map(([x, y, r]) => <circle key={`o${x}`} cx={x} cy={y} r={r} fill={INK} stroke={INK} strokeWidth="7" />)}
        {cs.map(([x, y, r]) => <circle key={`f${x}`} cx={x} cy={y} r={r} fill="var(--a)" />)}
        <path d="M40 40 C 33 35 33 29 37 28 C 39 27.5 40 29 40 30 C 40 29 41 27.5 43 28 C 47 29 47 35 40 40z" fill="var(--h)" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M14 72 H66" {...o} />
      </g>
    </Svg>
  );
}

function Quran({ on }: { on: boolean }) {
  return (
    <Svg on={on} c={{ a: ["#1E9E96", REST], s: ["#0F6A64", SHADE], p: ["#FFF6E3", REST] }}>
      <path d="M9 26 V67 C 22 63 33 65 41 70 C 49 65 60 63 73 67 V26" fill="var(--s)" transform="translate(3 3)" />
      <path d="M7 24 V65 C 20 61 32 63 40 68 C 48 63 60 61 73 65 V24" fill="var(--a)" {...o} />
      <path d="M40 22 C 32 16 20 15 11 18 V59 C 20 56 32 57 40 63 Z" fill="var(--p)" {...o} />
      <path d="M40 22 C 48 16 60 15 69 18 V59 C 60 56 48 57 40 63 Z" fill="var(--p)" {...o} />
      <path d="M58 28 a8.5 8.5 0 1 0 6 14 a6.6 6.6 0 1 1 -6 -14z" fill="#FFC43D" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M18 30 H32 M18 38 H32 M18 46 H28" stroke="#CFCBDB" strokeWidth="3" strokeLinecap="round" />
      <Spark x={66} y={8} cls="ka-twinkle" />
    </Svg>
  );
}

function Robot({ on }: { on: boolean }) {
  return (
    <Svg on={on} c={{ a: ["#18A7C9", REST], s: ["#0B6C85", SHADE], y: ["#FFC43D", REST], e: ["#7FF0FF", "#CFCBDB"] }}>
      <g className="ka-bob">
        <path d="M40 25 V13" {...o} />
        <circle cx="40" cy="10" r="5" fill="var(--y)" {...o} strokeWidth="2.8" />
        <rect x="16" y="25" width="48" height="40" rx="15" fill="var(--s)" transform="translate(3 3)" />
        <rect x="9" y="38" width="8" height="15" rx="4" fill="var(--a)" {...o} />
        <rect x="63" y="38" width="8" height="15" rx="4" fill="var(--a)" {...o} />
        <rect x="16" y="25" width="48" height="40" rx="15" fill="var(--a)" {...o} />
        <rect x="23" y="32" width="34" height="26" rx="10" fill={INK} />
        <path d="M30 46 q4 -7 8 0 M42 46 q4 -7 8 0" fill="none" stroke="var(--e)" strokeWidth="3.4" strokeLinecap="round" />
      </g>
      <Spark x={68} y={14} s={0.8} />
    </Svg>
  );
}

function Trophy({ on }: { on: boolean }) {
  const cup = "M24 14 H56 V34 C 56 46 48 53 40 53 C 32 53 24 46 24 34Z";
  return (
    <Svg on={on} c={{ a: ["#FFC43D", REST], s: ["#B8860B", SHADE], r: ["#F0563A", REST] }}>
      <path d="M24 20 H14 C 14 35 20 40 26 40 M56 20 H66 C 66 35 60 40 54 40" fill="none" {...o} />
      <path d={cup} fill="var(--s)" transform="translate(3 3)" />
      <path d={cup} fill="var(--a)" {...o} />
      <path d="M40 53 V61" {...o} />
      <rect x="27" y="61" width="26" height="9" rx="3.5" fill="var(--r)" {...o} />
      <path d="M40 21 l3.2 6.4 7 1 -5 5 1.2 7 -6.4 -3.3 -6.4 3.3 1.2 -7 -5 -5 7 -1z" fill="#fff" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
    </Svg>
  );
}

function Star({ on }: { on: boolean }) {
  const d = "M40 8 l9.4 19 21 3 -15.2 14.8 3.6 21 L40 56 21.2 65.8l3.6 -21L9.6 30l21 -3z";
  return (
    <Svg on={on} c={{ a: ["#FFC43D", REST], s: ["#B8860B", SHADE] }}>
      <g className="ka-beat">
        <path d={d} fill="var(--s)" transform="translate(3 3)" />
        <path d={d} fill="var(--a)" {...o} />
        <path d="M30 26 l4 -6" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity=".8" />
      </g>
    </Svg>
  );
}

const own = { home: Home, letters: Letters, game: Game, palette: Palette, tree: Tree, quran: Quran, robot: Robot, trophy: Trophy, star: Star } as const;
const kid = { heart: "all", book: "story", popcorn: "video", headphones: "audio", photos: "photos" } as const;
export type KIconId = keyof typeof own | keyof typeof kid;

/** One icon of the family. `on` = full colour (chosen); otherwise white with ink outline. */
export function KI({ id, on = true, size = 48, anim = false }: { id: KIconId; on?: boolean; size?: number; anim?: boolean }) {
  const inner = id in kid ? <KidIcon id={kid[id as keyof typeof kid]} on={on} /> : (() => {
    const C = own[id as keyof typeof own];
    return <C on={on} />;
  })();
  return (
    <span className="kid-tab k-ki" data-on={anim && on ? "true" : "false"} style={{ width: size, height: size }} aria-hidden>
      {inner}
    </span>
  );
}
