import type { CharacterId } from "@/lib/brand-assets";

/* ------------------------------------------------------------------ words */

/**
 * Word helper for the story book: tap a word to see a picture and a simple
 * meaning. `forms` are the spellings found in the stories (without
 * diacritics, after removing و/ف/ب/ل/ال at the start).
 */
export type WordInfo = { forms: string[]; pic: string; meaning: string };

export const glossary: WordInfo[] = [
  { forms: ["هادئة", "هدوء", "بهدوء"], pic: "🌙", meaning: "ساكنة، بلا صوت عالٍ ولا ضجيج" },
  { forms: ["رمل", "رمال"], pic: "🏜️", meaning: "حبّات صغيرة ناعمة تغطي الصحراء" },
  { forms: ["كثبان", "كثيب", "كثبانا"], pic: "🏜️", meaning: "تلال من الرمل في الصحراء" },
  { forms: ["نجوم", "نجمة"], pic: "⭐", meaning: "أنوار صغيرة تلمع في السماء ليلًا" },
  { forms: ["ضوء", "ضوءا"], pic: "💡", meaning: "النور الذي يجعلنا نرى الأشياء" },
  { forms: ["تبكي"], pic: "😢", meaning: "تنزل دموعها لأنها حزينة" },
  { forms: ["حقيبته", "حقيبة"], pic: "🎒", meaning: "شنطة نحمل فيها أغراضنا" },
  { forms: ["قمة"], pic: "⛰️", meaning: "أعلى مكان في الجبل أو التل" },
  { forms: ["نسمة"], pic: "🍃", meaning: "ريح خفيفة لطيفة" },
  { forms: ["لمعت"], pic: "✨", meaning: "أضاءت وبرقت" },
  { forms: ["خريطة", "خريطه"], pic: "🗺️", meaning: "رسم يدلّنا على الطريق والأماكن" },
  { forms: ["نخلة", "نخيل"], pic: "🌴", meaning: "شجرة طويلة تعطينا التمر" },
  { forms: ["كنز"], pic: "💎", meaning: "شيء ثمين جدًا نفرح حين نجده" },
  { forms: ["واحة"], pic: "🏝️", meaning: "مكان أخضر فيه ماء وسط الصحراء" },
  { forms: ["صخرة"], pic: "🪨", meaning: "حجر كبير وثقيل" },
  { forms: ["تسد"], pic: "🚧", meaning: "تغلق الطريق فلا نستطيع المرور" },
  { forms: ["متعبا"], pic: "😮‍💨", meaning: "يحتاج إلى الراحة بعد جهد كبير" },
  { forms: ["عين"], pic: "💧", meaning: "مكان يخرج منه الماء من الأرض" },
  { forms: ["صافية"], pic: "💧", meaning: "نظيفة ونقية نرى ما تحتها" },
  { forms: ["تمر"], pic: "🌴", meaning: "ثمر النخلة الحلو" },
  { forms: ["تقاسم"], pic: "🤝", meaning: "أعطى كل واحد منهم نصيبًا" },
  { forms: ["اصطدم"], pic: "💥", meaning: "ضرب شيئًا بقوة دون أن يقصد" },
  { forms: ["اناء", "الاناء"], pic: "🏺", meaning: "وعاء نضع فيه الماء أو الزهور" },
  { forms: ["ثقل"], pic: "🪨", meaning: "شعور بأن شيئًا ثقيلًا يضغط علينا" },
  { forms: ["خافت"], pic: "🤫", meaning: "صوت منخفض هادئ" },
  { forms: ["اسفة", "آسفة"], pic: "🙏", meaning: "تعتذر لأنها أخطأت" },
  { forms: ["الحقيقة", "حقيقة"], pic: "✅", meaning: "ما حدث فعلًا بلا كذب" },
  { forms: ["نبتت"], pic: "🌱", meaning: "خرجت من الأرض وبدأت تكبر" },
  { forms: ["بذور", "بذرة"], pic: "🌱", meaning: "حبّة صغيرة تنمو منها النبتة" },
  { forms: ["زهرة", "زهور"], pic: "🌸", meaning: "وردة ملوّنة جميلة" },
  { forms: ["لوحتها", "لوحة"], pic: "🖼️", meaning: "رسمة على ورق أو قماش" },
  { forms: ["فرشاة"], pic: "🖌️", meaning: "أداة نرسم ونلوّن بها" },
  { forms: ["غروب"], pic: "🌅", meaning: "وقت نزول الشمس في المساء" },
  { forms: ["برتقالي"], pic: "🟠", meaning: "لون البرتقالة" },
  { forms: ["يفتخر"], pic: "😎", meaning: "يشعر أنه أفضل من غيره" },
  { forms: ["ارتبك"], pic: "😵‍💫", meaning: "لم يعرف ماذا يفعل" },
  { forms: ["ومضت"], pic: "⚡", meaning: "أضاءت فجأة ثم انطفأت" },
  { forms: ["شاشته"], pic: "🖥️", meaning: "وجه زيزو المضيء" },
  { forms: ["ملاحظاتهم"], pic: "📝", meaning: "ما كتبوه عمّا رأوه" },
  { forms: ["تتضح"], pic: "🔍", meaning: "تصبح واضحة ومفهومة" },
];

const DIACRITICS = /[ً-ٰٟـ]/g;
export const normalize = (w: string) =>
  w
    .replace(DIACRITICS, "")
    .replace(/[«»"'.,،؛:!؟?…()]/g, "")
    .replace(/[أإآ]/g, "ا")
    .trim();

const index = new Map<string, WordInfo>();
for (const g of glossary) for (const f of g.forms) index.set(normalize(f), g);

/** Finds a word, trying it as written and without common prefixes. */
export function lookup(word: string): WordInfo | undefined {
  const w = normalize(word);
  const tries = [w, w.replace(/^[وفبلك]/, ""), w.replace(/^(وال|فال|بال|لل|ال)/, ""), w.replace(/^[وف]?(ال)?/, "")];
  for (const t of tries) {
    const hit = index.get(t);
    if (hit) return hit;
  }
  return undefined;
}

/* ------------------------------------------------------------------ games */

/**
 * After a story: a short, playful "do you remember?" round. Every word the
 * child sees is written here, so the team controls the wording fully.
 */
export type GameChoice = { label: string; pic?: string; hero?: CharacterId };
export type GameRound = { prompt: string; pic?: string; choices: GameChoice[]; answer: number; cheer: string };

export const storyGames: Record<string, { title: string; rounds: GameRound[] }> = {
  "jamool-and-the-lost-star": {
    title: "هيا نتذكّر الحكاية",
    rounds: [
      { prompt: "ماذا وجد جمّول على الرمل؟", choices: [{ label: "نجمة", pic: "⭐" }, { label: "تفاحة", pic: "🍎" }, { label: "كرة", pic: "⚽" }], answer: 0, cheer: "أحسنت! كانت نجمة صغيرة" },
      { prompt: "أين حمل جمّول النجمة؟", choices: [{ label: "في قبعته", pic: "🎩" }, { label: "في حقيبته", pic: "🎒" }, { label: "في يده", pic: "✋" }], answer: 1, cheer: "رائع! وضعها في حقيبته" },
      { prompt: "كيف شعرت النجمة في النهاية؟", choices: [{ label: "حزينة", pic: "😢" }, { label: "غاضبة", pic: "😠" }, { label: "سعيدة", pic: "😊" }], answer: 2, cheer: "صحيح! فرحت وقالت شكرًا" },
    ],
  },
  "thaloob-and-the-oasis-treasure": {
    title: "هيا نتذكّر الحكاية",
    rounds: [
      { prompt: "ماذا وجد ثعلوب تحت النخلة؟", choices: [{ label: "خريطة", pic: "🗺️" }, { label: "مفتاح", pic: "🔑" }, { label: "صندوق", pic: "📦" }], answer: 0, cheer: "أحسنت! خريطة قديمة" },
      { prompt: "كيف تحرّكت الصخرة؟", choices: [{ label: "دفعها ثعلوب وحده", pic: "🦊" }, { label: "دفعها الأصدقاء معًا", pic: "🤝" }, { label: "حملتها الريح", pic: "🌬️" }], answer: 1, cheer: "رائع! التعاون يصنع المعجزات" },
      { prompt: "ما الكنز الحقيقي؟", choices: [{ label: "الذهب", pic: "🪙" }, { label: "الأصدقاء", pic: "🫶" }, { label: "الألعاب", pic: "🧸" }], answer: 1, cheer: "صحيح! الأصدقاء أجمل كنز" },
    ],
  },
  "noor-and-the-seed-of-truth": {
    title: "هيا نتذكّر الحكاية",
    rounds: [
      { prompt: "ماذا انكسر في الحديقة؟", choices: [{ label: "إناء الزهور", pic: "🏺" }, { label: "النافذة", pic: "🪟" }, { label: "الكرسي", pic: "🪑" }], answer: 0, cheer: "أحسنت! إناء الزهور" },
      { prompt: "ماذا فعلت نور بعد ذلك؟", choices: [{ label: "اختبأت", pic: "🙈" }, { label: "قالت الحقيقة", pic: "🗣️" }, { label: "ذهبت للنوم", pic: "😴" }], answer: 1, cheer: "رائع! الصدق شجاعة" },
      { prompt: "ماذا نبت من البذور؟", choices: [{ label: "شجرة تفاح", pic: "🌳" }, { label: "زهرة الصدق", pic: "🌸" }, { label: "صبّار", pic: "🌵" }], answer: 1, cheer: "صحيح! زهرة الصدق" },
    ],
  },
  "maha-and-the-missing-colour": {
    title: "هيا نتذكّر الحكاية",
    rounds: [
      { prompt: "أي لون انتهى من علبة مها؟", choices: [{ label: "الأزرق", pic: "🔵" }, { label: "البرتقالي", pic: "🟠" }, { label: "الأخضر", pic: "🟢" }], answer: 1, cheer: "أحسنت! البرتقالي" },
      { prompt: "ماذا خلطت مها لتصنعه؟", choices: [{ label: "أحمر + أصفر", pic: "🔴🟡" }, { label: "أزرق + أبيض", pic: "🔵⚪" }, { label: "أخضر + أسود", pic: "🟢⚫" }], answer: 0, cheer: "رائع! أحمر وأصفر يصنعان البرتقالي" },
      { prompt: "ماذا رسمت مها؟", choices: [{ label: "بحرًا", pic: "🌊" }, { label: "غروب الشمس", pic: "🌅" }, { label: "قطة", pic: "🐱" }], answer: 1, cheer: "صحيح! غروب الشمس" },
    ],
  },
  "zizou-learns-to-ask": {
    title: "هيا نتذكّر الحكاية",
    rounds: [
      { prompt: "من سأل زيزو عن لون السماء؟", choices: [{ label: "جمّول", hero: "jamool" }, { label: "مها", hero: "maha" }, { label: "ثعلوب", hero: "thaloob" }], answer: 0, cheer: "أحسنت! جمّول هو من سأل" },
      { prompt: "ماذا نفعل حين لا نعرف؟", choices: [{ label: "نسأل ونبحث", pic: "🔍" }, { label: "نغضب", pic: "😠" }, { label: "نسكت", pic: "🤐" }], answer: 0, cheer: "رائع! نسأل ونبحث ونجرّب" },
      { prompt: "ماذا راقب الأصدقاء معًا؟", choices: [{ label: "المطر", pic: "🌧️" }, { label: "الغروب", pic: "🌅" }, { label: "القمر", pic: "🌕" }], answer: 1, cheer: "صحيح! راقبوا الغروب" },
    ],
  },
};
