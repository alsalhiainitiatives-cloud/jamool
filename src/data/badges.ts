import type { SectionId } from "@/lib/brand-assets";

export type Badge = {
  id: string;
  name: string;
  hint: string;
  section: SectionId;
  /** Earned when at least `count` completed activity ids start with `prefix`. */
  prefix: string;
  count: number;
};

export const badges: Badge[] = [
  { id: "reader", name: "قارئ الحكايات", hint: "أكمل قراءة قصة واحدة", section: "stories", prefix: "story:", count: 1 },
  { id: "bookworm", name: "دودة الكتب", hint: "اقرأ ثلاث قصص", section: "stories", prefix: "story:", count: 3 },
  { id: "rememberer", name: "ذاكرة ذهبية", hint: "العب «هيا نتذكّر» بعد قصة", section: "stories", prefix: "storygame:", count: 1 },
  { id: "watcher", name: "مشاهد ذكي", hint: "شاهد فيديو حتى النهاية", section: "stories", prefix: "watch:", count: 1 },
  { id: "listener", name: "أذن صاغية", hint: "استمع إلى حكاية كاملة", section: "stories", prefix: "listen:", count: 1 },
  { id: "explorer", name: "مستكشف الصور", hint: "شاهد كل صور ألبوم", section: "stories", prefix: "photos:", count: 1 },
  { id: "letters", name: "صديق الحروف", hint: "أنهِ نشاطًا في الحروف أو الأرقام", section: "learn", prefix: "learn:", count: 1 },
  { id: "hafiz", name: "حافظ صغير", hint: "سمّع سورة من قصار السور من حفظك", section: "surahs", prefix: "hifz:", count: 1 },
  { id: "treasure-step", name: "مستكشف شجاع", hint: "افتح بوابة الأنماط في مغامرة الكنز", section: "games", prefix: "treasure:level-", count: 1 },
  { id: "treasure", name: "صائد الكنوز", hint: "اكشف سر الكنز المفقود بمستوياته الستة", section: "games", prefix: "treasure:level-", count: 6 },
  { id: "tug-win", name: "بطل شدّ الحبل", hint: "اربح مباراة في «شدّ الحبل»", section: "games", prefix: "mathtug:win", count: 1 },
  { id: "tug-master", name: "سيّد العمليات", hint: "أتقن ثلاث عمليات حسابية في «شدّ الحبل»", section: "games", prefix: "mathtug:op-", count: 3 },
  { id: "run-first", name: "أول مغامرة", hint: "أكمل أول مرحلة في «ثعلوب وصائد الكنوز»", section: "games", prefix: "thaaloob-run:", count: 1 },
  { id: "run-forest", name: "مستكشف الغابة", hint: "أكمل مراحل الغابة السحرية العشر", section: "games", prefix: "thaaloob-run:forest-", count: 10 },
  { id: "run-oasis", name: "صديق الواحة", hint: "أكمل مراحل واحة الصحراء العشر", section: "games", prefix: "thaaloob-run:desert-", count: 10 },
  { id: "run-worlds", name: "مستكشف العوالم", hint: "أكمل مراحل العوالم الخمسة كلها", section: "games", prefix: "thaaloob-run:", count: 50 },
  { id: "artist", name: "رسّام صغير", hint: "احفظ لوحة من رسمك", section: "art", prefix: "art:", count: 1 },
  { id: "gardener", name: "بستاني القيم", hint: "العب «ماذا تفعل؟» في القيم الست", section: "values", prefix: "storygame:value-", count: 6 },
  { id: "harvester", name: "قاطف الثمار", hint: "اقطف ثمار قيمة حتى النهاية", section: "values", prefix: "harvest:value-", count: 1 },
  { id: "garden-keeper", name: "حديقة مزهرة", hint: "اقطف ثمار القيم الست", section: "values", prefix: "harvest:value-", count: 6 },
  { id: "colorist", name: "ملوّن ماهر", hint: "لوّن ثلاث رسومات حتى النهاية", section: "art", prefix: "color:", count: 3 },
  { id: "challenger", name: "نجم التحديات", hint: "أكمل تحديًا تدريبيًا", section: "competitions", prefix: "challenge:", count: 1 },
];

/** Section-level progress shown as gentle, non-competitive tracks. */
export const tracks: { section: SectionId; label: string; prefix: string; total: number }[] = [
  { section: "stories", label: "قصص قرأتها", prefix: "story:", total: 5 },
  { section: "learn", label: "أنشطة الحروف والأرقام", prefix: "learn:", total: 2 },
  { section: "surahs", label: "سور سمّعتها", prefix: "hifz:", total: 12 },
  { section: "surahs", label: "سور ردّدتها", prefix: "tardeed:", total: 12 },
  { section: "learn", label: "حروف تعرّفت عليها", prefix: "harf:", total: 28 },
  { section: "learn", label: "أعداد عددتها", prefix: "adad:", total: 10 },
  { section: "values", label: "قيم زرعتها", prefix: "storygame:value-", total: 6 },
  { section: "competitions", label: "تحديات أكملتها", prefix: "challenge:", total: 2 },
];
