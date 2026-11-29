/**
 * The five worlds. Everything that makes a world feel different lives here as
 * data: its names, palette, the props that play each obstacle role, which
 * obstacle roles it may use, and its music. Adding a world is adding an entry
 * (plus its scenery builder in the renderer, see docs/thaloob/THAALOOB-RUN.md).
 */
export type WorldId = "forest" | "desert" | "village" | "crystal" | "sky";

export type Palette = {
  skyTop: string;
  skyBottom: string;
  fog: string;
  sun: string;
  ground: string;
  groundDeep: string;
  path: string;
  pathEdge: string;
  accent: string;
  /** Hemisphere light: sky and ground tints. */
  hemiSky: string;
  hemiGround: string;
};

export type MusicSpec = {
  /** Beats per minute. */
  bpm: number;
  /** Scale in semitones from the root. */
  scale: number[];
  /** Root note as a MIDI number. */
  root: number;
  lead: "flute" | "oud" | "qanun" | "bells" | "pad";
  drums: "soft" | "darbuka" | "tabl" | "shimmer" | "airy";
  /** Melody as scale degrees per eighth note; -1 is a rest. */
  melody: number[];
  bass: number[];
};

export type World = {
  id: WorldId;
  index: number;
  name: string;
  short: string;
  blurb: string;
  palette: Palette;
  /** Names of the props that play each role; the renderer draws them. */
  props: { low: string[]; high: string[]; block: string[]; gap: string[]; mover: string[] };
  music: MusicSpec;
  /** Coin colour of the badge for this world. */
  badge: string;
};

export const worlds: World[] = [
  {
    id: "forest",
    index: 0,
    name: "الغابة السحرية",
    short: "الغابة",
    blurb: "أشجار عملاقة وجسور خشبية وشلالات وفراشات، وهنا تبدأ الرحلة.",
    palette: {
      skyTop: "#5FB8F0", skyBottom: "#D8F3FF", fog: "#BFE6F2", sun: "#FFF1C9",
      ground: "#6CC04A", groundDeep: "#3E8F33", path: "#C99A62", pathEdge: "#8A6236", accent: "#FFD34E",
      hemiSky: "#DDF4FF", hemiGround: "#5C8A3A",
    },
    props: { low: ["log", "stump", "mushrooms"], high: ["branch", "vineArch"], block: ["bigTree", "boulder"], gap: ["stream"], mover: ["rollingLog"] },
    music: {
      bpm: 112, root: 67, scale: [0, 2, 4, 7, 9], lead: "flute", drums: "soft",
      melody: [0, 2, 4, 2, 3, -1, 4, 3, 2, 1, 0, 1, 2, -1, -1, -1, 4, 3, 4, 5, 4, 2, 3, -1, 2, 1, 2, 3, 1, -1, 0, -1],
      bass: [0, 0, 3, 3, 4, 4, 3, 3],
    },
    badge: "#5DAA3A",
  },
  {
    id: "desert",
    index: 1,
    name: "واحة الصحراء",
    short: "الواحة",
    blurb: "كثبان ذهبية ونخيل وعين ماء، وأقواس عربية تحرس الطريق.",
    palette: {
      skyTop: "#4AA3E8", skyBottom: "#FFE8BF", fog: "#F6D9A6", sun: "#FFF5D6",
      ground: "#F0C774", groundDeep: "#D69B4A", path: "#E9B967", pathEdge: "#B97E3A", accent: "#2FB7A8",
      hemiSky: "#FFF1D8", hemiGround: "#C98E43",
    },
    props: { low: ["sandRock", "jars", "cactusLow"], high: ["tentBanner", "palmArch"], block: ["bigRock", "archWall"], gap: ["quicksand"], mover: ["cart"] },
    music: {
      // Hijaz flavour: root, flat second, raised third.
      bpm: 118, root: 62, scale: [0, 1, 4, 5, 7, 8, 10], lead: "oud", drums: "darbuka",
      melody: [0, 1, 2, 1, 2, 3, 4, -1, 3, 2, 1, 2, 1, 0, -1, -1, 4, 5, 4, 3, 2, 3, 2, 1, 2, 1, 0, 1, 0, -1, -1, -1],
      bass: [0, 0, 4, 4, 3, 3, 0, 4],
    },
    badge: "#E9B967",
  },
  {
    id: "village",
    index: 2,
    name: "القرية التراثية",
    short: "القرية",
    blurb: "بيوت طينية نجدية وأبواب خشبية ملوّنة وفوانيس وسوق قديم.",
    palette: {
      skyTop: "#7AB6E6", skyBottom: "#FCE3C2", fog: "#EED2AE", sun: "#FFE9C2",
      ground: "#D9A86C", groundDeep: "#A97441", path: "#CDB08A", pathEdge: "#8E6E4B", accent: "#E2473D",
      hemiSky: "#FFEBD0", hemiGround: "#A07448",
    },
    props: { low: ["crate", "sacks", "dallah"], high: ["marketAwning", "lanternLine"], block: ["mudTower", "doorWall"], gap: ["well"], mover: ["handcart"] },
    music: {
      // Bayati-like colour (approximated in equal temperament).
      bpm: 104, root: 64, scale: [0, 1, 3, 5, 7, 8, 10], lead: "qanun", drums: "tabl",
      melody: [2, 3, 2, 1, 0, -1, 1, 2, 3, 4, 3, 2, 1, -1, -1, -1, 4, 5, 6, 5, 4, 3, 4, -1, 3, 2, 1, 2, 0, -1, -1, -1],
      bass: [0, 0, 3, 3, 4, 4, 0, 0],
    },
    badge: "#E2473D",
  },
  {
    id: "crystal",
    index: 3,
    name: "الجبال الكريستالية",
    short: "الجبال",
    blurb: "جبال ملوّنة وبلورات مضيئة وكهوف وجسور معلّقة.",
    palette: {
      skyTop: "#5B5BD6", skyBottom: "#F6C9F0", fog: "#C9B5EE", sun: "#FFE6FA",
      ground: "#8E7BD9", groundDeep: "#5A4AA8", path: "#B7A6E8", pathEdge: "#6E5BB8", accent: "#5EF2E1",
      hemiSky: "#EADFFF", hemiGround: "#5A4AA8",
    },
    props: { low: ["crystalCluster", "rockLow"], high: ["crystalArch", "stalactites"], block: ["crystalPillar", "caveRock"], gap: ["chasm"], mover: ["minecart"] },
    music: {
      bpm: 120, root: 69, scale: [0, 2, 3, 5, 7, 9, 10], lead: "bells", drums: "shimmer",
      melody: [0, 4, 2, 4, 5, 4, 2, -1, 0, 4, 2, 4, 6, 5, 4, -1, 3, 5, 4, 2, 3, 1, 2, -1, 0, 2, 1, -1, 0, -1, -1, -1],
      bass: [0, 0, 5, 5, 3, 3, 4, 4],
    },
    badge: "#8D6BE8",
  },
  {
    id: "sky",
    index: 4,
    name: "الجزر السماوية",
    short: "السماء",
    blurb: "جزر عائمة بين السحب، وشلالات من السماء، ومنصات طائرة.",
    palette: {
      skyTop: "#3F8FE8", skyBottom: "#FFE7F4", fog: "#DDEBFF", sun: "#FFFFFF",
      ground: "#F3F7FF", groundDeep: "#C9DBF6", path: "#F4F1FF", pathEdge: "#C5B9F2", accent: "#FFC43D",
      hemiSky: "#FFFFFF", hemiGround: "#B9CDF0",
    },
    props: { low: ["cloudPuff", "starBlock"], high: ["rainbowArch", "balloonLine"], block: ["cloudTower", "skyPillar"], gap: ["skyGap"], mover: ["floatPlatform"] },
    music: {
      bpm: 126, root: 72, scale: [0, 2, 4, 5, 7, 9, 11], lead: "pad", drums: "airy",
      melody: [0, 2, 4, 6, 4, 2, 4, -1, 5, 4, 2, 4, 3, 2, 1, -1, 0, 2, 4, 7, 6, 4, 5, -1, 4, 2, 3, 1, 0, -1, -1, -1],
      bass: [0, 0, 5, 5, 3, 3, 4, 4],
    },
    badge: "#18A7C9",
  },
];

export const worldById = (id: WorldId) => worlds.find((w) => w.id === id)!;
