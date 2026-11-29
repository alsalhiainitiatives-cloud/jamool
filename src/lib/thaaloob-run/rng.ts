/**
 * Seeded random numbers (mulberry32). Every track is generated from a seed,
 * so a level always plays the same way and any bug can be replayed exactly.
 */
export type Rng = {
  /** Float in [0, 1). */
  next(): number;
  /** Integer in [min, max] inclusive. */
  int(min: number, max: number): number;
  /** Float in [min, max). */
  range(min: number, max: number): number;
  pick<T>(items: readonly T[]): T;
  /** Picks a key by weight; zero or negative weights are never picked. */
  weighted<K extends string>(weights: Partial<Record<K, number>>): K;
  chance(p: number): boolean;
  /** The current internal state, so a stream can be resumed. */
  state(): number;
};

export function hashSeed(...parts: (string | number)[]): number {
  let h = 2166136261 >>> 0;
  for (const part of parts) {
    const s = String(part);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    h ^= 0x9e3779b9;
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rng: Rng = {
    next,
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    range: (min, max) => min + next() * (max - min),
    pick: (items) => items[Math.floor(next() * items.length)],
    weighted: (weights) => {
      const entries = Object.entries(weights).filter(([, w]) => (w as number) > 0) as [string, number][];
      const total = entries.reduce((sum, [, w]) => sum + w, 0);
      if (!entries.length) throw new Error("weighted(): no positive weights");
      let r = next() * total;
      for (const [k, w] of entries) {
        r -= w;
        if (r < 0) return k as never;
      }
      return entries[entries.length - 1][0] as never;
    },
    chance: (p) => next() < p,
    state: () => a,
  };
  return rng;
}
