/** The six power-ups. Durations are in seconds before the difficulty factor. */
export type PowerId = "magnet" | "shield" | "boots" | "doubler" | "wings" | "clock";

export type Power = { id: PowerId; name: string; blurb: string; duration: number; color: string };

export const powers: Power[] = [
  { id: "magnet", name: "مغناطيس العملات", blurb: "يجذب العملات القريبة إليك.", duration: 10, color: "#E2473D" },
  { id: "shield", name: "الدرع السحري", blurb: "يحميك من اصطدام واحد.", duration: 20, color: "#2F7BEA" },
  { id: "boots", name: "الحذاء الطائر", blurb: "قفزات عالية تتجاوز كل شيء.", duration: 10, color: "#5DAA3A" },
  { id: "doubler", name: "مضاعف العملات", blurb: "كل عملة بعملتين.", duration: 12, color: "#F5A63A" },
  { id: "wings", name: "أجنحة ثعلوب", blurb: "حلّق فوق الطريق قليلًا.", duration: 6.5, color: "#18A7C9" },
  { id: "clock", name: "ساعة الهدوء", blurb: "كل شيء يتمهّل لحظات.", duration: 7, color: "#8D6BE8" },
];

export const powerById = (id: PowerId) => powers.find((p) => p.id === id)!;
/** Slow-down factor applied to the whole run while the calm clock ticks. */
export const CLOCK_SCALE = 0.68;
