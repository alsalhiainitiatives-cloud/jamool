import type { CharacterId } from "@/lib/brand-assets";

/**
 * The five heroes and their worlds, as the home page presents them.
 * Kept deliberately short: a name, one line, and things to open.
 */

export type SceneIcon = "book" | "star" | "cards" | "letters" | "maze" | "search" | "trophy" | "brush" | "heart" | "hands" | "gift" | "moon";

export type WorldItem = {
  title: string;
  tag: string;
  href: string;
  /** Card art: a story cover, a painted illustration, or a planet. */
  art:
    | { kind: "scene"; hero: CharacterId; icon: SceneIcon; from: string; to: string }
    | { kind: "planet"; galaxy: "tardeed" | "tasmee" | "letters" | "numbers" };
};

export type World = {
  hero: CharacterId;
  name: string;
  /** Pill under the arch in the "choose your world" row. */
  pill: string;
  href: string;
  /** Colours of the hero's world (arch, cover cloth, accents). */
  color: string;
  deep: string;
  light: string;
  /** Page colour of the whole home page while this hero's slide is showing. */
  page: string;
  /** One line for the book-cover slide. */
  tagline: string;
  /** Section heading in the hero's own world band, and a short subline. */
  title: string;
  sub: string;
  icon: "book" | "puzzle" | "spark" | "moon" | "brush";
  items: WorldItem[];
};

export const worlds: World[] = [
  {
    hero: "jamool",
    name: "جمّول",
    pill: "الحكايات",
    href: "/stories",
    color: "#F5A63A",
    deep: "#B8650E",
    light: "#FFE7BD",
    page: "#A85B12",
    tagline: "جمل صغير فضولي، يحمل حقيبته ويأخذك إلى عالم الحكايات والكتب.",
    title: "قصص تأخذك في رحلة",
    sub: "اختر حكاية وانطلق مع جمّول.",
    icon: "book",
    items: [
      { title: "جمّول والنجمة الضائعة", tag: "مغامرة", href: "/stories/jamool-and-the-lost-star", art: { kind: "scene", hero: "jamool", icon: "star", from: "#FFD58A", to: "#F5A63A" } },
      { title: "ثعلوب وكنز الواحة", tag: "ذكاء", href: "/stories/thaloob-and-the-oasis-treasure", art: { kind: "scene", hero: "thaloob", icon: "gift", from: "#FFC7B5", to: "#F0563A" } },
      { title: "نور وبذرة الصدق", tag: "قيم", href: "/stories/noor-and-the-seed-of-truth", art: { kind: "scene", hero: "noor", icon: "heart", from: "#D9CCFF", to: "#8D6BE8" } },
      { title: "مها واللون الناقص", tag: "خيال", href: "/stories/maha-and-the-missing-colour", art: { kind: "scene", hero: "maha", icon: "brush", from: "#BFEDE3", to: "#1E9E96" } },
      { title: "زيزو يتعلّم كيف يسأل", tag: "فضول", href: "/stories/zizou-learns-to-ask", art: { kind: "scene", hero: "zizou", icon: "moon", from: "#C6DCFF", to: "#2F7BEA" } },
    ],
  },
  {
    hero: "thaloob",
    name: "ثعلوب",
    pill: "التحدّي",
    href: "/thaloob",
    color: "#F0563A",
    deep: "#A8301A",
    light: "#FFE0D6",
    page: "#A8361F",
    tagline: "ثعلب الصحراء الذكي، يحب الألغاز والألعاب ولا يرفض تحديًا أبدًا.",
    title: "ألعاب وتحديات",
    sub: "هل تستطيع أن تغلب ثعلوب؟",
    icon: "puzzle",
    items: [
      { title: "سر الكنز المفقود", tag: "ألغاز", href: "/games/treasure", art: { kind: "scene", hero: "thaloob", icon: "gift", from: "#FFC7B5", to: "#F0563A" } },
      { title: "صيد الحروف", tag: "كلمات", href: "/games/letter-hunt", art: { kind: "scene", hero: "jamool", icon: "letters", from: "#C6DCFF", to: "#2F7BEA" } },
      { title: "متاهة الواحة", tag: "أحاجي", href: "/games/oasis-maze", art: { kind: "scene", hero: "maha", icon: "maze", from: "#CDEFB8", to: "#5DAA3A" } },
      { title: "أين الاختلاف؟", tag: "تركيز", href: "/games/spot-the-difference", art: { kind: "scene", hero: "noor", icon: "search", from: "#D9CCFF", to: "#8D6BE8" } },
      { title: "تحدي بيئتنا", tag: "مسابقة", href: "/competitions", art: { kind: "scene", hero: "zizou", icon: "trophy", from: "#FFE7A3", to: "#F5A63A" } },
    ],
  },
  {
    hero: "zizou",
    name: "زيزو",
    pill: "الذكاء",
    href: "/ai",
    color: "#2F7BEA",
    deep: "#1A4FA6",
    light: "#DBE9FF",
    page: "#1F4FA8",
    tagline: "روبوت ودود يحوّل خيالك إلى قصة، ويكتب حكاية بطلها أنت.",
    title: "قصتك بطلها أنت",
    sub: "زيزو يكتب لك حكاية من خيالك.",
    icon: "spark",
    items: [
      { title: "قصة باسمي", tag: "قصتي", href: "/ai", art: { kind: "scene", hero: "zizou", icon: "book", from: "#C6DCFF", to: "#2F7BEA" } },
      { title: "قصة من خيالي", tag: "خيال", href: "/ai", art: { kind: "scene", hero: "zizou", icon: "moon", from: "#D9CCFF", to: "#8D6BE8" } },
      { title: "مغامرة في الفضاء", tag: "فضاء", href: "/ai", art: { kind: "scene", hero: "zizou", icon: "star", from: "#FFE7A3", to: "#F5A63A" } },
    ],
  },
  {
    hero: "noor",
    name: "نور",
    pill: "القرآن والحروف",
    href: "/noor",
    color: "#8D6BE8",
    deep: "#5A3BB8",
    light: "#ECE4FF",
    page: "#4A33A6",
    tagline: "هدهد حكيمة، تأخذك إلى مجرّات القرآن والحروف والأعداد.",
    title: "مجرّات نور",
    sub: "نردّد ونحفظ ونتعلّم معًا.",
    icon: "moon",
    items: [
      { title: "ترديد الآيات", tag: "قرآن", href: "/noor/tardeed", art: { kind: "planet", galaxy: "tardeed" } },
      { title: "تسميع الآيات", tag: "قرآن", href: "/noor/tasmee", art: { kind: "planet", galaxy: "tasmee" } },
      { title: "أحرف الهجاء", tag: "حروف", href: "/noor/letters", art: { kind: "planet", galaxy: "letters" } },
      { title: "الأعداد", tag: "أرقام", href: "/noor/numbers", art: { kind: "planet", galaxy: "numbers" } },
    ],
  },
  {
    hero: "maha",
    name: "مها",
    pill: "الفن والقيم",
    href: "/art",
    color: "#1E9E96",
    deep: "#0F6A64",
    light: "#D5F0EA",
    page: "#0E6E68",
    tagline: "فنانة الألوان، ترسم معك وتزرع في قلبك أجمل القيم.",
    title: "ألوان وقيم",
    sub: "ارسم ولوّن، وازرع القيم مع مها.",
    icon: "brush",
    items: [
      { title: "الرسم والتلوين", tag: "فن", href: "/art", art: { kind: "scene", hero: "maha", icon: "brush", from: "#BFEDE3", to: "#1E9E96" } },
      { title: "الصدق", tag: "قيمة", href: "/values", art: { kind: "scene", hero: "noor", icon: "heart", from: "#D9CCFF", to: "#8D6BE8" } },
      { title: "التعاون", tag: "قيمة", href: "/values", art: { kind: "scene", hero: "thaloob", icon: "hands", from: "#FFC7B5", to: "#F0563A" } },
      { title: "الكرم", tag: "قيمة", href: "/values", art: { kind: "scene", hero: "jamool", icon: "gift", from: "#FFE7A3", to: "#F5A63A" } },
    ],
  },
];

export const worldByHero = Object.fromEntries(worlds.map((w) => [w.hero, w])) as Record<CharacterId, World>;
