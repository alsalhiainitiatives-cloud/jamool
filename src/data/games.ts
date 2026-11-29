/** Library shelves (one game can sit on several). */
export type GameCategory = "educational" | "intelligence" | "multiplayer" | "interactive" | "puzzles" | "adventure";
export const gameCategories: { value: GameCategory; label: string }[] = [
  { value: "educational", label: "الألعاب التعليمية" },
  { value: "intelligence", label: "ألعاب الذكاء" },
  { value: "multiplayer", label: "الألعاب الجماعية" },
  { value: "interactive", label: "الألعاب التفاعلية" },
  { value: "puzzles", label: "الألغاز" },
  { value: "adventure", label: "المغامرات الفردية" },
];

export type Game = {
  slug: string;
  title: string;
  blurb: string;
  categories: GameCategory[];
  ages: string;
  /** Only `ready` games are playable; the rest are honestly marked as planned. */
  status: "ready" | "planned";
  howTo: string[];
  skills: string[];
  /** Cover art (16:9). */
  cover?: string;
  /** Tall art for the featured banner. */
  poster?: string;
  /** Marked as new on the shelf. */
  isNew?: boolean;
  /** A game with its own route (e.g. the treasure adventure). */
  href?: string;
  /** Shown as the featured adventure at the top of the games world. */
  featured?: boolean;
  /** Shows the child's saved progress on the card. */
  progress?: "thaaloob-run";
};

export const games: Game[] = [
  {
    slug: "math-tug",
    title: "شدّ الحبل",
    blurb: "فريقان وحبل واحد: كل إجابة صحيحة تشدّ الحبل نحو فريقك! العب ضد ثعلوب أو مع صديقك.",
    categories: ["educational", "multiplayer", "intelligence"],
    ages: "٤ – ١٥ سنة",
    status: "ready",
    howTo: [],
    skills: ["الحساب", "سرعة التفكير", "اللعب مع صديق"],
    cover: "/assets/thaloob/mathtug/ready.webp",
    href: "/games/math-tug",
    isNew: true,
  },
  {
    slug: "treasure",
    title: "ثعلوب وسر الكنز المفقود",
    blurb: "خريطة غامضة وستة أماكن، في كل مكان لغز: أنماط وذاكرة ومتاهة وترتيب وظلال، ثم الكنز!",
    categories: ["puzzles", "intelligence", "educational"],
    ages: "٦ – ١٠ سنوات",
    status: "ready",
    howTo: [],
    skills: ["الأنماط", "الذاكرة", "التخطيط", "الترتيب", "الملاحظة"],
    cover: "/assets/thaloob/game/bg-gate.webp",
    poster: "/assets/thaloob/game/map.webp",
    href: "/games/treasure",
    featured: true,
  },
  {
    slug: "thaaloob-run",
    title: "ثعلوب وصائد الكنوز",
    blurb: "مغامرة جري ثلاثية الأبعاد عبر خمسة عوالم: اقفز وانزلق وغيّر طريقك، واجمع العملات والجواهر ومفاتيح الكنوز.",
    categories: ["adventure", "interactive"],
    ages: "٤ – ١٥ سنة",
    status: "ready",
    howTo: [],
    skills: ["سرعة الاستجابة", "التركيز", "التخطيط"],
    cover: "/assets/thaloob/run/cover.webp",
    href: "/games/thaaloob-run",
    isNew: true,
    progress: "thaaloob-run",
  },
  {
    slug: "letter-hunt",
    title: "صيد الحروف",
    blurb: "حروف تتطاير في الواحة، فالتقط الحرف المطلوب قبل أن يختفي.",
    categories: ["educational", "interactive"],
    ages: "٥ – ٨ سنوات",
    status: "planned",
    howTo: [],
    skills: ["تمييز الحروف", "سرعة الملاحظة"],
  },
  {
    slug: "oasis-maze",
    title: "متاهة الواحة",
    blurb: "ساعد جمّول على الوصول إلى عين الماء عبر طرق الكثبان.",
    categories: ["puzzles", "intelligence"],
    ages: "٦ – ١٠ سنوات",
    status: "planned",
    howTo: [],
    skills: ["التخطيط", "حل المشكلات"],
  },
  {
    slug: "spot-the-difference",
    title: "أين الاختلاف؟",
    blurb: "صورتان متشابهتان، وبينهما فروق صغيرة تنتظر عينًا ذكية.",
    categories: ["intelligence", "interactive"],
    ages: "٥ – ١٢ سنة",
    status: "planned",
    howTo: [],
    skills: ["قوة الملاحظة", "التركيز"],
  },
];

export const gameBySlug = (slug: string) => games.find((g) => g.slug === slug && !g.href);
export const gameHref = (g: Game) => g.href ?? `/games/${g.slug}`;
export const categoryLabel = (c: GameCategory) => gameCategories.find((x) => x.value === c)!.label;
export const gameCategoryText = (g: Game) => g.categories.map(categoryLabel).join(" · ");
