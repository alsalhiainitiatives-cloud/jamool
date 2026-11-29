/**
 * The four ways to play. A child (or a parent) picks one freely; age is only
 * a suggestion. Every number the generator and the simulation use to make a
 * run easier or harder comes from here.
 */
export type DifficultyId = "little" | "adventurer" | "hunter" | "legend";

export type Difficulty = {
  id: DifficultyId;
  name: string;
  ages: string;
  blurb: string;
  /** Starting and top running speed (m/s) in adventure levels. */
  speedStart: number;
  speedTop: number;
  /** Seconds a child gets to see and react to the next obstacle. */
  reaction: number;
  /** Distance between obstacle rows, as a range in metres at speedStart. */
  rowGap: [number, number];
  /** Lanes; the little explorer runs on two lanes in the first levels. */
  lanes: 2 | 3;
  /** Obstacle roles this mode may use. */
  roles: { low: number; high: number; block: number; gap: number; mover: number };
  /** Chance a row blocks two lanes instead of one. */
  doubleRow: number;
  /** Hearts before returning to a checkpoint (Infinity: never). */
  hearts: number;
  /** Power-up durations are multiplied by this. */
  powerTime: number;
  magnetRadius: number;
  /** Visual and sound hints above upcoming obstacles. */
  hints: boolean;
  /** Can turn on automatic jumping and sliding. */
  autoAssist: boolean;
  /** Seconds of protection after a bump. */
  bumpGrace: number;
};

export const difficulties: Difficulty[] = [
  {
    id: "little",
    name: "المستكشف الصغير",
    ages: "٤ – ٦ سنوات",
    blurb: "مساران، سرعة هادئة، عقبات كبيرة واضحة، ولا خسارة أبدًا.",
    speedStart: 7,
    speedTop: 8.6,
    reaction: 1.25,
    rowGap: [26, 36],
    lanes: 2,
    roles: { low: 5, high: 1.5, block: 4, gap: 1, mover: 0 },
    doubleRow: 0,
    hearts: Infinity,
    powerTime: 1.4,
    magnetRadius: 6,
    hints: true,
    autoAssist: true,
    bumpGrace: 2.2,
  },
  {
    id: "adventurer",
    name: "المغامر",
    ages: "٧ – ٩ سنوات",
    blurb: "ثلاثة مسارات، قفز وانزلاق، وعقبات متنوعة بسرعة معتدلة.",
    speedStart: 9,
    speedTop: 11.5,
    reaction: 0.85,
    rowGap: [18, 27],
    lanes: 3,
    roles: { low: 4, high: 3, block: 4, gap: 1.5, mover: 0 },
    doubleRow: 0.25,
    hearts: 3,
    powerTime: 1.15,
    magnetRadius: 5,
    hints: false,
    autoAssist: false,
    bumpGrace: 1.8,
  },
  {
    id: "hunter",
    name: "صائد الكنوز",
    ages: "١٠ – ١٢ سنة",
    blurb: "سرعة تزداد تدريجيًا، عقبات متحركة، وتحديات مركّبة.",
    speedStart: 11,
    speedTop: 14.5,
    reaction: 0.66,
    rowGap: [15, 23],
    lanes: 3,
    roles: { low: 4, high: 3.5, block: 4, gap: 2, mover: 1.5 },
    doubleRow: 0.45,
    hearts: 3,
    powerTime: 1,
    magnetRadius: 4.5,
    hints: false,
    autoAssist: false,
    bumpGrace: 1.6,
  },
  {
    id: "legend",
    name: "البطل الأسطوري",
    ages: "١٣ – ١٥ سنة",
    blurb: "سرعة أعلى بإنصاف، عقبات أكثر تنوعًا، وتخطيط وسرعة استجابة.",
    speedStart: 13,
    speedTop: 17.5,
    reaction: 0.52,
    rowGap: [13, 20],
    lanes: 3,
    roles: { low: 4, high: 4, block: 4, gap: 2.5, mover: 2.5 },
    doubleRow: 0.6,
    hearts: 2,
    powerTime: 0.9,
    magnetRadius: 4,
    hints: false,
    autoAssist: false,
    bumpGrace: 1.4,
  },
];

export const difficultyById = (id: DifficultyId) => difficulties.find((d) => d.id === id) ?? difficulties[1];

/**
 * Adaptive help: after repeated tries on the same level the run gets a
 * little slower and more spacious. It never goes below 75% speed and the
 * child is never told they "failed".
 */
export function adaptiveFactor(failures: number, enabled: boolean): number {
  if (!enabled) return 1;
  return Math.max(0.78, 1 - Math.max(0, failures - 1) * 0.07);
}
