export type Letter = {
  char: string;
  name: string;
  /** The picture word: drawn as the letter's illustration. */
  word: string;
  /** Illustration slug in public/assets/alphabet/. */
  art: string;
  /** Example words with the letter at the start, middle and end. */
  examples: [string, string, string];
  /** Does not join to the following letter (no initial/medial form). */
  nonJoining?: boolean;
};

export const letters: Letter[] = [
  { char: "أ", name: "ألف", word: "أرنب", art: "rabbit", examples: ["أسد", "باب", "عصا"], nonJoining: true },
  { char: "ب", name: "باء", word: "بطة", art: "duck", examples: ["بيت", "حبل", "عنب"] },
  { char: "ت", name: "تاء", word: "تفاحة", art: "apple", examples: ["تمر", "كتاب", "بيت"] },
  { char: "ث", name: "ثاء", word: "ثعلب", art: "fox", examples: ["ثوب", "مثلث", "ليث"] },
  { char: "ج", name: "جيم", word: "جمل", art: "camel", examples: ["جبل", "نجمة", "دجاج"] },
  { char: "ح", name: "حاء", word: "حوت", art: "whale", examples: ["حصان", "بحر", "تفاح"] },
  { char: "خ", name: "خاء", word: "خروف", art: "sheep", examples: ["خبز", "نخلة", "بطيخ"] },
  { char: "د", name: "دال", word: "دب", art: "bear", examples: ["ديك", "مدرسة", "ولد"], nonJoining: true },
  { char: "ذ", name: "ذال", word: "ذرة", art: "corn", examples: ["ذهب", "حذاء", "تلميذ"], nonJoining: true },
  { char: "ر", name: "راء", word: "رمان", art: "pomegranate", examples: ["ريشة", "برتقال", "قمر"], nonJoining: true },
  { char: "ز", name: "زاي", word: "زرافة", art: "giraffe", examples: ["زيتون", "موزة", "خبز"], nonJoining: true },
  { char: "س", name: "سين", word: "سمكة", art: "fish", examples: ["سفينة", "مسجد", "شمس"] },
  { char: "ش", name: "شين", word: "شمس", art: "sun", examples: ["شجرة", "مشط", "ريش"] },
  { char: "ص", name: "صاد", word: "صقر", art: "falcon", examples: ["صندوق", "عصفور", "قفص"] },
  { char: "ض", name: "ضاد", word: "ضفدع", art: "frog", examples: ["ضوء", "بيضة", "أرض"] },
  { char: "ط", name: "طاء", word: "طاووس", art: "peacock", examples: ["طبل", "بطة", "قط"] },
  { char: "ظ", name: "ظاء", word: "ظرف", art: "envelope", examples: ["ظل", "نظارة", "حفظ"] },
  { char: "ع", name: "عين", word: "عنب", art: "grapes", examples: ["عصفور", "نعامة", "ضفدع"] },
  { char: "غ", name: "غين", word: "غزال", art: "gazelle", examples: ["غيمة", "ببغاء", "دماغ"] },
  { char: "ف", name: "فاء", word: "فراشة", art: "butterfly", examples: ["فيل", "تفاح", "خروف"] },
  { char: "ق", name: "قاف", word: "قمر", art: "moon", examples: ["قلم", "بقرة", "طبق"] },
  { char: "ك", name: "كاف", word: "كتاب", art: "book", examples: ["كرة", "سمكة", "ديك"] },
  { char: "ل", name: "لام", word: "ليمون", art: "lemon", examples: ["لبن", "قلم", "فيل"] },
  { char: "م", name: "ميم", word: "موزة", art: "banana", examples: ["مفتاح", "نمر", "قلم"] },
  { char: "ن", name: "نون", word: "نخلة", art: "palm", examples: ["نمر", "عنب", "لبن"] },
  { char: "هـ", name: "هاء", word: "هدهد", art: "hoopoe", examples: ["هلال", "نهر", "وجه"] },
  { char: "و", name: "واو", word: "وردة", art: "rose", examples: ["ولد", "حوت", "دلو"], nonJoining: true },
  { char: "ي", name: "ياء", word: "يمامة", art: "dove", examples: ["يد", "بيت", "كرسي"] },
];

/** Illustration for a letter's picture word. */
export const letterArt = (l: Letter) => `/assets/alphabet/${l.art}.webp`;

/** Letters that are easy to confuse, used as quiz distractors. */
export const lookAlikes = [["ب", "ت", "ث", "ن", "ي"], ["ج", "ح", "خ"], ["د", "ذ"], ["ر", "ز"], ["س", "ش"], ["ص", "ض"], ["ط", "ظ"], ["ع", "غ"], ["ف", "ق"], ["ك", "ل"], ["م", "هـ"], ["أ", "و"]];

const ZWJ = "‍";

/** Positional forms, produced with zero-width joiners so the font shapes them. */
export function letterForms(letter: Letter) {
  const base = letter.char === "هـ" ? "ه" : letter.char === "أ" ? "ا" : letter.char;
  const forms = [{ label: "منفردًا", text: letter.char === "هـ" ? "ه" : letter.char }];
  if (!letter.nonJoining) {
    forms.push({ label: "في البداية", text: base + ZWJ }, { label: "في الوسط", text: ZWJ + base + ZWJ });
  }
  forms.push({ label: "في النهاية", text: ZWJ + base });
  return forms;
}

export type NumberCard = {
  value: number;
  indic: string;
  name: string;
  /** Other ways a child (or a recogniser) may say it. */
  spoken: string[];
  /** What we count on this planet: illustration slug and its singular noun. */
  art: string;
  noun: string;
};

export const numbers: NumberCard[] = [
  { value: 1, indic: "١", name: "واحد", spoken: ["واحد", "واحده"], art: "whale", noun: "حوت" },
  { value: 2, indic: "٢", name: "اثنان", spoken: ["اثنان", "اثنين", "اثنتان", "اثنتين"], art: "rabbit", noun: "أرنب" },
  { value: 3, indic: "٣", name: "ثلاثة", spoken: ["ثلاثه", "ثلاث"], art: "duck", noun: "بطة" },
  { value: 4, indic: "٤", name: "أربعة", spoken: ["اربعه", "اربع"], art: "apple", noun: "تفاحة" },
  { value: 5, indic: "٥", name: "خمسة", spoken: ["خمسه", "خمس"], art: "fish", noun: "سمكة" },
  { value: 6, indic: "٦", name: "ستة", spoken: ["سته", "ست"], art: "butterfly", noun: "فراشة" },
  { value: 7, indic: "٧", name: "سبعة", spoken: ["سبعه", "سبع"], art: "lemon", noun: "ليمونة" },
  { value: 8, indic: "٨", name: "ثمانية", spoken: ["ثمانيه", "ثمان", "ثماني"], art: "rose", noun: "وردة" },
  { value: 9, indic: "٩", name: "تسعة", spoken: ["تسعه", "تسع"], art: "dove", noun: "يمامة" },
  { value: 10, indic: "١٠", name: "عشرة", spoken: ["عشره", "عشر"], art: "banana", noun: "موزة" },
];

export const artSrc = (slug: string) => `/assets/alphabet/${slug}.webp`;

export type Level = "easy" | "medium";
export const levels: { value: Level; label: string }[] = [
  { value: "easy", label: "سهل · ٣ – ٥ سنوات" },
  { value: "medium", label: "متوسط · ٦ – ٨ سنوات" },
];
