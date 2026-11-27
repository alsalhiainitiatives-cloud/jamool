import raw from "./surahs.json";

/**
 * Qur'anic text is stored verbatim in surahs.json exactly as fetched by
 * scripts/fetch-surahs.mjs (Tanzil Uthmani text via the Al Quran Cloud API).
 * Nothing here edits a verse; we only separate the opening basmala for
 * display, as printed mushafs do.
 */
export const surahSource = {
  text: "نص «تنزيل» بالرسم العثماني",
  via: "Al Quran Cloud API · quran-uthmani",
  url: "tanzil.net",
};

const plainNames: Record<number, string> = {
  1: "الفاتحة",
  103: "العصر",
  105: "الفيل",
  106: "قريش",
  107: "الماعون",
  108: "الكوثر",
  109: "الكافرون",
  110: "النصر",
  111: "المسد",
  112: "الإخلاص",
  113: "الفلق",
  114: "الناس",
};

const slugs: Record<number, string> = {
  1: "al-fatihah",
  103: "al-asr",
  105: "al-fil",
  106: "quraysh",
  107: "al-maun",
  108: "al-kawthar",
  109: "al-kafirun",
  110: "an-nasr",
  111: "al-masad",
  112: "al-ikhlas",
  113: "al-falaq",
  114: "an-nas",
};

export type Ayah = { number: number; text: string };
export type Surah = {
  number: number;
  slug: string;
  name: string;
  revelation: "مكية" | "مدنية";
  /** Basmala shown as a heading (it is verse 1 itself in Al-Fatihah). */
  basmala: string | null;
  ayahs: Ayah[];
};

const BOM = "﻿";
const fatihahFirst = raw[0].ayahs[0].text.replace(BOM, "");

export const surahs: Surah[] = raw.map((s) => {
  const ayahs = s.ayahs.map((a) => ({ number: a.number, text: a.text.replace(BOM, "") }));
  let basmala: string | null = null;
  if (s.number !== 1 && ayahs[0].text.startsWith(fatihahFirst + " ")) {
    basmala = fatihahFirst;
    ayahs[0] = { ...ayahs[0], text: ayahs[0].text.slice(fatihahFirst.length + 1) };
  }
  return {
    number: s.number,
    slug: slugs[s.number],
    name: plainNames[s.number],
    revelation: s.revelationType === "Medinan" ? "مدنية" : "مكية",
    basmala,
    ayahs,
  };
});

export const surahBySlug = (slug: string) => surahs.find((s) => s.slug === slug);

const indic = "٠١٢٣٤٥٦٧٨٩";
export const toIndic = (n: number) => String(n).replace(/\d/g, (d) => indic[Number(d)]);

/* ------------------------------------------------------------------
   Space journey: surahs grouped into three "solar systems" in the
   order children usually memorise them (Al-Fatihah, then from An-Nas
   backwards). Each surah is a planet orbiting its system's sun.
------------------------------------------------------------------- */

export type PlanetLook = {
  /** Base, band and shade colours of the planet sphere. */
  base: string;
  band: string;
  shade: string;
  /** Saturn-style ring. */
  ring?: boolean;
  /** Craters instead of bands (moon-like). */
  craters?: boolean;
};

export type SolarSystem = {
  id: string;
  name: string;
  tagline: string;
  sun: PlanetLook;
  slugs: string[];
};

export const solarSystems: SolarSystem[] = [
  {
    id: "noor",
    name: "مجرّة النور",
    tagline: "نبدأ رحلتنا بأمّ الكتاب والمعوّذات",
    sun: { base: "#FFC43D", band: "#F0563A", shade: "#E0862A" },
    slugs: ["al-fatihah", "an-nas", "al-falaq", "al-ikhlas"],
  },
  {
    id: "qamar",
    name: "مجرّة القمر",
    tagline: "سور قصيرة تحمل بشائر عظيمة",
    sun: { base: "#8D6BE8", band: "#5A3BB8", shade: "#4A2FA0", ring: true },
    slugs: ["al-masad", "an-nasr", "al-kafirun", "al-kawthar"],
  },
  {
    id: "shams",
    name: "مجرّة الشمس",
    tagline: "حكايات وعِبَر من سور الحكمة",
    sun: { base: "#1E9E96", band: "#7FD6C9", shade: "#0F6A64", craters: true },
    slugs: ["al-maun", "quraysh", "al-fil", "al-asr"],
  },
];

export const planetLooks: Record<string, PlanetLook> = {
  "al-fatihah": { base: "#F0563A", band: "#FFC43D", shade: "#B6351C" },
  "an-nas": { base: "#2F7BEA", band: "#8FC0FF", shade: "#1C56B3" },
  "al-falaq": { base: "#18A7C9", band: "#FFF4DE", shade: "#0B6C85", ring: true },
  "al-ikhlas": { base: "#5DAA3A", band: "#C6E9A8", shade: "#376F1D", craters: true },
  "al-masad": { base: "#F5A63A", band: "#F0563A", shade: "#95560A" },
  "an-nasr": { base: "#FFC43D", band: "#FFF4DE", shade: "#C98A12", ring: true },
  "al-kafirun": { base: "#E85D9C", band: "#FFC3DD", shade: "#A3306A", craters: true },
  "al-kawthar": { base: "#18A7C9", band: "#D3F1F8", shade: "#0B6C85" },
  "al-maun": { base: "#8D6BE8", band: "#ECE4FF", shade: "#5A3BB8", craters: true },
  quraysh: { base: "#F0563A", band: "#FFE0D6", shade: "#B6351C", ring: true },
  "al-fil": { base: "#9AA3C7", band: "#E3E7F7", shade: "#5E678F" },
  "al-asr": { base: "#F5A63A", band: "#FFE7BD", shade: "#95560A", craters: true },
};

/** Surahs in learning order (system by system). */
export const journey: Surah[] = solarSystems.flatMap((sys) => sys.slugs.map((slug) => surahBySlug(slug)!));

export const systemOf = (slug: string) => solarSystems.find((s) => s.slugs.includes(slug))!;

/** Progress ids recorded in lib/progress for each surah. */
export const surahProgressId = {
  read: (slug: string) => `tilawa:${slug}`,
  repeat: (slug: string) => `tardeed:${slug}`,
  memorised: (slug: string) => `hifz:${slug}`,
};
