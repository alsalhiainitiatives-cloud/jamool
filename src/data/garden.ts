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

export type PlantFamily = "sunflower" | "olive" | "palm" | "jasmine" | "grape" | "acacia";

export const plantOf: Record<ValueId, { family: PlantFamily; name: string; harvest: string }> = {
  discipline: { family: "sunflower", name: "دوّار الشمس", harvest: "بذور دوّار الشمس" },
  honesty: { family: "olive", name: "شجرة الزيتون", harvest: "حبّات الزيتون" },
  determination: { family: "palm", name: "النخلة", harvest: "الرُّطَب" },
  tolerance: { family: "jasmine", name: "الياسمين", harvest: "زهور الياسمين" },
  cooperation: { family: "grape", name: "كرمة العنب", harvest: "عنقود العنب" },
  belonging: { family: "acacia", name: "السَّمُرة", harvest: "قرون السمر وزهوره" },
};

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

export const plantImage = (id: ValueId, level: number) => `/assets/maha/plants/${plantOf[id].family}-${Math.max(0, Math.min(4, level))}.webp`;
export const harvestImage = (id: ValueId) => `/assets/maha/items/harvest-${plantOf[id].family}.webp`;

/** "Water" activity: put the pictures in the right order. Wording is fully editable here. */
export const sequences: Record<ValueId, { prompt: string; steps: { pic: string; label: string }[] }> = {
  discipline: { prompt: "رتّب صباحك قبل المدرسة", steps: [{ pic: "/assets/maha/acts/alarm.webp", label: "أستيقظ" }, { pic: "/assets/maha/acts/toothbrush.webp", label: "أغسل أسناني" }, { pic: "/assets/maha/acts/breakfast.webp", label: "أفطر" }, { pic: "/assets/maha/acts/schoolbag.webp", label: "أحمل حقيبتي" }] },
  honesty: { prompt: "وجدت محفظة ضائعة، رتّب ما تفعله", steps: [{ pic: "/assets/maha/acts/wallet.webp", label: "أجد المحفظة" }, { pic: "/assets/maha/acts/handstop.webp", label: "لا آخذ منها شيئًا" }, { pic: "/assets/maha/acts/guardcap.webp", label: "أسلّمها للحارس" }, { pic: "/assets/maha/acts/handover.webp", label: "تعود لصاحبها" }] },
  determination: { prompt: "رتّب خطوات تعلّم ركوب الدراجة", steps: [{ pic: "/assets/maha/acts/bike.webp", label: "أجرّب" }, { pic: "/assets/maha/acts/bandage.webp", label: "أقع" }, { pic: "/assets/maha/acts/flex.webp", label: "أقوم وأحاول" }, { pic: "/assets/maha/acts/finish.webp", label: "أنجح" }] },
  tolerance: { prompt: "رتّب ما حدث بين الصديقين", steps: [{ pic: "/assets/maha/acts/spill.webp", label: "خطأ بلا قصد" }, { pic: "/assets/maha/acts/sorry.webp", label: "أعتذر" }, { pic: "/assets/maha/acts/handshake.webp", label: "أسامح" }, { pic: "/assets/maha/acts/palette2.webp", label: "نلعب معًا" }] },
  cooperation: { prompt: "رتّب خطوات ترتيب الفصل معًا", steps: [{ pic: "/assets/maha/acts/books.webp", label: "نجمع الكتب" }, { pic: "/assets/maha/acts/broom.webp", label: "ننظّف" }, { pic: "/assets/maha/acts/chair.webp", label: "نرتّب الكراسي" }, { pic: "/assets/maha/acts/board.webp", label: "فصلنا جميل" }] },
  belonging: { prompt: "رتّب يومًا في حديقة الحيّ", steps: [{ pic: "/assets/maha/acts/tree.webp", label: "نذهب للحديقة" }, { pic: "/assets/maha/acts/candy.webp", label: "نأكل الحلوى" }, { pic: "/assets/maha/acts/bin.webp", label: "نرمي الورق في السلّة" }, { pic: "/assets/maha/acts/wateringtree.webp", label: "نسقي الشجرة" }] },
};

/** Where each bed sits on the garden map: x = centre, y = bottom (% of the scene). */
export const plots: Record<ValueId, { wide: [number, number]; tall: [number, number] }> = {
  discipline: { wide: [14, 50], tall: [82, 30] },
  honesty: { wide: [31, 38], tall: [20, 31] },
  tolerance: { wide: [63, 38], tall: [80, 60] },
  determination: { wide: [85, 50], tall: [16, 52] },
  belonging: { wide: [58, 72], tall: [74, 84] },
  cooperation: { wide: [22, 93], tall: [27, 76] },
};
