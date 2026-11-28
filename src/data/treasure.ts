/**
 * «ثعلوب وسر الكنز المفقود»: six connected puzzle levels and a final
 * chamber. Everything a designer may want to tune lives here: titles,
 * objectives, art, tutorial lines and the challenge data for each round.
 * Default difficulty targets ages 6–10 (pending the approved age band).
 */

export type Gem = "round" | "tri" | "square" | "hex" | "heart" | "star";
export const gemArt: Record<Gem, string> = {
  round: "/assets/thaloob/game/gem-round.webp",
  tri: "/assets/thaloob/game/gem-tri.webp",
  square: "/assets/thaloob/game/gem-square.webp",
  hex: "/assets/thaloob/game/gem-hex.webp",
  heart: "/assets/thaloob/game/gem-heart.webp",
  star: "/assets/thaloob/game/gem-star.webp",
};
export const gemName: Record<Gem, string> = { round: "الجوهرة الدائرية", tri: "الجوهرة المثلثة", square: "الجوهرة المربعة", hex: "الجوهرة السداسية", heart: "جوهرة القلب", star: "النجمة الذهبية" };

export type LevelId = 1 | 2 | 3 | 4 | 5 | 6;

export type Level = {
  id: LevelId;
  title: string;
  skill: string;
  objective: string;
  bg: string;
  /** Short spoken/visual tutorial line shown before the first round. */
  tutorial: string;
  reward: string;
  /** Position of the location on the adventure map (% of the map art). */
  at: [number, number];
  /** On tall screens, keep this horizontal slice of the painting in view ([from, to] as fractions). */
  focus?: [number, number];
};

export const levels: Level[] = [
  { id: 1, title: "بوابة الأنماط", skill: "الأنماط", objective: "اكتشف القاعدة وأكمل صف الجواهر", bg: "/assets/thaloob/game/bg-gate.webp", tutorial: "انظر إلى الجواهر على البوابة: إنها تتكرر بترتيب! اختر الجوهرة التي تكمل الصف.", reward: "انفتحت البوابة!", at: [43, 82] },
  { id: 2, title: "جسر الذاكرة", skill: "الذاكرة", objective: "تذكّر الحجارة المضيئة وأعد ترتيبها", bg: "/assets/thaloob/game/bg-bridge.webp", focus: [0.1, 0.97], tutorial: "ستضيء بعض الحجارة بالترتيب. راقب جيدًا، ثم المسها بالترتيب نفسه.", reward: "اكتمل الجسر!", at: [50, 70] },
  { id: 3, title: "متاهة الأذكياء", skill: "التخطيط", objective: "خطّط طريق ثعلوب من البداية إلى المخرج", bg: "/assets/thaloob/game/bg-maze.webp", tutorial: "ثعلوب عند البداية، والمخرج في الجهة الأخرى من المتاهة. رتّب الأسهم لترسم طريقه، ثم اضغط «انطلق».", reward: "وجدت قطعة من الخريطة!", at: [50, 55] },
  { id: 4, title: "مصنع الترتيب", skill: "الترتيب", objective: "رتّب الصور من الأول إلى الأخير", bg: "/assets/thaloob/game/bg-workshop.webp", tutorial: "ضع الصور في الخانات بالترتيب الصحيح لتدور التروس.", reward: "دارت التروس وانفتح الممر!", at: [48, 37] },
  { id: 5, title: "لغز الظلال", skill: "الملاحظة", objective: "طابق كل شيء مع ظله", bg: "/assets/thaloob/game/bg-shadow.webp", tutorial: "اختر شيئًا، ثم المس ظله على الجدار. في الجولة الأخيرة أدِر الشيء ليشبه ظله.", reward: "أضاءت القاعة!", at: [57, 23] },
  { id: 6, title: "سر الكنز", skill: "كل مهاراتك", objective: "افتح باب الكنز بثلاثة أقفال", bg: "/assets/thaloob/game/bg-treasure.webp", tutorial: "للباب ثلاثة أقفال: نمط، وذاكرة، وخريطة ممزقة تعيد تركيبها. استخدم كل ما تعلّمته!", reward: "انفتح صندوق الكنز!", at: [63, 9] },
];

export const intro = "وجد ثعلوب خريطة غامضة! هل تساعده في حل الألغاز واكتشاف سر الكنز؟";

/* ---------- Level 1: patterns ---------- */
/** A rule repeated across the gate; "?" slots are what the child fills. */
export type PatternRound = { rule: Gem[]; length: number; missing: number[]; choices: Gem[] };
export const patternRounds: PatternRound[] = [
  { rule: ["round", "tri"], length: 6, missing: [5], choices: ["tri", "round", "square"] },
  { rule: ["square", "square", "heart"], length: 6, missing: [5], choices: ["square", "heart", "round"] },
  { rule: ["hex", "star", "round"], length: 6, missing: [4, 5], choices: ["round", "star", "hex", "tri"] },
  { rule: ["tri", "heart", "heart"], length: 7, missing: [3, 6], choices: ["heart", "tri", "star", "square"] },
  { rule: ["star", "round", "square", "round"], length: 8, missing: [5, 7], choices: ["round", "square", "star", "hex"] },
];
export const patternAt = (r: PatternRound, i: number) => r.rule[i % r.rule.length];

/* ---------- Level 2: memory ---------- */
/** Length of the sequence the stones light up, round by round. */
export const memoryRounds = [3, 4, 5];
export const memoryStones = 6;

/* ---------- Level 3: maze ---------- */
/**
 * Grid rows: "#" hedge, "." path, "o" rock, "S" start, "G" map piece.
 * The hedge wall has two gaps: "S" (the way in, left) and "G" (the way out, right).
 * Each command is an arrow with 1–6 steps (tapping the same arrow again adds a step).
 */
export const mazes: string[][] = [
  ["#######", "S...#.#", "###.#.#", "#...#.#", "#.###.#", "#.....G", "#######"],
  ["#######", "S.#...#", "#.#.#.#", "#...#.#", "###.#.#", "#...#.G", "#######"],
  ["########", "S..#...#", "##.#.#.#", "#..#o#.#", "#.##.#.#", "#....#.#", "#.##...G", "########"],
];
export const MAX_COMMANDS = 10;

/* ---------- Level 4: sequences ---------- */
export type SeqRound = { prompt: string; steps: { pic: string; label: string }[] };
export const sequenceRounds: SeqRound[] = [
  { prompt: "كيف تكبر شجرة التفاح؟", steps: [{ pic: "/assets/maha3d/plants/apple-1.webp", label: "بذرة" }, { pic: "/assets/maha3d/plants/apple-2.webp", label: "برعم" }, { pic: "/assets/maha3d/plants/apple-3.webp", label: "شجرة صغيرة" }, { pic: "/assets/maha3d/plants/apple-4.webp", label: "ثمار" }] },
  { prompt: "رتّب صباحك قبل المدرسة", steps: [{ pic: "/assets/maha3d/acts/alarm.webp", label: "أستيقظ" }, { pic: "/assets/maha3d/acts/toothbrush.webp", label: "أغسل أسناني" }, { pic: "/assets/maha3d/acts/breakfast.webp", label: "أفطر" }, { pic: "/assets/maha3d/acts/schoolbag.webp", label: "أحمل حقيبتي" }] },
  { prompt: "كيف تعلّم ثعلوب ركوب الدراجة؟", steps: [{ pic: "/assets/maha3d/acts/bike.webp", label: "يجرّب" }, { pic: "/assets/maha3d/acts/bandage.webp", label: "يقع" }, { pic: "/assets/maha3d/acts/flex.webp", label: "يحاول من جديد" }, { pic: "/assets/maha3d/acts/finish.webp", label: "ينجح" }] },
];

/* ---------- Level 5: shadows ---------- */
export type ShadowRound = { items: { id: string; pic: string; label: string }[]; rotate?: boolean };
export const shadowRounds: ShadowRound[] = [
  { items: [{ id: "alarm", pic: "/assets/maha3d/acts/alarm.webp", label: "المنبّه" }, { id: "chair", pic: "/assets/maha3d/acts/chair.webp", label: "الكرسي" }, { id: "tree", pic: "/assets/maha3d/acts/tree.webp", label: "الشجرة" }] },
  { items: [{ id: "can", pic: "/assets/maha3d/items/can.webp", label: "المرشّة" }, { id: "wateringtree", pic: "/assets/maha3d/acts/wateringtree.webp", label: "سقي الشجرة" }, { id: "bin", pic: "/assets/maha3d/acts/bin.webp", label: "السلّة" }, { id: "bike", pic: "/assets/maha3d/acts/bike.webp", label: "الدراجة" }] },
  { rotate: true, items: [{ id: "trowel", pic: "/assets/maha3d/items/trowel.webp", label: "المجرفة" }, { id: "key", pic: "/assets/thaloob/game/key.webp", label: "المفتاح" }, { id: "flag", pic: "/assets/thaloob/game/flag.webp", label: "الراية" }] },
];

/* ---------- Level 6: the three locks ---------- */
export const finalPattern: PatternRound = { rule: ["heart", "star", "star"], length: 6, missing: [5], choices: ["star", "heart", "hex"] };
export const finalMemory: Gem[] = ["star", "round", "heart", "round"];
/** The torn map: three strips the child puts back together. */
export const finalPieces = [1, 2, 3];

export const BADGE_PREFIX = "treasure:";
export const levelKey = (id: LevelId) => `${BADGE_PREFIX}level-${id}`;
