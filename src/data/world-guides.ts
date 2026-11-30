type Hero = "maha" | "noor" | "jamool";

export const guideHeroes = {
  maha: { name: "مها", pitch: 1.18, rate: 0.96, preferred: /zariyah|hoda|mageda|female/i },
  noor: { name: "نور", pitch: 1.35, rate: 0.86, preferred: /salma|fatima|female/i },
  jamool: { name: "جمّول", pitch: 1.07, rate: 0.94, preferred: /hamed|shakir|naayf|tarik|\bmale\b/i },
} satisfies Record<Hero, { name: string; pitch: number; rate: number; preferred: RegExp }>;

export type WorldGuide = { hero: Hero; text: string; audio?: string };

export const worldGuides: Record<string, WorldGuide> = {
  "/art": { hero: "maha", text: "أهلًا! أنا مَها. هَيّا نرسم بالألوان، أو نزرع قيمةً جميلةً في الحديقة." },
  "/art/studio": { hero: "maha", text: "أهلًا بك في مَرسَمي! اختر الرسمَ أو التلوينَ، وابدأ بلونك المفضّل." },
  "/art/draw": { hero: "maha", text: "اختر قلمًا من جانب الورقة. حرّك يدَك لترسم ما تتخيّل!" },
  "/art/color": { hero: "maha", text: "اختر رسمةً تُعجِبك، ثم اختر لونًا والمس الجزء الذي تريد تلوينَه." },
  "/values": { hero: "maha", text: "هذه حديقةُ القِيَم. اختر نبتةً، واقرأ حكايتَها لنزرعها معًا." },
  "/noor": { hero: "noor", text: "السّلامُ عليكم! أنا نُور. اختَر كوكبًا، وهَيّا نستمعُ ونُرَدِّدُ ونتعلَّم معًا." },
  "/noor/tardeed": { hero: "noor", text: "اختر سورةً قصيرةً. استَمِع إلى الآية، ثم رَدِّدْها بهدوء." },
  "/noor/tasmee": { hero: "noor", text: "اختر السورةَ التي حفظتَها. خُذ نفسًا هادئًا، ثم ابدأ التلاوة." },
  "/noor/letters": { hero: "noor", text: "اختر حرفًا لتسمع صوتَه. هل تعرف كلمةً تبدأ به؟" },
  "/noor/numbers": { hero: "noor", text: "اختر رقمًا. هَيّا نَعُدُّ الأشياءَ معًا!" },
  "/stories": { hero: "jamool", text: "أهلًا يا صديقي! أنا جَمُّول. في مكتبتي حكاياتٌ تُقرأ، وأخرى تُسمَعُ أو تُشاهَد." },
};

const coloringGuide: WorldGuide = { hero: "maha", text: "اختر قلمًا، والمس مساحةً في الرسمة. جرّب لونًا آخر حين تريد!" };
const plantingGuide: WorldGuide = { hero: "maha", text: "انظر إلى المرحلة الملوّنة، واضغط زِرَّ النشاط لتساعد نبتتَك على النموّ." };

export function getWorldGuide(path: string) {
  if (/^\/art\/color\/[^/]+$|^\/values\/[^/]+\/color$/.test(path)) return coloringGuide;
  if (/^\/values\/[^/]+$/.test(path) && path !== "/values") return plantingGuide;
  return worldGuides[path];
}

export const libraryGuideEvent = "jamool:library-guide";

const libraryGuides: Record<string, WorldGuide> = {
  all: { hero: "jamool", text: "إذا كنت تبحث عن حكايةٍ معيّنة، اكتب اسمَها أو قُلْه بالميكروفون." },
  story: { hero: "jamool", text: "اختر غلافًا يعجبُك، وافتح الكتابَ لتبدأ الحكاية." },
  audio: { hero: "jamool", text: "اختر حكايةً مسموعةً واضغط زرَّ التشغيل." },
  video: { hero: "jamool", text: "اختر فيديو واضغط زرَّ التشغيل لتبدأ المشاهدة." },
  photos: { hero: "jamool", text: "افتح مجموعةَ صور، وتَنَقَّلْ بين الصُّوَر بالأسهم." },
};

export function getLibraryGuide(filter: string) {
  return Object.hasOwn(libraryGuides, filter) ? libraryGuides[filter] : undefined;
}
