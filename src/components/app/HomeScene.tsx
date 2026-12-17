import type { CSSProperties } from "react";

/** Time-of-day palettes for the painted sky. */
export type Tod = "day" | "dusk" | "night";
export const todOf = (h: number): Tod => (h >= 5 && h < 17 ? "day" : h < 20 && h >= 17 ? "dusk" : "night");

const SKY: Record<Tod, { a: string; b: string; orb: string; glow: string }> = {
  day: { a: "#7fd3ff", b: "#e9f9ff", orb: "#fff2a8", glow: "#ffe777" },
  dusk: { a: "#7f7bde", b: "#ffd3a6", orb: "#fff0c9", glow: "#ffb36b" },
  night: { a: "#222c6b", b: "#5a62b8", orb: "#fffbe3", glow: "#c9d2ff" },
};

export function Tree({ x, y, s = 1, a = "#ff9d6c", b = "#ffc58a", flip }: { x: number; y: number; s?: number; a?: string; b?: string; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx="0" cy="2" rx="22" ry="5" fill="#000" opacity="0.08" />
      <rect x="-3" y="-34" width="6" height="36" rx="3" fill="#a76b45" />
      <path d="M0 -20 L-9 -30 M0 -26 L9 -38" stroke="#a76b45" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M0 -92 C 24 -88 30 -58 24 -38 C 20 -26 -20 -26 -24 -38 C -30 -58 -24 -88 0 -92z" fill={a} />
      <path d="M0 -92 C 12 -88 16 -62 11 -42 C 8 -34 2 -30 0 -30 C -4 -52 -4 -76 0 -92z" fill={b} opacity="0.55" />
    </g>
  );
}
export function Bush({ x, y, s = 1, c = "#5cbf55" }: { x: number; y: number; s?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-18 0 C-22 -16 -8 -26 0 -14 C 4 -30 22 -24 18 0z" fill={c} />
      <path d="M0 -14 C-2 -8 -2 -4 0 0" stroke="#3f9a47" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </g>
  );
}

/** The painted backdrop of the home screen: sky, sun, clouds, birds, three layers of hills and trees. */
export function HomeScene({ tod }: { tod: Tod }) {
  const k = SKY[tod];
  const night = tod === "night";
  return (
    <div className={`k-scene ${tod}`} aria-hidden style={{ ["--sky" as string]: k.b } as CSSProperties}>
      <svg viewBox="0 0 390 440" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={k.a} /><stop offset="1" stopColor={k.b} /></linearGradient>
          <radialGradient id="hs-glow"><stop offset="0" stopColor={k.glow} stopOpacity="0.85" /><stop offset="1" stopColor={k.glow} stopOpacity="0" /></radialGradient>
          <linearGradient id="hs-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={night ? "#6f7fc9" : "#b9e5d6"} /><stop offset="1" stopColor={night ? "#4f5fae" : "#a4dccb"} /></linearGradient>
          <linearGradient id="hs-mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={night ? "#4aa07c" : "#8ed87a"} /><stop offset="1" stopColor={night ? "#3d8c6c" : "#78cf6a"} /></linearGradient>
          <linearGradient id="hs-near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={night ? "#3f9a6c" : "#a6dc6c"} /><stop offset="1" stopColor={night ? "#3a8d68" : "#9fd86a"} /></linearGradient>
        </defs>
        <rect width="390" height="440" fill="url(#hs-sky)" />
        {night && [[40, 60], [120, 30], [210, 80], [300, 40], [350, 110], [70, 130], [260, 140]].map(([x, y], i) => <circle key={i} className="tw" style={{ animationDelay: `${i * 0.4}s` }} cx={x} cy={y} r={1.8} fill="#fff" />)}
        <circle cx="296" cy="88" r="92" fill="url(#hs-glow)" />
        <circle cx="296" cy="88" r={night ? 26 : 34} fill={k.orb} />
        {night && <circle cx="306" cy="80" r="24" fill={k.a} opacity="0.9" />}
        {/* far hills + mountains */}
        <path d="M0 250 L70 190 L120 235 L190 170 L265 240 L330 200 L390 245 V440 H0z" fill={night ? "#6a74bf" : "#cfe8ff"} opacity="0.75" />
        <path d="M0 270 C 60 232 120 232 180 262 C 240 290 320 236 390 258 V440 H0z" fill="url(#hs-far)" />
        <Tree x={36} y={282} s={0.8} a="#f6a97a" b="#ffd09a" />
        <Tree x={338} y={276} s={0.7} a="#ffd36a" b="#ffe9a0" flip />
        <path d="M0 316 C 70 284 150 296 214 318 C 280 340 340 296 390 306 V440 H0z" fill="url(#hs-mid)" />
        <Tree x={64} y={332} s={1.05} a="#ff8f78" b="#ffb59a" />
        <Tree x={104} y={338} s={0.8} a="#ffcf63" b="#ffe59a" flip />
        <Tree x={330} y={338} s={1.1} a="#ff9d6c" b="#ffc58a" />
        <Bush x={146} y={334} s={0.9} />
        <Bush x={268} y={346} s={0.8} c="#4db255" />
        <path d="M0 372 C 90 346 190 352 260 372 C 320 388 360 366 390 370 V440 H0z" fill="url(#hs-near)" />
        <Bush x={22} y={384} s={1.2} />
        <Bush x={370} y={388} s={1.1} c="#4db255" />
        {/* birds */}
        <g className="birds" fill="none" stroke={night ? "#dfe4ff" : "#4d6a9a"} strokeWidth="2.2" strokeLinecap="round">
          <path d="M52 110 q8 -9 16 0 q8 -9 16 0" />
          <path d="M104 142 q6 -7 12 0 q6 -7 12 0" />
        </g>
      </svg>
      <i className="cl c1" />
      <i className="cl c2" />
      <i className="cl c3" />
    </div>
  );
}
