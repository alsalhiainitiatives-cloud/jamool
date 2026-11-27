import { glyphArt } from "@/data/strokes";
import { cn } from "@/lib/cn";

/**
 * A letter or numeral drawn as a friendly character, in the flat sticker
 * style of the brand references: one base colour, a flat darker shade
 * offset behind it, a light highlight stripe, and a small face.
 */
export function CartoonGlyph({ glyph, className, mood = "happy" }: { glyph: string; className?: string; mood?: "happy" | "wow" }) {
  const art = glyphArt[glyph];
  if (!art) return null;
  const { strokes, width: w, face, colors } = art;
  const k = face.scale;
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label={`${glyph}`} className={cn("block overflow-visible", className)}>
      {/* shade */}
      <g transform="translate(9 11)" fill="none" stroke={colors.shade} strokeLinecap="round" strokeLinejoin="round">
        {strokes.map((s, i) => (s.dot ? <circle key={i} cx={dotAt(s.d).x} cy={dotAt(s.d).y} r={w * 0.52} fill={colors.shade} stroke="none" /> : <path key={i} d={s.d} strokeWidth={w * (s.w ?? 1)} />))}
      </g>
      {/* body */}
      <g fill="none" stroke={colors.base} strokeLinecap="round" strokeLinejoin="round">
        {strokes.map((s, i) => (s.dot ? <circle key={i} cx={dotAt(s.d).x} cy={dotAt(s.d).y} r={w * 0.52} fill={colors.base} stroke="none" /> : <path key={i} d={s.d} strokeWidth={w * (s.w ?? 1)} />))}
      </g>
      {/* highlight */}
      <g fill="none" stroke={colors.light} strokeLinecap="round" opacity="0.85" transform={`translate(${-w * 0.2} ${-w * 0.18})`}>
        {strokes.map((s, i) =>
          s.dot ? (
            <circle key={i} cx={dotAt(s.d).x + w * 0.08} cy={dotAt(s.d).y + w * 0.06} r={w * 0.12} fill={colors.light} stroke="none" />
          ) : (
            (s.w ?? 1) < 0.6 ? null : <path key={i} d={s.d} strokeWidth={w * 0.16} pathLength={100} strokeDasharray="4 9 26 200" />
          ),
        )}
      </g>
      {/* face */}
      <g transform={`translate(${face.x} ${face.y}) scale(${k})`}>
        <ellipse cx="-17" cy="-6" rx="9" ry="11" fill="#2B2440" />
        <ellipse cx="17" cy="-6" rx="9" ry="11" fill="#2B2440" />
        <circle cx="-14" cy="-10" r="3.4" fill="#fff" />
        <circle cx="20" cy="-10" r="3.4" fill="#fff" />
        <ellipse cx="-30" cy="10" rx="7" ry="4.5" fill="#FF8FA3" opacity="0.75" />
        <ellipse cx="30" cy="10" rx="7" ry="4.5" fill="#FF8FA3" opacity="0.75" />
        {mood === "wow" ? <ellipse cx="0" cy="14" rx="7" ry="8" fill="#2B2440" /> : <path d="M -10 10 Q 0 22 10 10" fill="none" stroke="#2B2440" strokeWidth="4.5" strokeLinecap="round" />}
      </g>
    </svg>
  );
}

/** Centre of a dot stroke ("M x y L x y"). */
export function dotAt(d: string) {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  return { x: n[0], y: n[1] };
}
