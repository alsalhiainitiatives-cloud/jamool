/**
 * Colouring pages for Maha's studio. Each drawing is made of closed
 * regions a child fills with one tap, plus ink details drawn on top
 * (eyes, smiles, seeds) that never take colour. 400 × 400 units.
 */

export type Region = { id: string; d: string };
export type Drawing = {
  id: string;
  name: string;
  /** Which value this page belongs to, if any. */
  value?: string;
  regions: Region[];
  /** Ink lines drawn over the regions. */
  lines?: string[];
  /** Solid ink dots (eyes and the like): [cx, cy, r]. */
  dots?: [number, number, number][];
  /** White shines inside the eyes: [cx, cy, r]. */
  shines?: [number, number, number][];
  /** Colours used for the finished preview on the gallery card. */
  sample: Record<string, string>;
};

const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`;
const ellipse = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0 Z`;
const rect = (x: number, y: number, w: number, h: number, r = 0) =>
  r ? `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z` : `M${x} ${y} H${x + w} V${y + h} H${x} Z`;

/** A friendly face: two eyes with shines and a smile. */
const face = (cx: number, cy: number, gap = 34, r = 13) => ({
  dots: [[cx - gap, cy, r], [cx + gap, cy, r]] as [number, number, number][],
  shines: [[cx - gap - 4, cy - 4, r / 3], [cx + gap - 4, cy - 4, r / 3]] as [number, number, number][],
  smile: `M${cx - 14} ${cy + 24} Q${cx} ${cy + 40} ${cx + 14} ${cy + 24}`,
});

const strawberryFace = face(200, 240);
const starFace = face(200, 215, 30, 12);
const clockFace = face(200, 245, 30, 10);
const fishFace = { dots: [[130, 190, 9]] as [number, number, number][], shines: [[127, 187, 3]] as [number, number, number][] };

export const drawings: Drawing[] = [
  {
    id: "strawberry",
    name: "فراولة سعيدة",
    regions: [
      { id: "stem", d: "M196 118 C 192 92 198 70 212 58 L222 66 C 210 80 207 98 209 118 Z" },
      { id: "body", d: "M200 122 C 292 112 334 172 322 232 C 306 312 242 360 200 372 C 158 360 94 312 78 232 C 66 172 108 112 200 122 Z" },
      { id: "leaves", d: "M116 132 Q146 88 178 116 Q198 72 222 116 Q254 88 284 132 Q244 154 200 138 Q156 154 116 132 Z" },
    ],
    lines: [strawberryFace.smile, ...[[120, 200], [150, 300], [260, 300], [285, 205], [230, 335], [170, 335], [110, 260], [295, 260]].map(([x, y]) => `M${x} ${y} l4 10`)],
    dots: strawberryFace.dots,
    shines: strawberryFace.shines,
    sample: { stem: "#5DAA3A", body: "#F0563A", leaves: "#5DAA3A" },
  },
  {
    id: "star",
    name: "نجمة لامعة",
    regions: [
      { id: "star", d: "M200 40 L245 135 L350 150 L274 222 L292 326 L200 276 L108 326 L126 222 L50 150 L155 135 Z" },
      { id: "cheekL", d: ellipse(150, 250, 16, 10) },
      { id: "cheekR", d: ellipse(250, 250, 16, 10) },
    ],
    lines: [starFace.smile],
    dots: starFace.dots,
    shines: starFace.shines,
    sample: { star: "#FFC43D", cheekL: "#FF9FB8", cheekR: "#FF9FB8" },
  },
  {
    id: "fish",
    name: "سمكة مرحة",
    regions: [
      { id: "tail", d: "M296 200 L372 136 L360 200 L372 264 Z" },
      { id: "finTop", d: "M150 132 Q196 64 246 128 Z" },
      { id: "body", d: ellipse(190, 200, 122, 80) },
      { id: "fin", d: "M176 214 Q206 258 230 206 Z" },
      { id: "eye", d: circle(130, 190, 20) },
      { id: "bubble1", d: circle(72, 100, 16) },
      { id: "bubble2", d: circle(42, 150, 10) },
    ],
    lines: ["M84 222 Q100 232 112 222", "M240 160 Q250 200 240 240", "M270 168 Q278 200 270 232"],
    dots: fishFace.dots,
    shines: fishFace.shines,
    sample: { tail: "#F5A63A", finTop: "#F5A63A", body: "#FFC43D", fin: "#F5A63A", eye: "#fff", bubble1: "#7FD3FF", bubble2: "#7FD3FF" },
  },
  {
    id: "house",
    name: "بيتنا الجميل",
    regions: [
      { id: "sun", d: circle(340, 72, 32) },
      { id: "chimney", d: rect(252, 100, 32, 60) },
      { id: "walls", d: rect(100, 190, 200, 160) },
      { id: "roof", d: "M78 204 L200 88 L322 204 Z" },
      { id: "door", d: rect(176, 268, 48, 82, 10) },
      { id: "win1", d: rect(120, 222, 44, 44, 6) },
      { id: "win2", d: rect(236, 222, 44, 44, 6) },
      { id: "ground", d: "M14 350 Q200 326 386 350 V386 H14 Z" },
    ],
    lines: ["M142 222 V266 M120 244 H164", "M258 222 V266 M236 244 H280"],
    dots: [[214, 312, 5]],
    sample: { sun: "#FFC43D", chimney: "#A8361F", walls: "#FFE7BD", roof: "#F0563A", door: "#2F7BEA", win1: "#7FD3FF", win2: "#7FD3FF", ground: "#5DAA3A" },
  },
  {
    id: "flower",
    name: "زهرة الربيع",
    regions: [
      { id: "stem", d: "M195 214 C 192 270 196 320 194 362 H206 C 206 320 210 270 205 214 Z" },
      { id: "leafL", d: "M196 300 C 160 270 120 280 108 300 C 140 320 172 318 196 300 Z" },
      { id: "leafR", d: "M204 270 C 240 240 280 250 292 270 C 260 290 228 288 204 270 Z" },
      ...[0, 60, 120, 180, 240, 300].map((a, k) => {
        const r = (a * Math.PI) / 180;
        return { id: `petal${k}`, d: circle(Math.round(200 + Math.cos(r) * 62), Math.round(160 + Math.sin(r) * 62), 42) };
      }),
      { id: "center", d: circle(200, 160, 42) },
      { id: "pot", d: "M140 352 H260 L246 392 H154 Z" },
    ],
    dots: [[186, 152, 7], [214, 152, 7]],
    lines: ["M186 172 Q200 184 214 172"],
    sample: { stem: "#5DAA3A", leafL: "#5DAA3A", leafR: "#5DAA3A", petal0: "#E2709E", petal1: "#E2709E", petal2: "#E2709E", petal3: "#E2709E", petal4: "#E2709E", petal5: "#E2709E", center: "#FFC43D", pot: "#C98A5A" },
  },
  {
    id: "butterfly",
    name: "فراشة الحديقة",
    regions: [
      { id: "wingTL", d: "M196 190 C 150 90 60 80 64 150 C 66 196 130 212 196 196 Z" },
      { id: "wingTR", d: "M204 190 C 250 90 340 80 336 150 C 334 196 270 212 204 196 Z" },
      { id: "wingBL", d: "M196 206 C 140 214 90 250 112 300 C 140 340 186 290 196 216 Z" },
      { id: "wingBR", d: "M204 206 C 260 214 310 250 288 300 C 260 340 214 290 204 216 Z" },
      { id: "spotL", d: circle(120, 148, 20) },
      { id: "spotR", d: circle(280, 148, 20) },
      { id: "body", d: ellipse(200, 214, 16, 86) },
      { id: "head", d: circle(200, 120, 24) },
    ],
    lines: ["M190 100 Q176 64 160 58", "M210 100 Q224 64 240 58"],
    dots: [[192, 118, 4], [208, 118, 4], [158, 56, 7], [242, 56, 7]],
    sample: { wingTL: "#8D6BE8", wingTR: "#8D6BE8", wingBL: "#2F7BEA", wingBR: "#2F7BEA", spotL: "#FFC43D", spotR: "#FFC43D", body: "#26213f", head: "#26213f" },
  },
  {
    id: "clock",
    name: "ساعة النشاط",
    value: "discipline",
    regions: [
      { id: "bellL", d: circle(122, 98, 38) },
      { id: "bellR", d: circle(278, 98, 38) },
      { id: "legL", d: "M120 330 L96 372 H124 L146 336 Z" },
      { id: "legR", d: "M280 330 L304 372 H276 L254 336 Z" },
      { id: "body", d: circle(200, 222, 132) },
      { id: "face", d: circle(200, 222, 104) },
    ],
    lines: ["M200 134 V150", "M200 294 V310", "M112 222 H128", "M272 222 H288", "M200 222 V170", "M200 222 L236 198", clockFace.smile],
    dots: [...clockFace.dots, [200, 222, 8]],
    shines: clockFace.shines,
    sample: { bellL: "#FFC43D", bellR: "#FFC43D", legL: "#26213f", legR: "#26213f", body: "#3E9BC8", face: "#FFFFFF" },
  },
  {
    id: "chest",
    name: "صندوق الأمانة",
    value: "honesty",
    regions: [
      { id: "coin1", d: circle(146, 82, 22) },
      { id: "coin2", d: circle(200, 64, 24) },
      { id: "coin3", d: circle(254, 82, 22) },
      { id: "lid", d: "M86 178 Q86 104 200 104 Q314 104 314 178 Z" },
      { id: "body", d: rect(86, 178, 228, 160, 12) },
      { id: "band", d: rect(86, 172, 228, 24) },
      { id: "lock", d: rect(178, 186, 44, 54, 8) },
      { id: "gem", d: "M200 280 L222 300 L200 322 L178 300 Z" },
    ],
    lines: ["M140 104 V172", "M260 104 V172"],
    dots: [[200, 212, 6]],
    sample: { coin1: "#FFC43D", coin2: "#FFC43D", coin3: "#FFC43D", lid: "#C98A5A", body: "#A86A3A", band: "#FFC43D", lock: "#FFC43D", gem: "#3FB57F" },
  },
  {
    id: "mountain",
    name: "قمّة العزيمة",
    value: "determination",
    regions: [
      { id: "sun", d: circle(326, 80, 36) },
      { id: "mountain", d: "M30 340 L176 104 L252 226 L300 166 L374 340 Z" },
      { id: "snow", d: "M176 104 L214 166 L194 158 L178 174 L162 158 L142 166 Z" },
      { id: "flag", d: "M180 40 L240 56 L180 74 Z" },
      { id: "ground", d: "M14 340 Q200 318 386 340 V386 H14 Z" },
    ],
    lines: ["M178 104 V40"],
    sample: { sun: "#FFC43D", mountain: "#C98A5A", snow: "#FFFFFF", flag: "#F0563A", ground: "#5DAA3A" },
  },
  {
    id: "heart",
    name: "قلب متسامح",
    value: "tolerance",
    regions: [
      { id: "heart", d: "M200 290 C 120 232 80 182 110 132 C 136 92 186 102 200 144 C 214 102 264 92 290 132 C 320 182 280 232 200 290 Z" },
      { id: "handL", d: "M40 340 C 50 300 90 290 120 300 L190 330 C 196 350 180 366 160 362 L40 372 Z" },
      { id: "handR", d: "M360 340 C 350 300 310 290 280 300 L210 330 C 204 350 220 366 240 362 L360 372 Z" },
    ],
    lines: ["M126 144 Q136 124 156 122", "M60 70 l10 10 M70 70 l-10 10", "M330 60 l10 10 M340 60 l-10 10"],
    sample: { heart: "#E2709E", handL: "#FFD3A8", handR: "#FFD3A8" },
  },
  {
    id: "puzzle",
    name: "قطع التعاون",
    value: "cooperation",
    regions: [
      { id: "a", d: "M80 120 H200 V160 C 240 145 240 215 200 200 V240 H80 Z" },
      { id: "b", d: "M200 120 H320 V240 H200 V200 C 240 215 240 145 200 160 Z" },
      { id: "c", d: "M80 240 H180 C 165 280 235 280 220 240 H320 V340 H80 Z" },
      { id: "d", d: "M180 240 C 165 280 235 280 220 240 Z" },
    ],
    dots: [[130, 170, 8], [160, 170, 8], [258, 170, 8], [288, 170, 8]],
    lines: ["M130 196 Q145 208 160 196", "M258 196 Q273 208 288 196"],
    sample: { a: "#2F8C9C", b: "#FFC43D", c: "#F0563A", d: "#F0563A" },
  },
  {
    id: "palm",
    name: "نخلة الوطن",
    value: "belonging",
    regions: [
      { id: "flag", d: "M300 90 H372 V140 H300 Z" },
      { id: "trunk", d: "M186 364 C 182 300 192 232 204 176 L222 178 C 212 236 206 300 214 364 Z" },
      { id: "leaf1", d: "M212 172 C 170 128 116 136 84 168 C 136 158 178 168 212 178 Z" },
      { id: "leaf2", d: "M212 172 C 254 128 308 136 340 168 C 288 158 246 168 212 178 Z" },
      { id: "leaf3", d: "M212 170 C 196 120 150 96 112 104 C 160 120 190 146 210 176 Z" },
      { id: "leaf4", d: "M212 170 C 228 120 274 96 312 104 C 264 120 234 146 214 176 Z" },
      { id: "coco1", d: circle(200, 188, 13) },
      { id: "coco2", d: circle(226, 190, 13) },
      { id: "dune", d: "M14 360 Q120 320 220 352 Q300 330 386 356 V390 H14 Z" },
    ],
    lines: ["M300 90 V360", "M314 118 H358"],
    sample: { flag: "#1F9A5B", trunk: "#C98A5A", leaf1: "#5DAA3A", leaf2: "#5DAA3A", leaf3: "#3E8E2A", leaf4: "#3E8E2A", coco1: "#8A5A2A", coco2: "#8A5A2A", dune: "#F5C36B" },
  },
];

export const drawingById = (id: string) => drawings.find((d) => d.id === id);

/** Crayon box: bright colours a child would reach for. */
export const crayons = ["#F0563A", "#FF8A3D", "#FFC43D", "#5DAA3A", "#1F9A5B", "#7FD3FF", "#2F7BEA", "#8D6BE8", "#E2709E", "#FF9FB8", "#C98A5A", "#8A5A2A", "#FFFFFF", "#B9B4CC", "#26213f"];
