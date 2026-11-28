import type { ValueId } from "./maha";

/**
 * The Values Garden growth model: every value is a plant that grows through
 * four stages, each earned by a learning activity. Keys reuse the progress
 * ids that already exist (story, "what would you do?") so children keep
 * what they have done.
 */

export type Stage = "plant" | "water" | "nurture" | "harvest";
export const stages: Stage[] = ["plant", "water", "nurture", "harvest"];

export const stageInfo: Record<Stage, { label: string; verb: string; tool: string; toolLabel: string }> = {
  plant: { label: "اغرس القيمة", verb: "اغرس", tool: "trowel", toolLabel: "المجرفة" },
  water: { label: "اسقِ القيمة", verb: "اسقِ", tool: "can", toolLabel: "مرشّة الماء" },
  nurture: { label: "اعتنِ بالقيمة", verb: "اعتنِ", tool: "gloves", toolLabel: "قفازات العناية" },
  harvest: { label: "اقطف الثمار", verb: "اقطف", tool: "basket", toolLabel: "سلّة الحصاد" },
};

/**
 * The plant catalogue. Every plant is a family of art in
 * /assets/maha3d/plants/{family}-{0..4}.webp (soil, seed, sprout, growing,
 * fruiting) plus /assets/maha3d/items/harvest-{family}.webp. To add a plant,
 * drop those six images in and add one line here; to give a new value a
 * plant, add one line to `plantOf`.
 */
export const plants = {
  apple: { name: "شجرة التفاح", harvest: "التفاح", kind: "fruit" },
  orange: { name: "شجرة البرتقال", harvest: "البرتقال", kind: "fruit" },
  palm: { name: "النخلة", harvest: "التمر", kind: "fruit" },
  rose: { name: "شجيرة الورد", harvest: "باقة الورد", kind: "flower" },
  grape: { name: "كرمة العنب", harvest: "عنقود العنب", kind: "fruit" },
  mango: { name: "شجرة المانجو", harvest: "المانجو", kind: "fruit" },
} as const satisfies Record<string, { name: string; harvest: string; kind: "fruit" | "flower" }>;

export type PlantFamily = keyof typeof plants;

/** Which plant grows each value. */
const valuePlant: Record<ValueId, PlantFamily> = {
  discipline: "apple",
  honesty: "orange",
  determination: "palm",
  tolerance: "rose",
  cooperation: "grape",
  belonging: "mango",
};

export const plantOf = Object.fromEntries(
  Object.entries(valuePlant).map(([id, family]) => [id, { family, ...plants[family] }]),
) as Record<ValueId, { family: PlantFamily; name: string; harvest: string; kind: "fruit" | "flower" }>;

/** Progress key that marks a stage done. */
export const stageKey = (id: ValueId, s: Stage) =>
  s === "plant" ? `story:value-${id}` : s === "water" ? `water:value-${id}` : s === "nurture" ? `storygame:value-${id}` : `harvest:value-${id}`;


/** Growth level 0–4 = completed stages in order (a later stage never skips an earlier one). */
export function growthLevel(id: ValueId, has: (k: string) => boolean) {
  let n = 0;
  for (const s of stages) {
    if (has(stageKey(id, s))) n += 1;
    else break;
  }
  return n;
}

export const plantImage = (id: ValueId, level: number) => `/assets/maha3d/plants/${plantOf[id].family}-${Math.max(0, Math.min(4, level))}.webp`;
export const harvestImage = (id: ValueId) => `/assets/maha3d/items/harvest-${plantOf[id].family}.webp`;

/** "Water" activity: put the pictures in the right order. Wording is fully editable here. */
export const sequences: Record<ValueId, { prompt: string; steps: { pic: string; label: string }[] }> = {
  discipline: { prompt: "رتّب صباحك قبل المدرسة", steps: [{ pic: "/assets/maha3d/acts/alarm.webp", label: "أستيقظ" }, { pic: "/assets/maha3d/acts/toothbrush.webp", label: "أغسل أسناني" }, { pic: "/assets/maha3d/acts/breakfast.webp", label: "أفطر" }, { pic: "/assets/maha3d/acts/schoolbag.webp", label: "أحمل حقيبتي" }] },
  honesty: { prompt: "وجدت محفظة ضائعة، رتّب ما تفعله", steps: [{ pic: "/assets/maha3d/acts/wallet.webp", label: "أجد المحفظة" }, { pic: "/assets/maha3d/acts/handstop.webp", label: "لا آخذ منها شيئًا" }, { pic: "/assets/maha3d/acts/guardcap.webp", label: "أسلّمها للحارس" }, { pic: "/assets/maha3d/acts/handover.webp", label: "تعود لصاحبها" }] },
  determination: { prompt: "رتّب خطوات تعلّم ركوب الدراجة", steps: [{ pic: "/assets/maha3d/acts/bike.webp", label: "أجرّب" }, { pic: "/assets/maha3d/acts/bandage.webp", label: "أقع" }, { pic: "/assets/maha3d/acts/flex.webp", label: "أقوم وأحاول" }, { pic: "/assets/maha3d/acts/finish.webp", label: "أنجح" }] },
  tolerance: { prompt: "رتّب ما حدث بين الصديقين", steps: [{ pic: "/assets/maha3d/acts/spill.webp", label: "خطأ بلا قصد" }, { pic: "/assets/maha3d/acts/sorry.webp", label: "أعتذر" }, { pic: "/assets/maha3d/acts/handshake.webp", label: "أسامح" }, { pic: "/assets/maha3d/acts/palette2.webp", label: "نلعب معًا" }] },
  cooperation: { prompt: "رتّب خطوات ترتيب الفصل معًا", steps: [{ pic: "/assets/maha3d/acts/books.webp", label: "نجمع الكتب" }, { pic: "/assets/maha3d/acts/broom.webp", label: "ننظّف" }, { pic: "/assets/maha3d/acts/chair.webp", label: "نرتّب الكراسي" }, { pic: "/assets/maha3d/acts/board.webp", label: "فصلنا جميل" }] },
  belonging: { prompt: "رتّب يومًا في حديقة الحيّ", steps: [{ pic: "/assets/maha3d/acts/tree.webp", label: "نذهب للحديقة" }, { pic: "/assets/maha3d/acts/candy.webp", label: "نأكل الحلوى" }, { pic: "/assets/maha3d/acts/bin.webp", label: "نرمي الورق في السلّة" }, { pic: "/assets/maha3d/acts/wateringtree.webp", label: "نسقي الشجرة" }] },
};

/** Where each bed sits on the garden map: x = centre, y = bottom (% of the scene). */
export const plots: Record<ValueId, { wide: [number, number]; tall: [number, number] }> = {
  discipline: { wide: [21, 63], tall: [76, 30] },
  honesty: { wide: [32, 45], tall: [38, 50] },
  tolerance: { wide: [68, 46], tall: [22, 66] },
  determination: { wide: [87, 64], tall: [74, 58] },
  belonging: { wide: [66, 84], tall: [70, 90] },
  cooperation: { wide: [44, 86], tall: [24, 88] },
};
