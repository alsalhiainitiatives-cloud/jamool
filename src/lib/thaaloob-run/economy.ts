/**
 * Cosmetic shop and treasure chests. Coins are earned only by playing; there
 * is no real money, no random boxes and no timers. Every chest shows exactly
 * what is inside before it is opened.
 */
import type { WorldId } from "./worlds.ts";

export type Slot = "glasses" | "hat" | "trail" | "bandana" | "decor";

export type Item = {
  id: string;
  slot: Slot;
  name: string;
  /** Coins; null means it only comes from a chest. */
  price: number | null;
  /** Main colour for the renderer and the shop swatch. */
  color: string;
  color2?: string;
};

export const slots: { id: Slot; name: string }[] = [
  { id: "glasses", name: "النظارات" },
  { id: "hat", name: "القبعات" },
  { id: "bandana", name: "الأوشحة" },
  { id: "trail", name: "أثر الجري" },
  { id: "decor", name: "زينة الطريق" },
];

export const items: Item[] = [
  // Glasses: always Thaloob's round frames, in other colours.
  { id: "glasses-classic", slot: "glasses", name: "نظارة ثعلوب الأصلية", price: 0, color: "#1F3A78" },
  { id: "glasses-coral", slot: "glasses", name: "نظارة المرجان", price: 220, color: "#E2473D" },
  { id: "glasses-sky", slot: "glasses", name: "نظارة السماء", price: 220, color: "#18A7C9" },
  { id: "glasses-gold", slot: "glasses", name: "النظارة الذهبية", price: null, color: "#F2B630" },
  // Hats.
  { id: "hat-none", slot: "hat", name: "بلا قبعة", price: 0, color: "#cccccc" },
  { id: "hat-cap", slot: "hat", name: "قبعة الشمس", price: 300, color: "#2F7BEA", color2: "#FFFFFF" },
  { id: "hat-flowers", slot: "hat", name: "إكليل الأزهار", price: 350, color: "#F58BB4", color2: "#FFD34E" },
  { id: "hat-explorer", slot: "hat", name: "قبعة المستكشف", price: null, color: "#D8B47A", color2: "#7A4E26" },
  { id: "hat-crown", slot: "hat", name: "تاج صائد الكنوز", price: null, color: "#F7C84C", color2: "#E2473D" },
  // Bandanas: the approved teal with white dots is the default.
  { id: "bandana-teal", slot: "bandana", name: "الوشاح الأصلي", price: 0, color: "#1E9E96", color2: "#FFFFFF" },
  { id: "bandana-red", slot: "bandana", name: "وشاح أحمر", price: 250, color: "#E2473D", color2: "#FFFFFF" },
  { id: "bandana-purple", slot: "bandana", name: "وشاح بنفسجي", price: 250, color: "#8D6BE8", color2: "#FFFFFF" },
  { id: "bandana-green", slot: "bandana", name: "وشاح أخضر", price: 250, color: "#5DAA3A", color2: "#FFF4DE" },
  { id: "bandana-gold", slot: "bandana", name: "وشاح ذهبي", price: null, color: "#F2B630", color2: "#FFF4DE" },
  // Running trails.
  { id: "trail-none", slot: "trail", name: "بلا أثر", price: 0, color: "#cccccc" },
  { id: "trail-sparkle", slot: "trail", name: "بريق ذهبي", price: 300, color: "#FFD34E" },
  { id: "trail-leaves", slot: "trail", name: "أوراق متطايرة", price: 300, color: "#6CC04A" },
  { id: "trail-rainbow", slot: "trail", name: "قوس المطر", price: 650, color: "#FF6B6B", color2: "#4DABF7" },
  { id: "trail-stars", slot: "trail", name: "نجوم صغيرة", price: null, color: "#FFF1A8" },
  // Decorations along the track (environment customisation).
  { id: "decor-none", slot: "decor", name: "طريق عادي", price: 0, color: "#cccccc" },
  { id: "decor-flowers", slot: "decor", name: "أزهار على الجانبين", price: 300, color: "#F58BB4" },
  { id: "decor-balloons", slot: "decor", name: "بالونات ملوّنة", price: 450, color: "#4DABF7" },
  { id: "decor-lanterns", slot: "decor", name: "فوانيس مضيئة", price: null, color: "#FFB347" },
];

export const itemById = (id: string) => items.find((i) => i.id === id);
export const defaultEquip: Record<Slot, string> = {
  glasses: "glasses-classic",
  hat: "hat-none",
  bandana: "bandana-teal",
  trail: "trail-none",
  decor: "decor-none",
};
export const freeItems = items.filter((i) => i.price === 0).map((i) => i.id);

export type Chest = { world: WorldId; name: string; keys: number; coins: number; items: string[] };

/** One chest per world; two keys each (each world has two key levels). */
export const chests: Chest[] = [
  { world: "forest", name: "صندوق الغابة", keys: 2, coins: 150, items: ["hat-explorer"] },
  { world: "desert", name: "صندوق الواحة", keys: 2, coins: 200, items: ["bandana-gold"] },
  { world: "village", name: "صندوق القرية", keys: 2, coins: 250, items: ["decor-lanterns"] },
  { world: "crystal", name: "صندوق الجبال", keys: 2, coins: 300, items: ["trail-stars"] },
  { world: "sky", name: "صندوق السماء", keys: 2, coins: 400, items: ["hat-crown", "glasses-gold"] },
];

/** Coins given once for each newly earned star on a level. */
export const STAR_BONUS = 25;
