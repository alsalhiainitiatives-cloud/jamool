/**
 * Fifty hand-tuned levels: ten per world. Each row of the table sets the
 * level's length, how busy it is, what it introduces, its third-star mission
 * and which power-ups can appear. The generator turns a row plus the chosen
 * difficulty into a concrete, always-solvable track (see track.ts).
 */
import type { DifficultyId } from "./difficulty.ts";
import { difficultyById } from "./difficulty.ts";
import type { PowerId } from "./powers.ts";
import { hashSeed } from "./rng.ts";
import { worlds, type WorldId } from "./worlds.ts";

export type Mission =
  | { type: "gems" }
  | { type: "key" }
  | { type: "clean"; maxBumps: number }
  | { type: "power"; power: PowerId };

export type Role = "low" | "high" | "block" | "gap" | "mover";

type Row = {
  name: string;
  /** Target play time in seconds at the chosen difficulty. */
  seconds: number;
  /** 0 calm … 1 busy, within the difficulty's own range. */
  busy: number;
  roles: Role[];
  powers: PowerId[];
  mission: Mission;
  /** Something new is shown with a short hint card before the level. */
  intro?: { kind: "role"; role: Role } | { kind: "power"; power: PowerId };
};

const g = { type: "gems" } as const;
const k = { type: "key" } as const;
const clean = (maxBumps: number) => ({ type: "clean", maxBumps }) as const;
const usePower = (power: PowerId) => ({ type: "power", power }) as const;

const table: Record<WorldId, Row[]> = {
  forest: [
    { name: "أول خطوة في الغابة", seconds: 38, busy: 0.05, roles: ["low", "block"], powers: [], mission: g },
    { name: "درب الفراشات", seconds: 42, busy: 0.12, roles: ["low", "block"], powers: ["magnet"], mission: usePower("magnet"), intro: { kind: "power", power: "magnet" } },
    { name: "جسر الجذوع", seconds: 45, busy: 0.18, roles: ["low", "block", "gap"], powers: ["magnet"], mission: g, intro: { kind: "role", role: "gap" } },
    { name: "تحت الأغصان", seconds: 46, busy: 0.22, roles: ["low", "high", "block"], powers: ["shield"], mission: clean(1), intro: { kind: "role", role: "high" } },
    { name: "مفتاح الشلال", seconds: 50, busy: 0.28, roles: ["low", "high", "block", "gap"], powers: ["magnet", "shield"], mission: k },
    { name: "الحذاء الطائر", seconds: 50, busy: 0.3, roles: ["low", "high", "block"], powers: ["boots", "magnet"], mission: usePower("boots"), intro: { kind: "power", power: "boots" } },
    { name: "فطر الغابة", seconds: 54, busy: 0.36, roles: ["low", "high", "block", "gap"], powers: ["magnet", "shield", "boots"], mission: g },
    { name: "بين الأشجار العملاقة", seconds: 55, busy: 0.42, roles: ["low", "high", "block"], powers: ["shield", "boots"], mission: clean(1) },
    { name: "الجدول المتلألئ", seconds: 58, busy: 0.46, roles: ["low", "high", "block", "gap"], powers: ["magnet", "shield", "boots"], mission: g },
    { name: "قلب الغابة", seconds: 62, busy: 0.5, roles: ["low", "high", "block", "gap"], powers: ["magnet", "shield", "boots"], mission: k },
  ],
  desert: [
    { name: "أول الكثبان", seconds: 48, busy: 0.3, roles: ["low", "high", "block"], powers: ["magnet"], mission: g },
    { name: "ظل النخيل", seconds: 52, busy: 0.34, roles: ["low", "high", "block"], powers: ["doubler", "magnet"], mission: usePower("doubler"), intro: { kind: "power", power: "doubler" } },
    { name: "القوافل الصغيرة", seconds: 54, busy: 0.38, roles: ["low", "high", "block", "gap"], powers: ["doubler", "shield"], mission: g },
    { name: "أقواس الرمل", seconds: 55, busy: 0.42, roles: ["low", "high", "block"], powers: ["magnet", "boots"], mission: clean(1) },
    { name: "مفتاح الواحة", seconds: 58, busy: 0.45, roles: ["low", "high", "block", "gap"], powers: ["doubler", "shield", "magnet"], mission: k },
    { name: "الرمال المتحركة", seconds: 58, busy: 0.48, roles: ["low", "high", "block", "gap"], powers: ["boots", "shield"], mission: g, intro: { kind: "role", role: "gap" } },
    { name: "جرار الماء", seconds: 60, busy: 0.5, roles: ["low", "high", "block", "gap"], powers: ["magnet", "doubler", "boots"], mission: clean(1) },
    { name: "عربة التمر", seconds: 60, busy: 0.53, roles: ["low", "high", "block", "mover"], powers: ["shield", "doubler"], mission: g, intro: { kind: "role", role: "mover" } },
    { name: "نجمة الصحراء", seconds: 62, busy: 0.56, roles: ["low", "high", "block", "gap", "mover"], powers: ["magnet", "boots", "doubler"], mission: g },
    { name: "عين الواحة", seconds: 66, busy: 0.6, roles: ["low", "high", "block", "gap", "mover"], powers: ["magnet", "shield", "boots", "doubler"], mission: k },
  ],
  village: [
    { name: "بوابة القرية", seconds: 55, busy: 0.5, roles: ["low", "high", "block"], powers: ["magnet", "doubler"], mission: g },
    { name: "أزقة الطين", seconds: 58, busy: 0.53, roles: ["low", "high", "block", "gap"], powers: ["shield", "magnet"], mission: clean(1) },
    { name: "سوق الصباح", seconds: 60, busy: 0.55, roles: ["low", "high", "block"], powers: ["wings", "doubler"], mission: usePower("wings"), intro: { kind: "power", power: "wings" } },
    { name: "فوانيس المساء", seconds: 60, busy: 0.58, roles: ["low", "high", "block", "gap"], powers: ["magnet", "wings", "shield"], mission: g },
    { name: "مفتاح الباب الكبير", seconds: 62, busy: 0.6, roles: ["low", "high", "block", "mover"], powers: ["boots", "doubler", "shield"], mission: k },
    { name: "البئر القديمة", seconds: 62, busy: 0.62, roles: ["low", "high", "block", "gap"], powers: ["wings", "magnet"], mission: g },
    { name: "قهوة الضيافة", seconds: 64, busy: 0.64, roles: ["low", "high", "block", "gap", "mover"], powers: ["doubler", "boots", "shield"], mission: clean(1) },
    { name: "أبراج الطين", seconds: 65, busy: 0.66, roles: ["low", "high", "block", "mover"], powers: ["magnet", "wings", "boots"], mission: g },
    { name: "بيت الجد", seconds: 66, busy: 0.68, roles: ["low", "high", "block", "gap", "mover"], powers: ["shield", "doubler", "wings"], mission: g },
    { name: "ساحة القرية", seconds: 70, busy: 0.7, roles: ["low", "high", "block", "gap", "mover"], powers: ["magnet", "shield", "boots", "doubler", "wings"], mission: k },
  ],
  crystal: [
    { name: "سفح الجبل", seconds: 60, busy: 0.66, roles: ["low", "high", "block", "gap"], powers: ["magnet", "shield"], mission: g },
    { name: "البلورات الأولى", seconds: 62, busy: 0.68, roles: ["low", "high", "block", "gap"], powers: ["clock", "magnet"], mission: usePower("clock"), intro: { kind: "power", power: "clock" } },
    { name: "الكهف المضيء", seconds: 64, busy: 0.7, roles: ["low", "high", "block", "mover"], powers: ["clock", "doubler", "shield"], mission: g },
    { name: "الجسر المعلّق", seconds: 64, busy: 0.72, roles: ["low", "high", "block", "gap"], powers: ["boots", "wings"], mission: clean(1) },
    { name: "مفتاح الكهف", seconds: 66, busy: 0.74, roles: ["low", "high", "block", "gap", "mover"], powers: ["clock", "shield", "magnet"], mission: k },
    { name: "عربة المنجم", seconds: 66, busy: 0.76, roles: ["low", "high", "block", "mover"], powers: ["doubler", "boots", "clock"], mission: g },
    { name: "قوس قزح البلوري", seconds: 68, busy: 0.78, roles: ["low", "high", "block", "gap", "mover"], powers: ["magnet", "wings", "shield"], mission: clean(1) },
    { name: "الممر المتعرّج", seconds: 68, busy: 0.8, roles: ["low", "high", "block", "gap", "mover"], powers: ["clock", "boots", "doubler"], mission: g },
    { name: "قمة البلورات", seconds: 70, busy: 0.82, roles: ["low", "high", "block", "gap", "mover"], powers: ["magnet", "shield", "wings", "clock"], mission: g },
    { name: "كنز الجبل", seconds: 74, busy: 0.85, roles: ["low", "high", "block", "gap", "mover"], powers: ["magnet", "shield", "boots", "doubler", "wings", "clock"], mission: k },
  ],
  sky: [
    { name: "أول السحاب", seconds: 64, busy: 0.78, roles: ["low", "high", "block", "gap"], powers: ["wings", "magnet"], mission: g },
    { name: "الجزر العائمة", seconds: 66, busy: 0.8, roles: ["low", "high", "block", "gap"], powers: ["boots", "shield", "doubler"], mission: clean(1) },
    { name: "شلال السماء", seconds: 68, busy: 0.82, roles: ["low", "high", "block", "gap", "mover"], powers: ["clock", "magnet", "wings"], mission: g },
    { name: "المنصات الطائرة", seconds: 68, busy: 0.84, roles: ["low", "high", "block", "gap", "mover"], powers: ["shield", "doubler", "boots"], mission: g },
    { name: "مفتاح الغيوم", seconds: 70, busy: 0.86, roles: ["low", "high", "block", "gap", "mover"], powers: ["wings", "clock", "magnet"], mission: k },
    { name: "جسر قوس المطر", seconds: 70, busy: 0.88, roles: ["low", "high", "block", "gap"], powers: ["doubler", "boots", "shield"], mission: clean(1) },
    { name: "بالونات الريح", seconds: 72, busy: 0.9, roles: ["low", "high", "block", "gap", "mover"], powers: ["magnet", "wings", "clock"], mission: g },
    { name: "أبراج السحاب", seconds: 72, busy: 0.92, roles: ["low", "high", "block", "gap", "mover"], powers: ["shield", "boots", "doubler", "clock"], mission: g },
    { name: "نجوم النهار", seconds: 75, busy: 0.95, roles: ["low", "high", "block", "gap", "mover"], powers: ["magnet", "wings", "shield", "doubler"], mission: clean(2) },
    { name: "كنز ثعلوب الكبير", seconds: 80, busy: 1, roles: ["low", "high", "block", "gap", "mover"], powers: ["magnet", "shield", "boots", "doubler", "wings", "clock"], mission: k },
  ],
};

export type Level = Row & {
  id: string;
  world: WorldId;
  /** 1 … 10 inside the world. */
  n: number;
  /** 0 … 49 across the whole adventure. */
  order: number;
  seed: number;
};

export const levels: Level[] = worlds.flatMap((w) =>
  table[w.id].map((row, i) => ({ ...row, id: `${w.id}-${i + 1}`, world: w.id, n: i + 1, order: w.index * 10 + i, seed: hashSeed("thaaloob", w.id, i + 1) })),
);

export const levelById = (id: string) => levels.find((l) => l.id === id);
export const levelsOf = (world: WorldId) => levels.filter((l) => l.world === world);
export const nextLevel = (id: string) => {
  const l = levelById(id);
  return l ? levels[l.order + 1] : undefined;
};

/** Lanes for a level: the little explorer keeps two lanes in the first two worlds. */
export function lanesFor(level: Level | undefined, difficulty: DifficultyId): 2 | 3 {
  const d = difficultyById(difficulty);
  if (d.lanes === 3) return 3;
  return level && level.order >= 20 ? 3 : 2;
}

/** Running speed for a level: a gentle climb across the adventure. */
export function speedFor(level: Level | undefined, difficulty: DifficultyId): { start: number; end: number } {
  const d = difficultyById(difficulty);
  const span = d.speedTop - d.speedStart;
  const p = level ? level.order / 49 : 0;
  const start = d.speedStart + span * 0.7 * p;
  return { start, end: Math.min(d.speedTop, start + span * 0.3) };
}

export const missionText = (m: Mission): string => {
  switch (m.type) {
    case "gems":
      return "اجمع الجواهر الثلاث";
    case "key":
      return "اعثر على مفتاح الكنز";
    case "clean":
      return m.maxBumps === 0 ? "أكمل المرحلة دون أي تعثّر" : m.maxBumps === 1 ? "أكمل المرحلة بتعثّر واحد على الأكثر" : "أكمل المرحلة بتعثّرين على الأكثر";
    case "power":
      return `استخدم قدرة «${{ magnet: "المغناطيس", shield: "الدرع", boots: "الحذاء الطائر", doubler: "مضاعف العملات", wings: "الأجنحة", clock: "ساعة الهدوء" }[m.power]}»`;
  }
};
