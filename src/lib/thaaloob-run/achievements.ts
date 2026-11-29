/**
 * In-game achievements. They reward skills and exploring, never daily
 * log-ins or long sessions. Each check reads only the saved progress.
 */
import type { Save } from "./save.ts";
import { levels } from "./levels.ts";
import type { WorldId } from "./worlds.ts";

export type Achievement = { id: string; name: string; hint: string; icon: string; check: (s: Save) => boolean };

const worldDone = (s: Save, w: WorldId) => levels.filter((l) => l.world === w).every((l) => (s.levels[l.id]?.stars ?? 0) > 0);
const levelsDone = (s: Save) => levels.filter((l) => (s.levels[l.id]?.stars ?? 0) > 0).length;
const threeStars = (s: Save) => levels.filter((l) => (s.levels[l.id]?.stars ?? 0) >= 3).length;

export const achievements: Achievement[] = [
  { id: "first", name: "أول مغامرة", hint: "أكمل أول مرحلة", icon: "flag", check: (s) => levelsDone(s) >= 1 },
  { id: "forest", name: "مستكشف الغابة", hint: "أكمل مراحل الغابة السحرية العشر", icon: "tree", check: (s) => worldDone(s, "forest") },
  { id: "desert", name: "صديق الواحة", hint: "أكمل مراحل واحة الصحراء العشر", icon: "palm", check: (s) => worldDone(s, "desert") },
  { id: "village", name: "ضيف القرية", hint: "أكمل مراحل القرية التراثية العشر", icon: "door", check: (s) => worldDone(s, "village") },
  { id: "crystal", name: "متسلّق الجبال", hint: "أكمل مراحل الجبال الكريستالية العشر", icon: "crystal", check: (s) => worldDone(s, "crystal") },
  { id: "sky", name: "بطل السماء", hint: "أكمل مراحل الجزر السماوية العشر", icon: "cloud", check: (s) => worldDone(s, "sky") },
  { id: "gems", name: "جامع الكنوز", hint: "اجمع ١٥ جوهرة من المراحل", icon: "gem", check: (s) => s.gemsTotal >= 15 },
  { id: "jumper", name: "بطل القفز", hint: "اقفز ٣٠٠ قفزة", icon: "jump", check: (s) => s.stats.jumps >= 300 },
  { id: "skilled", name: "المغامر الماهر", hint: "احصل على ٣ نجوم في ١٠ مراحل", icon: "star", check: (s) => threeStars(s) >= 10 },
  { id: "coins", name: "كنز العملات", hint: "اجمع ١٠٠٠ عملة في كل رحلاتك", icon: "coin", check: (s) => s.stats.coins >= 1000 },
  { id: "powers", name: "صديق القدرات", hint: "جرّب القدرات الست كلها", icon: "bolt", check: (s) => s.stats.powers.length >= 6 },
  { id: "runner", name: "عدّاء الريح", hint: "اقطع ١٥٠٠ متر في رحلة حرة واحدة", icon: "wind", check: (s) => s.endless.bestDistance >= 1500 },
  { id: "worlds", name: "مستكشف العوالم", hint: "أكمل المراحل الخمسين", icon: "globe", check: (s) => levelsDone(s) >= levels.length },
];
