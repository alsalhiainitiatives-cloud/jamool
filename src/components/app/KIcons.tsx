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
  const petals = [-90, -18, 54, 126, 198].map((d) => [40 + 13 * Math.cos((d * Math.PI) / 180), 30 + 13 * Math.sin((d * Math.PI) / 180)] as const);
  return (
    <Svg on={on} c={{ p: ["#FF7FA6", REST], c: ["#FFC43D", REST], g: ["#5DAA3A", REST], m: ["#B9722E", SHADE] }}>
      <path d="M13 71 C 22 62 58 62 67 71 Z" fill="var(--m)" {...o} />
      <path d="M40 66 V42" stroke={INK} strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M40 66 V42" stroke="var(--g)" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <path d="M40 60 C 28 60 22 54 22 46 C 32 46 39 51 40 60Z" fill="var(--g)" {...o} />
      <path d="M40 54 C 52 54 58 48 58 40 C 48 40 41 45 40 54Z" fill="var(--g)" {...o} />
      <g className="ka-bob">
        {petals.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="10" fill="var(--p)" {...o} strokeWidth="3" />)}
        <circle cx="40" cy="30" r="8.5" fill="var(--c)" {...o} strokeWidth="3" />
        <path d="M40 34 C 35 31 35 27 38 26.6 C 39.4 26.4 40 27.4 40 28 C 40 27.4 40.6 26.4 42 26.6 C 45 27 45 31 40 34z" fill="#fff" opacity="0.9" />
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


const tx = { fontFamily: "var(--font-platform), sans-serif", fontWeight: 900, textAnchor: "middle" as const, fill: INK };

function Numbers({ on }: { on: boolean }) {
  return (
    <Svg on={on} c={{ a: ["#F0563A", REST], b: ["#FFC43D", REST], c: ["#1E9E96", REST] }}>
      <g className="ka-tilt">
        <rect x="6" y="30" width="36" height="36" rx="9" transform="rotate(-10 24 48)" fill="var(--a)" {...o} />
        <text x="24" y="60" fontSize="28" transform="rotate(-10 24 48)" {...tx}>٣</text>
        <rect x="36" y="22" width="38" height="38" rx="9" transform="rotate(8 55 41)" fill="var(--b)" {...o} />
        <text x="55" y="53" fontSize="32" transform="rotate(8 55 41)" {...tx}>٢</text>
        <rect x="28" y="50" width="30" height="26" rx="8" fill="var(--c)" {...o} />
        <text x="43" y="71" fontSize="22" {...tx}>١</text>
      </g>
      <Spark x={14} y={16} s={0.8} cls="ka-twinkle2" />
    </Svg>
  );
}

function Mic({ on }: { on: boolean }) {
  return (
    <Svg on={on} c={{ a: ["#8D6BE8", REST], s: ["#5A3BB8", SHADE], y: ["#FFC43D", REST] }}>
      <g className="ka-bob">
        <rect x="28" y="8" width="24" height="40" rx="12" fill="var(--s)" transform="translate(3 3)" />
        <path d="M18 36 a22 22 0 0 0 44 0" fill="none" {...o} />
        <path d="M40 58 V68 M28 69 H52" fill="none" {...o} />
        <rect x="28" y="8" width="24" height="40" rx="12" fill="var(--a)" {...o} />
        <path d="M28 22 H36 M28 30 H36" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".85" />
      </g>
      <path className="ka-wave" d="M66 20 q6 8 0 16" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path className="ka-wave2" d="M72 14 q10 14 0 28" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <Spark x={12} y={14} s={0.8} />
    </Svg>
  );
}

function Brush({ on }: { on: boolean }) {
  return (
    <Svg on={on} c={{ a: ["#F0563A", REST], y: ["#FFC43D", REST], g: ["#B9B4CC", SHADE], b: ["#2F7BEA", REST] }}>
      <g className="ka-wiggle">
        <g transform="rotate(38 40 40)">
          <rect x="34" y="6" width="12" height="36" rx="6" fill="var(--y)" {...o} />
          <rect x="32.5" y="40" width="15" height="9" rx="2.5" fill="var(--g)" {...o} />
          <path d="M33 49 H47 C47 62 42 69 40 72 C38 69 33 62 33 49Z" fill="var(--a)" {...o} />
        </g>
      </g>
      <path d="M10 64 c0 -7 9 -9 12 -4 c4 2 4 10 -3 10 c-6 3 -9 -1 -9 -6z" fill="var(--b)" {...o} strokeWidth="3" />
      <Spark x={64} y={12} s={0.8} />
    </Svg>
  );
}

function Easel({ on }: { on: boolean }) {
  return (
    <Svg on={on} c={{ a: ["#FFFFFF", REST], y: ["#FFC43D", REST], g: ["#5DAA3A", REST], b: ["#7FD3FF", REST], w: ["#C98A5A", SHADE] }}>
      <path d="M40 48 L20 72 M40 48 L60 72 M40 48 V72" fill="none" {...o} stroke="var(--w)" strokeWidth="5" />
      <path d="M40 48 L20 72 M40 48 L60 72 M40 48 V72" fill="none" {...o} strokeWidth="1" opacity="0" />
      <rect x="12" y="8" width="56" height="42" rx="6" fill="var(--w)" transform="translate(3 3)" />
      <rect x="12" y="8" width="56" height="42" rx="6" fill="var(--b)" {...o} />
      <circle cx="54" cy="20" r="6" fill="var(--y)" {...o} strokeWidth="2.6" />
      <path d="M13 46 L29 28 L41 40 L49 33 L67 46 V47 a3 3 0 0 1 -3 3 H16 a3 3 0 0 1 -3 -3z" fill="var(--g)" {...o} strokeWidth="2.8" />
      <Spark x={66} y={8} s={0.8} />
    </Svg>
  );
}

function Wand({ on }: { on: boolean }) {
  return (
    <Svg on={on} c={{ y: ["#FFC43D", REST], k: ["#FF7FA6", REST], m: ["#B9B4CC", SHADE], w: ["#FFF1D0", REST] }}>
      <g transform="rotate(40 42 44)">
        <rect x="35" y="22" width="14" height="38" rx="2.5" fill="var(--y)" {...o} />
        <path d="M35 60 H49 L42 74 Z" fill="var(--w)" {...o} />
        <path d="M39.5 69 H44.5 L42 74 Z" fill={INK} />
        <rect x="35" y="15" width="14" height="7" fill="var(--m)" {...o} />
        <path d="M35 15 V11 a3.5 3.5 0 0 1 3.5 -3.5 h7 a3.5 3.5 0 0 1 3.5 3.5 V15" fill="var(--k)" {...o} />
        <path d="M42 28 V56" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.7" />
      </g>
      <g className="ka-beat" style={{ transformOrigin: "20px 22px" }}><Spark x={20} y={22} s={1.7} /></g>
      <Spark x={64} y={18} s={0.9} cls="ka-twinkle2" />
      <Spark x={10} y={50} s={0.7} />
    </Svg>
  );
}

function Shield({ on }: { on: boolean }) {
  const d = "M40 8 L66 18 V40 C66 56 54 66 40 72 C26 66 14 56 14 40 V18Z";
  return (
    <Svg on={on} c={{ a: ["#2F7BEA", REST], s: ["#1A4FA6", SHADE], g: ["#5DAA3A", REST] }}>
      <g className="ka-beat" style={{ transformOrigin: "40px 40px" }}>
        <path d={d} fill="var(--s)" transform="translate(3 3)" />
        <path d={d} fill="var(--a)" {...o} />
        <path d="M27 41 l9 9 l17 -19" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M27 41 l9 9 l17 -19" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Svg>
  );
}

function Puzzle({ on }: { on: boolean }) {
  const d = "M16 24 H34 a6 6 0 1 1 12 0 H64 V42 a6 6 0 1 0 0 12 V68 H46 a6 6 0 1 0 -12 0 H16 V54 a6 6 0 1 1 0 -12Z";
  return (
    <Svg on={on} c={{ a: ["#8D6BE8", REST], s: ["#5A3BB8", SHADE] }}>
      <g className="ka-tilt">
        <path d={d} fill="var(--s)" transform="translate(3 3)" />
        <path d={d} fill="var(--a)" {...o} />
        <path d="M24 32 H32" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity=".8" />
      </g>
      <Spark x={66} y={12} s={0.8} />
    </Svg>
  );
}

function Smile({ on }: { on: boolean }) {
  return (
    <Svg on={on} c={{ a: ["#FFC43D", REST], s: ["#B8860B", SHADE], r: ["#FF9FB8", REST] }}>
      <g className="ka-wiggle">
        <circle cx="40" cy="40" r="28" fill="var(--s)" transform="translate(3 3)" />
        <circle cx="40" cy="40" r="28" fill="var(--a)" {...o} />
        <circle cx="30" cy="34" r="3.6" fill={INK} />
        <circle cx="50" cy="34" r="3.6" fill={INK} />
        <path d="M27 46 q13 14 26 0" fill="none" {...o} />
        <circle cx="23" cy="45" r="4.4" fill="var(--r)" opacity=".9" />
        <circle cx="57" cy="45" r="4.4" fill="var(--r)" opacity=".9" />
      </g>
      <Spark x={68} y={12} s={0.8} />
    </Svg>
  );
}

function Gift({ on }: { on: boolean }) {
  return (
    <Svg on={on} c={{ a: ["#F0563A", REST], r: ["#2F7BEA", REST], y: ["#FFC43D", REST], s: ["#B8301A", SHADE] }}>
      <g className="ka-bob">
        <path d="M40 28 C28 8 12 14 22 25 Z" fill="var(--y)" {...o} />
        <path d="M40 28 C52 8 68 14 58 25 Z" fill="var(--y)" {...o} />
        <rect x="14" y="36" width="52" height="34" rx="5" fill="var(--s)" transform="translate(3 3)" />
        <rect x="14" y="36" width="52" height="34" rx="5" fill="var(--a)" {...o} />
        <rect x="9" y="26" width="62" height="13" rx="4" fill="var(--r)" {...o} />
        <path d="M40 26 V70" {...o} stroke="var(--y)" strokeWidth="8" />
        <path d="M40 26 V70" fill="none" stroke={INK} strokeWidth="1.2" opacity="0" />
      </g>
      <Spark x={68} y={12} s={0.8} />
    </Svg>
  );
}

function Bulb({ on }: { on: boolean }) {
  const d = "M40 9 C24 9 16 21 16 32 C16 41 22 45 26 51 V56 H54 V51 C58 45 64 41 64 32 C64 21 56 9 40 9Z";
  return (
    <Svg on={on} c={{ a: ["#FFC43D", REST], s: ["#B8860B", SHADE], g: ["#B9B4CC", SHADE] }}>
      <g className="ka-beat" style={{ transformOrigin: "40px 32px" }}>
        <path d={d} fill="var(--s)" transform="translate(3 3)" />
        <path d={d} fill="var(--a)" {...o} />
        <path d="M33 44 L36 34 L40 40 L44 34 L47 44" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M26 24 q3 -8 10 -10" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" fill="none" opacity=".85" />
      </g>
      <rect x="28" y="56" width="24" height="8" rx="3.5" fill="var(--g)" {...o} />
      <rect x="32" y="64" width="16" height="7" rx="3.5" fill="var(--g)" {...o} />
      <Spark x={68} y={14} s={0.8} />
      <Spark x={12} y={20} s={0.7} cls="ka-twinkle2" />
    </Svg>
  );
}

function Friends({ on }: { on: boolean }) {
  return (
    <Svg on={on} c={{ a: ["#FFC43D", REST], b: ["#7FD3FF", REST], r: ["#FF9FB8", REST] }}>
      <g className="ka-wiggle">
        <circle cx="29" cy="42" r="19" fill="var(--b)" {...o} />
        <circle cx="52" cy="38" r="19" fill="var(--a)" {...o} />
        <circle cx="23" cy="38" r="2.8" fill={INK} />
        <circle cx="35" cy="38" r="2.8" fill={INK} />
        <path d="M22 48 q7 8 14 0" fill="none" {...o} strokeWidth="3" />
        <circle cx="46" cy="34" r="2.8" fill={INK} />
        <circle cx="58" cy="34" r="2.8" fill={INK} />
        <path d="M45 44 q7 8 14 0" fill="none" {...o} strokeWidth="3" />
      </g>
      <Spark x={66} y={10} s={0.8} />
    </Svg>
  );
}

function Compass({ on }: { on: boolean }) {
  return (
    <Svg on={on} c={{ a: ["#1E9E96", REST], s: ["#0F6A64", SHADE], r: ["#F0563A", REST], w: ["#FFF6E3", REST] }}>
      <circle cx="40" cy="40" r="29" fill="var(--s)" transform="translate(3 3)" />
      <circle cx="40" cy="40" r="29" fill="var(--a)" {...o} />
      <circle cx="40" cy="40" r="20" fill="var(--w)" {...o} strokeWidth="2.8" />
      <g className="ka-wiggle" style={{ transformOrigin: "40px 40px" }}>
        <g transform="rotate(40 40 40)">
          <path d="M40 22 L46 40 H34Z" fill="var(--r)" {...o} strokeWidth="2.6" />
          <path d="M40 58 L46 40 H34Z" fill="#fff" {...o} strokeWidth="2.6" />
        </g>
      </g>
      <circle cx="40" cy="40" r="2.6" fill={INK} />
      <Spark x={68} y={10} s={0.8} />
    </Svg>
  );
}


function Search({ on }: { on: boolean }) {
  return (
    <Svg on={on} c={{ a: ["#7FD3FF", REST], s: ["#2F7BEA", SHADE], y: ["#FFC43D", REST] }}>
      <g className="ka-wiggle" style={{ transformOrigin: "34px 34px" }}>
        <path d="M50 50 L68 68" stroke={INK} strokeWidth="13" strokeLinecap="round" />
        <path d="M50 50 L68 68" stroke="var(--y)" strokeWidth="6" strokeLinecap="round" />
        <circle cx="34" cy="34" r="22" fill="var(--s)" transform="translate(3 3)" />
        <circle cx="34" cy="34" r="22" fill="var(--a)" {...o} />
        <path d="M23 30 q3 -9 12 -10" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" fill="none" opacity=".9" />
      </g>
    </Svg>
  );
}

function Bell({ on }: { on: boolean }) {
  const d = "M40 10 C26 10 20 21 20 33 V44 L12 56 H68 L60 44 V33 C60 21 54 10 40 10Z";
  return (
    <Svg on={on} c={{ a: ["#FFC43D", REST], s: ["#B8860B", SHADE], r: ["#F0563A", REST] }}>
      <g className="ka-wiggle" style={{ transformOrigin: "40px 10px" }}>
        <path d={d} fill="var(--s)" transform="translate(3 3)" />
        <path d={d} fill="var(--a)" {...o} />
        <path d="M32 62 a8 8 0 0 0 16 0" fill="var(--r)" {...o} />
        <path d="M28 24 q2 -7 9 -9" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" fill="none" opacity=".85" />
      </g>
    </Svg>
  );
}

const own = { home: Home, letters: Letters, game: Game, palette: Palette, tree: Tree, quran: Quran, robot: Robot, trophy: Trophy, star: Star, numbers: Numbers, mic: Mic, brush: Brush, easel: Easel, wand: Wand, shield: Shield, puzzle: Puzzle, smile: Smile, gift: Gift, bulb: Bulb, friends: Friends, compass: Compass, search: Search, bell: Bell } as const;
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
