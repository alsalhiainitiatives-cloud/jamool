/**
 * Card-by-card lessons for the pilot letters and numbers (أ، ب، ١، ٢).
 * Flat-vector art lives in public/assets/alphabet-flat/, recorded audio
 * in public/assets/audio/. Once approved, the rest of the alphabet follows
 * this same shape.
 */

export type Pic = { art: string; word: string; audio?: string };

export type QuizItem =
  | { type: "pick-picture"; prompt: string; options: Pic[]; answer: string }
  | { type: "pick-name"; prompt: string; picture: Pic; options: string[]; answer: string }
  | { type: "pick-glyph"; prompt: string; options: string[]; answer: string }
  | { type: "count"; prompt: string; art: string; count: number; options: string[]; answer: string }
  | { type: "pick-group"; prompt: string; art: string; groups: number[]; answer: number };

export type Lesson = {
  kind: "letter" | "number";
  glyph: string;
  /** Spoken name, e.g. «ألف», «واحد». */
  name: string;
  title: string;
  audio: string;
  /** Card 1: the picture that goes with it. */
  hero: Pic & { caption: string };
  /** Card 2 (letters): the letter at the start, middle and end of a word. */
  forms?: { label: string; form: string; pic: Pic; at: number }[];
  /** Card 2 (numbers): things to count. */
  count?: { art: string; phrase: string; audio: string };
  /** Accepted spoken answers for the pronunciation card. */
  accept: string[];
  quiz: QuizItem[];
  next?: { href: string; label: string };
};

const pic = (art: string, word: string, audio?: string): Pic => ({ art, word, audio });

export const lessons: Record<string, Lesson> = {
  "letters/1": {
    kind: "letter",
    glyph: "أ",
    name: "ألف",
    title: "حرف الألف",
    audio: "alif",
    hero: { ...pic("rabbit", "أرنب", "arnab"), caption: "أ … أرنب" },
    forms: [
      { label: "في أول الكلمة", form: "أ", pic: pic("lion", "أسد", "asad"), at: 0 },
      { label: "في وسط الكلمة", form: "ـأ", pic: pic("mouse", "فأر", "far"), at: 1 },
      { label: "في آخر الكلمة", form: "ـا", pic: pic("oryx", "مها", "maha"), at: 2 },
    ],
    accept: ["ألف", "الف", "أ", "ا", "اليف"],
    quiz: [
      { type: "pick-picture", prompt: "أيّ صورة تبدأ بحرف الألف؟", options: [pic("fish", "سمكة"), pic("rabbit", "أرنب"), pic("cat", "قطة")], answer: "أرنب" },
      { type: "pick-name", prompt: "ما اسم هذا الحيوان؟", picture: pic("lion", "أسد"), options: ["جمل", "أسد", "بطة"], answer: "أسد" },
      { type: "pick-glyph", prompt: "أين حرف الألف؟", options: ["ب", "أ", "ت"], answer: "أ" },
    ],
    next: { href: "/noor/letters/2", label: "حرف الباء" },
  },
  "letters/2": {
    kind: "letter",
    glyph: "ب",
    name: "باء",
    title: "حرف الباء",
    audio: "baa",
    hero: { ...pic("duck", "بطة", "batta"), caption: "ب … بطة" },
    forms: [
      { label: "في أول الكلمة", form: "بـ", pic: pic("house", "بيت", "bait"), at: 0 },
      { label: "في وسط الكلمة", form: "ـبـ", pic: pic("hat", "قبعة", "qubbaa"), at: 1 },
      { label: "في آخر الكلمة", form: "ـب", pic: pic("grapes", "عنب", "inab"), at: 2 },
    ],
    accept: ["باء", "با", "ب", "بي"],
    quiz: [
      { type: "pick-picture", prompt: "أيّ صورة تبدأ بحرف الباء؟", options: [pic("camel", "جمل"), pic("fish", "سمكة"), pic("duck", "بطة")], answer: "بطة" },
      { type: "pick-name", prompt: "ما اسم هذه الصورة؟", picture: pic("house", "بيت"), options: ["بيت", "قطة", "أسد"], answer: "بيت" },
      { type: "pick-glyph", prompt: "أين حرف الباء؟", options: ["ت", "ن", "ب"], answer: "ب" },
    ],
  },
  "numbers/1": {
    kind: "number",
    glyph: "١",
    name: "واحد",
    title: "العدد واحد",
    audio: "wahid",
    hero: { ...pic("apple", "تفاحة واحدة", "tuffaha-wahida"), caption: "١ … تفاحة واحدة" },
    count: { art: "apple", phrase: "تفاحة واحدة", audio: "tuffaha-wahida" },
    accept: ["واحد", "واحده", "1", "١"],
    quiz: [
      { type: "count", prompt: "كم تفاحة ترى؟", art: "apple", count: 1, options: ["٣", "١", "٢"], answer: "١" },
      { type: "pick-group", prompt: "أيّ صورة فيها بطة واحدة؟", art: "duck", groups: [2, 1, 3], answer: 1 },
      { type: "pick-glyph", prompt: "أين العدد واحد؟", options: ["٢", "٧", "١"], answer: "١" },
    ],
    next: { href: "/noor/numbers/2", label: "العدد اثنان" },
  },
  "numbers/2": {
    kind: "number",
    glyph: "٢",
    name: "اثنان",
    title: "العدد اثنان",
    audio: "ithnan",
    hero: { ...pic("duck", "بطتان", "battatan"), caption: "٢ … بطتان" },
    count: { art: "duck", phrase: "بطتان", audio: "battatan" },
    accept: ["اثنان", "اثنين", "إثنين", "اتنين", "2", "٢"],
    quiz: [
      { type: "count", prompt: "كم بطة ترى؟", art: "duck", count: 2, options: ["٢", "١", "٣"], answer: "٢" },
      { type: "pick-group", prompt: "أيّ صورة فيها تفاحتان؟", art: "apple", groups: [1, 3, 2], answer: 2 },
      { type: "pick-glyph", prompt: "أين العدد اثنان؟", options: ["١", "٢", "٦"], answer: "٢" },
    ],
  },
};

export const flatArt = (slug: string) => `/assets/alphabet-flat/${slug}.webp`;
export const audioSrc = (name: string) => `/assets/audio/${name}.mp3`;
