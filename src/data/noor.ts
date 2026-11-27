import { letters, numbers } from "./letters";
import type { PlanetLook } from "./surahs";

/** Noor's world: four galaxies, each a map of planets. */
export type NoorGalaxyId = "tardeed" | "tasmee" | "letters" | "numbers";

export type NoorGalaxy = {
  id: NoorGalaxyId;
  href: string;
  name: string;
  tagline: string;
  description: string;
  look: PlanetLook;
};

export const noorGalaxies: NoorGalaxy[] = [
  {
    id: "tardeed",
    href: "/noor/tardeed",
    name: "مجرّة ترديد الآيات",
    tagline: "استمع وردّد واحفظ",
    description: "يقرأ الشيخ الآية، وتردّدها بعده حتى تحفظها.",
    look: { base: "#FFC43D", band: "#F0563A", shade: "#E0862A" },
  },
  {
    id: "tasmee",
    href: "/noor/tasmee",
    name: "مجرّة تسميع الآيات",
    tagline: "اقرأ من حفظك",
    description: "صفحة المصحف فارغة، وكلما قرأت ظهرت الكلمات.",
    look: { base: "#8D6BE8", band: "#ECE4FF", shade: "#5A3BB8", ring: true },
  },
  {
    id: "letters",
    href: "/noor/letters",
    name: "مجرّة أحرف الهجاء",
    tagline: "ثمانية وعشرون كوكبًا",
    description: "لكل حرف كوكب، نتعرّف على شكله وصوته وكلمة تبدأ به.",
    look: { base: "#1E9E96", band: "#7FD6C9", shade: "#0F6A64", craters: true },
  },
  {
    id: "numbers",
    href: "/noor/numbers",
    name: "مجرّة الأعداد",
    tagline: "نعدّ النجوم معًا",
    description: "عشرة كواكب، نعدّ في كل منها النجوم واحدة واحدة.",
    look: { base: "#2F7BEA", band: "#8FC0FF", shade: "#1C56B3" },
  },
];

export const noorGalaxyById = Object.fromEntries(noorGalaxies.map((g) => [g.id, g])) as Record<NoorGalaxyId, NoorGalaxy>;

/* Palette cycled across letter and number planets. */
export const planetPalette: PlanetLook[] = [
  { base: "#F0563A", band: "#FFC43D", shade: "#B6351C" },
  { base: "#2F7BEA", band: "#8FC0FF", shade: "#1C56B3" },
  { base: "#18A7C9", band: "#FFF4DE", shade: "#0B6C85", ring: true },
  { base: "#5DAA3A", band: "#C6E9A8", shade: "#376F1D", craters: true },
  { base: "#F5A63A", band: "#F0563A", shade: "#95560A" },
  { base: "#E85D9C", band: "#FFC3DD", shade: "#A3306A", craters: true },
  { base: "#8D6BE8", band: "#ECE4FF", shade: "#5A3BB8" },
  { base: "#FFC43D", band: "#FFF4DE", shade: "#C98A12", ring: true },
  { base: "#9AA3C7", band: "#E3E7F7", shade: "#5E678F" },
  { base: "#1E9E96", band: "#7FD6C9", shade: "#0F6A64" },
];

export const letterSystems = [
  { id: "l1", name: "كوكبة أ – خ", tagline: "أول الحروف", sun: { base: "#FFC43D", band: "#F0563A", shade: "#E0862A" } },
  { id: "l2", name: "كوكبة د – ص", tagline: "حروف تمشي معًا", sun: { base: "#8D6BE8", band: "#5A3BB8", shade: "#4A2FA0", ring: true } },
  { id: "l3", name: "كوكبة ض – ق", tagline: "حروف لها نقاط وأسنان", sun: { base: "#1E9E96", band: "#7FD6C9", shade: "#0F6A64", craters: true } },
  { id: "l4", name: "كوكبة ك – ي", tagline: "آخر الرحلة", sun: { base: "#F0563A", band: "#FFE0D6", shade: "#B6351C" } },
].map((s, i) => ({ ...s, items: letters.slice(i * 7, i * 7 + 7).map((l, j) => ({ index: i * 7 + j, letter: l })) }));

export const numberSystems = [
  { id: "n1", name: "كوكبة ١ – ٥", tagline: "نعدّ على أصابع يد واحدة", sun: { base: "#FFC43D", band: "#F0563A", shade: "#E0862A" } },
  { id: "n2", name: "كوكبة ٦ – ١٠", tagline: "نعدّ باليدين معًا", sun: { base: "#2F7BEA", band: "#8FC0FF", shade: "#1C56B3", ring: true } },
].map((s, i) => ({ ...s, items: numbers.slice(i * 5, i * 5 + 5) }));

export const letterProgressId = (index: number) => `harf:${index + 1}`;
export const numberProgressId = (value: number) => `adad:${value}`;
