/**
 * Hand-drawn writing paths for the pilot letters and numbers, in a 400×400
 * box. Each stroke is listed in the order a child writes it, and each path
 * runs in the writing direction (Arabic letters start on the right).
 * A "dot" stroke is a tap target (the dot of ب, the hamza of أ is a stroke).
 *
 * The same paths drive both the cartoon character (drawn thick, with a face)
 * and the guided tracing board (road + arrows + animated demo).
 */

/** `w` scales the body width for this stroke (the hamza is thinner). */
export type Stroke = { d: string; dot?: boolean; w?: number };

export type GlyphArt = {
  strokes: Stroke[];
  /** Body thickness of the cartoon letter. */
  width: number;
  /** Where the face sits (centre between the eyes), and its scale. */
  face: { x: number; y: number; scale: number };
  /** Flat palette in the style of the reference stickers. */
  colors: { base: string; shade: string; light: string };
};

export const glyphArt: Record<string, GlyphArt> = {
  /* أ: one long stroke down, then the small hamza above it (with a gap). */
  "أ": {
    strokes: [
      { d: "M 206 150 C 204 210, 202 270, 200 336" },
      { d: "M 234 76 C 220 60, 190 66, 200 86 C 206 96, 222 96, 238 90 L 186 110", w: 0.34 },
    ],
    width: 70,
    face: { x: 203, y: 244, scale: 0.95 },
    colors: { base: "#F5A63A", shade: "#D9822A", light: "#FFD58A" },
  },
  /* ب: from the right tooth, down and along the base, up at the left; then the dot. */
  "ب": {
    strokes: [
      { d: "M 318 176 C 322 236, 304 262, 254 262 L 148 262 C 102 262, 80 244, 84 196" },
      { d: "M 200 350 L 201 350", dot: true },
    ],
    width: 60,
    face: { x: 204, y: 258, scale: 0.85 },
    colors: { base: "#5B8DEF", shade: "#3E6FD0", light: "#A9C6FF" },
  },
  /* ١: one stroke from the top down. */
  "١": {
    strokes: [{ d: "M 186 92 C 192 170, 198 250, 206 326" }],
    width: 62,
    face: { x: 198, y: 220, scale: 0.85 },
    colors: { base: "#E85D9C", shade: "#C43F7E", light: "#FFB3D4" },
  },
  /* ٢: the little cup at the top (right to left), then the long stem down. */
  "٢": {
    strokes: [{ d: "M 266 92 C 266 142, 212 150, 202 112 C 196 92, 170 84, 148 96 C 152 172, 158 250, 166 330" }],
    width: 56,
    face: { x: 160, y: 236, scale: 0.78 },
    colors: { base: "#6CB044", shade: "#4E8F2C", light: "#B9E28E" },
  },
};
