/**
 * Saved progress for «ثعلوب وصائد الكنوز», kept in this browser only. Loading
 * cleans anything malformed (old versions, edited storage, wrong types) so a
 * bad save can never break the game. Applying a result is a pure function
 * that rewards each thing once: stars, gems and keys per level are stored as
 * "best so far", so replaying cannot hand out the same bonus twice.
 */
import { achievements } from "./achievements.ts";
import type { DifficultyId } from "./difficulty.ts";
import { STAR_BONUS, chests, defaultEquip, freeItems, itemById, items, type Slot } from "./economy.ts";
import { levelById, levels } from "./levels.ts";
import type { PowerId } from "./powers.ts";
import type { RunResult } from "./sim.ts";
import { worlds, type WorldId } from "./worlds.ts";

export const SAVE_KEY = "jamool.thaaloob-run.v1";

export type LevelRecord = { stars: number; bestCoins: number; gems: number; key: boolean; plays: number; fails: number };

export type Settings = {
  difficulty: DifficultyId;
  music: number;
  sfx: number;
  /** "auto" follows the device setting. */
  motion: "auto" | "reduce" | "full";
  /** On-screen arrow buttons in addition to swipes. */
  buttons: boolean;
  autoAssist: boolean;
  adaptive: boolean;
  quality: "auto" | "high" | "low";
};

export type Save = {
  v: 1;
  wallet: number;
  gemsTotal: number;
  keys: number;
  levels: Record<string, LevelRecord>;
  owned: string[];
  equip: Record<Slot, string>;
  chests: Partial<Record<WorldId, true>>;
  achievements: string[];
  stats: { jumps: number; slides: number; coins: number; runs: number; distance: number; powers: PowerId[] };
  endless: { best: number; bestDistance: number };
  settings: Settings;
  seen: string[];
  last?: string;
};

export const defaultSettings: Settings = {
  difficulty: "adventurer",
  music: 0.6,
  sfx: 0.8,
  motion: "auto",
  buttons: false,
  autoAssist: false,
  adaptive: true,
  quality: "auto",
};

export const emptySave = (): Save => ({
  v: 1,
  wallet: 0,
  gemsTotal: 0,
  keys: 0,
  levels: {},
  owned: [...freeItems],
  equip: { ...defaultEquip },
  chests: {},
  achievements: [],
  stats: { jumps: 0, slides: 0, coins: 0, runs: 0, distance: 0, powers: [] },
  endless: { best: 0, bestDistance: 0 },
  settings: { ...defaultSettings },
  seen: [],
});

const num = (v: unknown, min: number, max: number, fallback = 0) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.floor(v * 1000) / 1000)) : fallback;
const int = (v: unknown, min: number, max: number, fallback = 0) => Math.floor(num(v, min, max, fallback));
const bool = (v: unknown) => v === true;
const oneOf = <T extends string>(v: unknown, opts: readonly T[], fallback: T): T => (opts.includes(v as T) ? (v as T) : fallback);
const POWERS: PowerId[] = ["magnet", "shield", "boots", "doubler", "wings", "clock"];

/** Turns anything read from storage into a valid save. */
export function sanitize(raw: unknown): Save {
  const base = emptySave();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Record<string, unknown>;
  const out: Save = { ...base };
  out.wallet = int(r.wallet, 0, 10_000_000);
  out.gemsTotal = int(r.gemsTotal, 0, levels.length * 3);
  out.keys = int(r.keys, 0, 100);
  const lv = (r.levels && typeof r.levels === "object" ? r.levels : {}) as Record<string, Record<string, unknown>>;
  for (const l of levels) {
    const x = lv[l.id];
    if (!x || typeof x !== "object") continue;
    out.levels[l.id] = {
      stars: int(x.stars, 0, 3),
      bestCoins: int(x.bestCoins, 0, 100_000),
      gems: int(x.gems, 0, 7),
      key: bool(x.key),
      plays: int(x.plays, 0, 1_000_000),
      fails: int(x.fails, 0, 1000),
    };
  }
  const owned = Array.isArray(r.owned) ? r.owned.filter((id): id is string => typeof id === "string" && !!itemById(id)) : [];
  out.owned = [...new Set([...freeItems, ...owned])];
  const eq = (r.equip && typeof r.equip === "object" ? r.equip : {}) as Record<string, unknown>;
  for (const slot of Object.keys(defaultEquip) as Slot[]) {
    const id = eq[slot];
    const item = typeof id === "string" ? itemById(id) : undefined;
    out.equip[slot] = item && item.slot === slot && out.owned.includes(item.id) ? item.id : defaultEquip[slot];
  }
  const ch = (r.chests && typeof r.chests === "object" ? r.chests : {}) as Record<string, unknown>;
  for (const w of worlds) if (ch[w.id] === true) out.chests[w.id] = true;
  out.achievements = Array.isArray(r.achievements) ? r.achievements.filter((a): a is string => typeof a === "string" && achievements.some((x) => x.id === a)) : [];
  const st = (r.stats && typeof r.stats === "object" ? r.stats : {}) as Record<string, unknown>;
  out.stats = {
    jumps: int(st.jumps, 0, 1e9),
    slides: int(st.slides, 0, 1e9),
    coins: int(st.coins, 0, 1e9),
    runs: int(st.runs, 0, 1e9),
    distance: int(st.distance, 0, 1e12),
    powers: Array.isArray(st.powers) ? [...new Set(st.powers.filter((p): p is PowerId => POWERS.includes(p as PowerId)))] : [],
  };
  const en = (r.endless && typeof r.endless === "object" ? r.endless : {}) as Record<string, unknown>;
  out.endless = { best: int(en.best, 0, 1e9), bestDistance: int(en.bestDistance, 0, 1e9) };
  const se = (r.settings && typeof r.settings === "object" ? r.settings : {}) as Record<string, unknown>;
  out.settings = {
    difficulty: oneOf(se.difficulty, ["little", "adventurer", "hunter", "legend"] as const, defaultSettings.difficulty),
    music: num(se.music, 0, 1, defaultSettings.music),
    sfx: num(se.sfx, 0, 1, defaultSettings.sfx),
    motion: oneOf(se.motion, ["auto", "reduce", "full"] as const, "auto"),
    buttons: bool(se.buttons),
    autoAssist: bool(se.autoAssist),
    adaptive: se.adaptive === undefined ? true : bool(se.adaptive),
    quality: oneOf(se.quality, ["auto", "high", "low"] as const, "auto"),
  };
  out.seen = Array.isArray(r.seen) ? r.seen.filter((x): x is string => typeof x === "string").slice(0, 200) : [];
  out.last = typeof r.last === "string" && levelById(r.last) ? r.last : undefined;
  return out;
}

/* --------------------------------------------------------------- queries */

export const levelUnlocked = (s: Save, id: string) => {
  const l = levelById(id);
  if (!l) return false;
  if (l.order === 0) return true;
  return (s.levels[levels[l.order - 1].id]?.stars ?? 0) > 0;
};
export const worldUnlocked = (s: Save, w: WorldId) => levelUnlocked(s, `${w}-1`);
export const worldStars = (s: Save, w: WorldId) => levels.filter((l) => l.world === w).reduce((n, l) => n + (s.levels[l.id]?.stars ?? 0), 0);
export const totalStars = (s: Save) => levels.reduce((n, l) => n + (s.levels[l.id]?.stars ?? 0), 0);
export const unlockedWorlds = (s: Save) => worlds.filter((w) => worldUnlocked(s, w.id)).map((w) => w.id);
/** The next level to play: the first unfinished one. */
export const nextToPlay = (s: Save) => levels.find((l) => !(s.levels[l.id]?.stars ?? 0) && levelUnlocked(s, l.id)) ?? levels[levels.length - 1];
export const failuresOn = (s: Save, id: string) => s.levels[id]?.fails ?? 0;

/* ---------------------------------------------------------------- reward */

export type Reward = {
  coins: number;
  starBonus: number;
  newStars: number;
  newGems: number;
  newKey: boolean;
  newBest: boolean;
  achievements: string[];
  unlockedWorld?: WorldId;
};

const withAchievements = (s: Save): [Save, string[]] => {
  const fresh = achievements.filter((a) => !s.achievements.includes(a.id) && a.check(s)).map((a) => a.id);
  return fresh.length ? [{ ...s, achievements: [...s.achievements, ...fresh] }, fresh] : [s, []];
};

export function applyResult(prev: Save, r: RunResult): { save: Save; reward: Reward } {
  let s: Save = {
    ...prev,
    levels: { ...prev.levels },
    stats: {
      jumps: prev.stats.jumps + r.jumps,
      slides: prev.stats.slides + r.slides,
      coins: prev.stats.coins + r.coins,
      runs: prev.stats.runs + 1,
      distance: prev.stats.distance + r.distance,
      powers: [...new Set([...prev.stats.powers, ...r.powersUsed])],
    },
  };
  const reward: Reward = { coins: r.coins, starBonus: 0, newStars: 0, newGems: 0, newKey: false, newBest: false, achievements: [] };
  if (r.mode === "practice") {
    reward.coins = 0;
    s.stats.runs = prev.stats.runs;
    return { save: s, reward };
  }
  s.wallet = prev.wallet + r.coins;

  if (r.mode === "endless") {
    reward.newBest = r.score > prev.endless.best;
    s.endless = { best: Math.max(prev.endless.best, r.score), bestDistance: Math.max(prev.endless.bestDistance, r.distance) };
  } else if (r.levelId && levelById(r.levelId)) {
    const id = r.levelId;
    const old: LevelRecord = prev.levels[id] ?? { stars: 0, bestCoins: 0, gems: 0, key: false, plays: 0, fails: 0 };
    const wasUnlocked = worlds.map((w) => worldUnlocked(prev, w.id));
    const gemBits = r.gems.reduce((m, g) => m | (1 << Math.min(2, Math.max(0, g))), 0);
    const newGemBits = gemBits & ~old.gems;
    reward.newGems = popcount(newGemBits);
    reward.newStars = Math.max(0, r.stars - old.stars);
    reward.starBonus = reward.newStars * STAR_BONUS;
    reward.newKey = r.key && !old.key;
    reward.newBest = r.finished && r.coins > old.bestCoins;
    s.levels[id] = {
      stars: Math.max(old.stars, r.stars),
      bestCoins: Math.max(old.bestCoins, r.finished ? r.coins : 0),
      gems: old.gems | gemBits,
      key: old.key || r.key,
      plays: old.plays + 1,
      fails: r.finished ? 0 : old.fails + 1,
    };
    s.wallet += reward.starBonus;
    s.gemsTotal = prev.gemsTotal + reward.newGems;
    if (reward.newKey) s.keys = prev.keys + 1;
    s.last = id;
    const idx = worlds.findIndex((w, i) => !wasUnlocked[i] && worldUnlocked(s, w.id));
    if (idx >= 0) reward.unlockedWorld = worlds[idx].id;
  }
  const [withAch, fresh] = withAchievements(s);
  reward.achievements = fresh;
  return { save: withAch, reward };
}

/** Records a level that was left before the end (for adaptive help). */
export function recordAttempt(prev: Save, levelId: string): Save {
  const old = prev.levels[levelId] ?? { stars: 0, bestCoins: 0, gems: 0, key: false, plays: 0, fails: 0 };
  return { ...prev, levels: { ...prev.levels, [levelId]: { ...old, plays: old.plays + 1, fails: old.fails + 1 } } };
}

export function buy(prev: Save, itemId: string): Save | null {
  const item = itemById(itemId);
  if (!item || item.price === null || prev.owned.includes(itemId) || prev.wallet < item.price) return null;
  return { ...prev, wallet: prev.wallet - item.price, owned: [...prev.owned, itemId], equip: { ...prev.equip, [item.slot]: itemId } };
}

export function equip(prev: Save, itemId: string): Save | null {
  const item = itemById(itemId);
  if (!item || !prev.owned.includes(itemId)) return null;
  return { ...prev, equip: { ...prev.equip, [item.slot]: itemId } };
}

export function openChest(prev: Save, world: WorldId): Save | null {
  const c = chests.find((x) => x.world === world);
  if (!c || prev.chests[world] || prev.keys < c.keys) return null;
  const owned = [...new Set([...prev.owned, ...c.items])];
  const s: Save = { ...prev, keys: prev.keys - c.keys, wallet: prev.wallet + c.coins, owned, chests: { ...prev.chests, [world]: true } };
  return withAchievements(s)[0];
}

export const allItemIds = items.map((i) => i.id);

function popcount(n: number) {
  let c = 0;
  while (n) {
    c += n & 1;
    n >>= 1;
  }
  return c;
}

/* --------------------------------------------------------------- storage */

export function loadSave(storage: Pick<Storage, "getItem"> | undefined = typeof window !== "undefined" ? window.localStorage : undefined): Save {
  try {
    const raw = storage?.getItem(SAVE_KEY);
    return sanitize(raw ? JSON.parse(raw) : null);
  } catch {
    return emptySave();
  }
}

export function storeSave(s: Save, storage: Pick<Storage, "setItem"> | undefined = typeof window !== "undefined" ? window.localStorage : undefined) {
  try {
    storage?.setItem(SAVE_KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}
