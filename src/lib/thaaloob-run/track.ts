/**
 * Procedural track generator.
 *
 * A track is a list of obstacle rows. Each row has one cell per lane (free,
 * low, high, block or gap). Rows are built one at a time from a seeded RNG
 * and are accepted only if they keep the "no trap" rule:
 *
 *   From EVERY lane a child could have used to pass the previous row, there
 *   is at least one lane in the new row that can be reached in time and
 *   passed (by running, jumping or sliding).
 *
 * "In time" uses the difficulty's reaction time, the time to change lanes and
 * the jump's air time, at the fastest speed the track can reach there. So a
 * generated track is fair wherever the child runs, not only on one ideal
 * path. Coins are then laid along one chosen path, which also teaches the
 * way. Tests in scripts/test-thaaloob-run.mts check these rules for many
 * seeds and play every level with a bot.
 */
import { AIR_TIME, LANE_CHANGE_TIME } from "./config.ts";
import type { DifficultyId } from "./difficulty.ts";
import { difficultyById } from "./difficulty.ts";
import type { Level, Role } from "./levels.ts";
import { lanesFor, speedFor } from "./levels.ts";
import type { PowerId } from "./powers.ts";
import { hashSeed, makeRng, type Rng } from "./rng.ts";
import { worlds, type WorldId } from "./worlds.ts";

export type Cell = "free" | "low" | "high" | "block" | "gap";
export type Action = "none" | "jump" | "slide";

export type Obstacle = {
  id: number;
  role: Role;
  lane: number;
  /** Front edge (the side the child meets first). */
  s: number;
  len: number;
  world: WorldId;
  variant: number;
  row: number;
  /** How many lanes the same role spans in this row (for wide props). */
  span: number;
  /** First lane of that span. */
  spanStart: number;
  /** Movers roll towards the child from `from` and park at `s`. */
  from?: number;
  moveSpeed?: number;
};

export type PickupType = "coin" | "gem" | "key" | "power";
export type Pickup = {
  id: number;
  type: PickupType;
  s: number;
  lane: number;
  y: number;
  gem?: number;
  power?: PowerId;
};

export type Marker =
  | { id: number; type: "checkpoint"; s: number; index: number }
  | { id: number; type: "finish"; s: number }
  | { id: number; type: "portal"; s: number; world: WorldId }
  | { id: number; type: "sign"; s: number; text: string; lane: number };

export type Row = { s: number; len: number; cells: Cell[]; path: number; world: WorldId };

export type TrackParams = {
  lanes: number;
  seed: number;
  /** Highest speed the run can reach at distance s (m/s). */
  speedAt: (s: number) => number;
  reaction: number;
  rowGap: [number, number];
  /** Speed the row gaps were tuned for; gaps grow with speed so time stays similar. */
  baseSpeed: number;
  roles: Partial<Record<Role, number>>;
  doubleRow: number;
  /** Chance of a row that fills every lane with a jump or slide. */
  fullRow: number;
  powers: PowerId[];
  powerEvery: [number, number];
  gems: number;
  key: boolean;
  /** Undefined for endless runs. */
  length?: number;
  checkpoints: number;
  startFree: number;
  worldAt: (s: number) => WorldId;
  /** Practice: fixed teaching sequence with signs. */
  practice?: boolean;
  /** Missions that need a particular power make sure it shows up. */
  mustPower?: PowerId;
};

const ACTION: Record<Cell, Action | null> = { free: "none", low: "jump", high: "slide", gap: "jump", block: null };
const LEN: Record<Role, number> = { low: 1.1, high: 0.9, block: 1.6, gap: 2.3, mover: 2.2 };
export const passable = (c: Cell) => c !== "block";
export const actionFor = (c: Cell) => ACTION[c];

/** Seconds needed to go from lane a (prev row) to lane b (next row). */
export function neededTime(prev: Cell, a: number, next: Cell, b: number, reaction: number) {
  const pa = ACTION[prev] ?? "none";
  const nb = ACTION[next] ?? "none";
  return reaction + Math.abs(a - b) * LANE_CHANGE_TIME + (pa !== "none" && nb !== "none" ? AIR_TIME * 0.6 : 0);
}

/** The "no trap" rule; also used by the tests to check finished tracks. */
/** Where a mover is when the child is at playerS. */
export function moverS(o: Obstacle, playerS: number): number {
  if (o.from === undefined) return o.s;
  const k = Math.min(1, Math.max(0, (o.s - 12 - playerS) / 38));
  return o.s + (o.from - o.s) * k;
}

export function rowIsFair(prev: Cell[] | null, gapMeters: number, next: Cell[], speed: number, reaction: number): boolean {
  if (!next.some(passable)) return false;
  if (!prev) return true;
  const t = gapMeters / speed;
  for (let a = 0; a < prev.length; a++) {
    if (!passable(prev[a])) continue;
    let ok = false;
    for (let b = 0; b < next.length && !ok; b++) {
      if (passable(next[b]) && neededTime(prev[a], a, next[b], b, reaction) <= t) ok = true;
    }
    if (!ok) return false;
  }
  return true;
}

export class Track {
  readonly p: TrackParams;
  readonly obstacles: Obstacle[] = [];
  readonly pickups: Pickup[] = [];
  readonly markers: Marker[] = [];
  readonly rows: Row[] = [];
  /** Everything up to here has been generated. */
  generatedTo = 0;
  done = false;
  private rng: Rng;
  private nextId = 1;
  private lastEnd: number;
  private lastCells: Cell[] | null = null;
  private lastPath: number;
  private nextPowerAt: number;
  private powerTurn = 0;
  private gemsPlaced = 0;
  private keyPlaced = false;
  private checkpointAt: number[] = [];
  private practiceStep = 0;
  private lastWorld: WorldId;

  constructor(p: TrackParams) {
    this.p = p;
    this.rng = makeRng(p.seed);
    this.lastEnd = p.startFree;
    this.lastPath = Math.floor(p.lanes / 2);
    this.nextPowerAt = p.startFree + this.rng.range(p.powerEvery[0] * 0.5, p.powerEvery[1] * 0.7);
    this.lastWorld = p.worldAt(0);
    if (p.length) {
      for (let i = 1; i <= p.checkpoints; i++) this.checkpointAt.push((p.length * i) / (p.checkpoints + 1));
    }
  }

  private id() {
    return this.nextId++;
  }

  /** Generates rows until `s` is covered. */
  ensure(s: number) {
    if (this.done || this.generatedTo >= s) return;
    const before = [this.obstacles.length, this.pickups.length, this.markers.length];
    while (!this.done && this.generatedTo < s) this.step();
    // New items are almost in order; an insertion sort of the tail keeps
    // every list sorted by s for the simulation's window scans.
    sortTail(this.obstacles, before[0]);
    sortTail(this.pickups, before[1]);
    sortTail(this.markers, before[2]);
  }

  private gapFor(s: number): number {
    const v = this.p.speedAt(s);
    const [lo, hi] = this.p.rowGap;
    return this.rng.range(lo, hi) * Math.max(1, v / this.p.baseSpeed);
  }

  private step() {
    const p = this.p;
    let s = this.lastEnd + this.gapFor(this.lastEnd);

    // Portals between worlds in endless runs: a clear stretch around them.
    const w = p.worldAt(s + 30);
    if (w !== this.lastWorld) {
      const at = this.lastEnd + 18;
      this.markers.push({ id: this.id(), type: "portal", s: at, world: w });
      this.lastWorld = w;
      this.lastEnd = at + 18;
      this.lastCells = null;
      this.generatedTo = this.lastEnd;
      return;
    }

    // Checkpoints sit in a clear stretch.
    if (this.checkpointAt.length && s + 10 > this.checkpointAt[0]) {
      const at = Math.max(this.lastEnd + 8, this.checkpointAt[0]);
      this.markers.push({ id: this.id(), type: "checkpoint", s: at, index: p.checkpoints - this.checkpointAt.length });
      this.checkpointAt.shift();
      this.coinLine(this.lastEnd + 3, at - 3, this.lastPath, this.lastPath, "none");
      this.lastEnd = at + 10;
      this.generatedTo = this.lastEnd;
      this.lastCells = null;
      return;
    }

    if (p.length && s > p.length - 30) {
      this.coinLine(this.lastEnd + 3, p.length - 6, this.lastPath, this.lastPath, "none");
      this.markers.push({ id: this.id(), type: "finish", s: p.length });
      this.generatedTo = p.length + 60;
      this.done = true;
      return;
    }

    const cells = p.practice ? this.practiceRow() : this.pickRow(s);
    const prevEnd = this.lastEnd;
    const roleOf = (c: Cell): Role => (c === "free" ? "low" : c);
    const len = Math.max(...cells.map((c) => (c === "free" ? 0 : LEN[roleOf(c)])));
    const v = p.speedAt(s);

    // Choose the coin path: a lane reachable from the previous path lane.
    const prevCell = this.lastCells ? this.lastCells[this.lastPath] : "free";
    const t = (s - prevEnd) / v;
    const options = cells
      .map((c, b) => ({ c, b }))
      .filter(({ c, b }) => passable(c) && neededTime(prevCell, this.lastPath, c, b, p.reaction) <= t);
    // Prefer free lanes a little, but keep some jumps and slides on the path.
    const free = options.filter((o) => o.c === "free");
    const choice = free.length && this.rng.chance(0.55) ? this.rng.pick(free) : this.rng.pick(options);
    const path = choice.b;

    const rowIndex = this.rows.length;
    const world = p.worldAt(s);
    this.rows.push({ s, len, cells, path, world });
    this.addObstacles(cells, s, rowIndex, world, v);

    // Pickups for the stretch before this row.
    this.coinLine(prevEnd + 2.5, s - 1.5, this.lastPath, path, actionFor(cells[path]) ?? "none", s, LEN[roleOf(cells[path])]);
    this.maybeGem(cells, s, len, prevEnd, prevCell, v, path);
    this.maybeKey(cells, s, len, prevEnd, prevCell, v, path);
    this.maybePower(s, prevEnd, path);

    this.lastCells = cells;
    this.lastPath = path;
    this.lastEnd = s + len;
    this.generatedTo = this.lastEnd;
  }

  private progress(s: number) {
    return this.p.length ? s / this.p.length : Math.min(1, s / 3000);
  }

  private pickRow(s: number): Cell[] {
    const p = this.p;
    const v = p.speedAt(s);
    const gap = s - this.lastEnd;
    const roles = { ...p.roles };
    if (p.lanes === 2) delete roles.mover;
    for (let attempt = 0; attempt < 12; attempt++) {
      const cells: Cell[] = Array.from({ length: p.lanes }, () => "free");
      const full = this.rng.chance(p.fullRow * (0.4 + this.progress(s)));
      if (full) {
        const opts: Cell[] = [];
        if (roles.low) opts.push("low");
        if (roles.high) opts.push("high");
        if (roles.gap) opts.push("gap");
        if (opts.length) {
          const c = this.rng.pick(opts);
          cells.fill(c);
          if (rowIsFair(this.lastCells, gap, cells, v, p.reaction)) return cells;
          continue;
        }
      }
      const count = p.lanes === 3 && this.rng.chance(p.doubleRow) ? 2 : 1;
      const lanes = shuffle(this.rng, [...Array(p.lanes).keys()]).slice(0, count);
      for (const lane of lanes) {
        const role = this.rng.weighted(roles);
        cells[lane] = role === "mover" ? "block" : role;
        if (role === "mover") this.pendingMover.add(lane);
      }
      if (rowIsFair(this.lastCells, gap, cells, v, p.reaction)) return cells;
      this.pendingMover.clear();
    }
    // Safe fallback: one jumpable obstacle in a single lane.
    const cells: Cell[] = Array.from({ length: p.lanes }, () => "free");
    cells[this.rng.int(0, p.lanes - 1)] = roles.low ? "low" : "free";
    return rowIsFair(this.lastCells, gap, cells, v, p.reaction) ? cells : cells.map(() => "free");
  }

  private pendingMover = new Set<number>();

  /** Practice: a looping lesson. */
  private practiceRow(): Cell[] {
    const L = this.p.lanes;
    const mid = Math.floor(L / 2);
    const make = (f: (i: number) => Cell) => Array.from({ length: L }, (_, i) => f(i));
    const lessons: { cells: Cell[]; sign: string }[] = [
      { cells: make((i) => (i === mid ? "block" : "free")), sign: "اسحب يمينًا أو يسارًا لتغيّر الطريق" },
      { cells: make((i) => (i === 0 ? "block" : "free")), sign: "غيّر الطريق مرة أخرى" },
      { cells: make(() => "low"), sign: "اسحب للأعلى لتقفز" },
      { cells: make(() => "low"), sign: "اقفز مرة أخرى!" },
      { cells: make(() => "high"), sign: "اسحب للأسفل لتنزلق" },
      { cells: make(() => "high"), sign: "انزلق مرة أخرى!" },
      { cells: make(() => "gap"), sign: "اقفز فوق الحفرة" },
      { cells: make((i) => (i === L - 1 ? "free" : i === 0 ? "block" : "low")), sign: "اختر طريقك بنفسك" },
      { cells: make((i) => (i === mid ? "high" : "block")), sign: "انزلق في الوسط" },
    ];
    const lesson = lessons[this.practiceStep % lessons.length];
    this.practiceStep++;
    const s = this.lastEnd + this.gapFor(this.lastEnd);
    this.markers.push({ id: this.id(), type: "sign", s: s - 14, text: lesson.sign, lane: mid });
    return lesson.cells;
  }

  private addObstacles(cells: Cell[], s: number, row: number, world: WorldId, v: number) {
    const variantBase = this.rng.int(0, 999);
    for (let lane = 0; lane < cells.length; lane++) {
      const c = cells[lane];
      if (c === "free") continue;
      let start = lane;
      while (start > 0 && cells[start - 1] === c) start--;
      let end = lane;
      while (end < cells.length - 1 && cells[end + 1] === c) end++;
      const isMover = c === "block" && this.pendingMover.has(lane);
      const role: Role = isMover ? "mover" : c;
      const o: Obstacle = {
        id: this.id(),
        role,
        lane,
        s,
        len: LEN[role],
        world,
        variant: isMover ? this.rng.int(0, 999) : variantBase + (c === "block" ? lane * 7 : 0),
        row,
        span: isMover ? 1 : end - start + 1,
        spanStart: isMover ? lane : start,
      };
      if (isMover) {
        // Rolls towards the child while they close in from 50 m to 12 m, then
        // parks exactly at s (see moverS). It never rolls past its own row.
        o.from = s + Math.min(16, Math.max(6, this.p.rowGap[0] * 0.7));
        o.moveSpeed = v;
      }
      this.obstacles.push(o);
    }
    this.pendingMover.clear();
  }

  private coinLine(from: number, to: number, laneA: number, laneB: number, action: Action, rowS = 0, rowLen = 0) {
    if (to - from < 3) return;
    // Leave some stretches empty so coins feel like a reward, not wallpaper.
    if (action === "none" && laneA === laneB && this.rng.chance(0.35)) return;
    const spacing = 1.7;
    const v = this.p.speedAt(from);
    const jumpReach = v * AIR_TIME;
    const items: { s: number; lane: number; y: number }[] = [];
    // Ground line that drifts to the next lane in the first part.
    const lineEnd = action === "jump" ? rowS - jumpReach * 0.55 : to;
    const n = Math.max(0, Math.min(9, Math.floor((lineEnd - from) / spacing)));
    for (let i = 0; i < n; i++) {
      const s = lineEnd - i * spacing;
      const k = Math.min(1, (s - from) / Math.max(4, (lineEnd - from) * 0.45));
      const lane = k < 0.5 ? laneA : laneB;
      items.push({ s, lane: laneA === laneB ? laneA : lane, y: action === "slide" && rowS - s < 4 ? 0.35 : 0.65 });
    }
    if (action === "jump") {
      // An arc that follows the jump over the obstacle.
      const center = rowS + rowLen / 2;
      for (let i = -2; i <= 2; i++) {
        const s = center + (i * jumpReach) / 5.5;
        const x = (s - (center - jumpReach / 2)) / jumpReach;
        const y = 0.6 + 4 * 1.6 * x * (1 - x);
        items.push({ s, lane: laneB, y });
      }
    }
    if (action === "slide") {
      items.push({ s: rowS + rowLen / 2, lane: laneB, y: 0.35 });
    }
    for (const it of items) this.pickups.push({ id: this.id(), type: "coin", ...it });
  }

  /** A lane other than the coin path that can be reached in time and passed. */
  private sideLane(cells: Cell[], prevCell: Cell, t: number, path: number, allowPath: boolean) {
    const opts = cells
      .map((c, b) => ({ c, b }))
      .filter(({ c, b }) => passable(c) && (allowPath || b !== path) && neededTime(prevCell, this.lastPath, c, b, this.p.reaction) <= t * 0.85);
    return opts.length ? this.rng.pick(opts).b : -1;
  }

  /** Treasure sits where it asks for a small skill: above a jump, or before a slide. */
  private placeTreasure(type: "gem" | "key", cells: Cell[], lane: number, s: number, len: number, gem?: number) {
    const c = cells[lane];
    const spot =
      c === "low" || c === "gap" ? { s: s + len / 2, y: 2.05 } : c === "high" ? { s: s - 2.6, y: 0.85 } : { s: s + 0.5, y: type === "key" ? 1.0 : 0.85 };
    // Drop any coin sitting on the same spot.
    for (let i = this.pickups.length - 1; i >= 0 && this.pickups[i].s > s - 8; i--) {
      const p = this.pickups[i];
      if (p.type === "coin" && p.lane === lane && Math.abs(p.s - spot.s) < 1.2) this.pickups.splice(i, 1);
    }
    this.pickups.push({ id: this.id(), type, s: spot.s, lane, y: spot.y, gem });
  }

  private maybeGem(cells: Cell[], s: number, len: number, prevEnd: number, prevCell: Cell, v: number, path: number) {
    const p = this.p;
    if (!p.length || this.gemsPlaced >= p.gems) return;
    const due = (p.length * 0.85 * (this.gemsPlaced + 0.5)) / (p.gems + 0.5);
    if (s < due) return;
    const lane = this.sideLane(cells, prevCell, (s - prevEnd) / v, path, s > due + 40);
    if (lane < 0) return;
    this.placeTreasure("gem", cells, lane, s, len, this.gemsPlaced);
    this.gemsPlaced++;
  }

  private maybeKey(cells: Cell[], s: number, len: number, prevEnd: number, prevCell: Cell, v: number, path: number) {
    const p = this.p;
    if (!p.length || !p.key || this.keyPlaced || s < p.length * 0.58) return;
    const lane = this.sideLane(cells, prevCell, (s - prevEnd) / v, path, s > p.length * 0.7);
    if (lane < 0) return;
    this.placeTreasure("key", cells, lane, s, len);
    this.keyPlaced = true;
  }

  private maybePower(s: number, prevEnd: number, path: number) {
    const p = this.p;
    if (!p.powers.length || s < this.nextPowerAt || s - prevEnd < 10) return;
    let power = p.powers[this.powerTurn % p.powers.length];
    if (p.mustPower && this.powerTurn % 2 === 0) power = p.mustPower;
    this.powerTurn++;
    this.pickups.push({ id: this.id(), type: "power", s: prevEnd + (s - prevEnd) * 0.45, lane: path, y: 0.9, power });
    this.nextPowerAt = s + this.rng.range(p.powerEvery[0], p.powerEvery[1]);
  }

  /** Sorted views for fast window queries. */
  sort() {
    this.obstacles.sort((a, b) => a.s - b.s);
    this.pickups.sort((a, b) => a.s - b.s);
    this.markers.sort((a, b) => a.s - b.s);
  }
}

function sortTail<T extends { s: number }>(list: T[], from: number) {
  for (let i = Math.max(1, from - 40); i < list.length; i++) {
    const item = list[i];
    let j = i - 1;
    while (j >= 0 && list[j].s > item.s) {
      list[j + 1] = list[j];
      j--;
    }
    list[j + 1] = item;
  }
}

function shuffle<T>(rng: Rng, a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------------------------------------------------------------- builders */

export type RunMode = "adventure" | "endless" | "practice";

/** Endless runs move through the unlocked worlds, 650 m each. */
export const ENDLESS_WORLD_LENGTH = 650;

export function buildTrack(opts: {
  mode: RunMode;
  difficulty: DifficultyId;
  level?: Level;
  /** Endless: which worlds to cycle through. */
  endlessWorlds?: WorldId[];
  seed?: number;
}): Track {
  const d = difficultyById(opts.difficulty);
  const level = opts.level;
  if (opts.mode === "adventure" && level) {
    const lanes = lanesFor(level, opts.difficulty);
    const speed = speedFor(level, opts.difficulty);
    const avg = (speed.start + speed.end) / 2;
    const length = Math.round(level.seconds * avg);
    const roles: Partial<Record<Role, number>> = {};
    for (const r of level.roles) if (d.roles[r] > 0) roles[r] = d.roles[r];
    if (!roles.low && !roles.block) roles.low = 1;
    const busy = level.busy;
    const gapScale = 1.15 - 0.3 * busy;
    return new Track({
      lanes,
      seed: opts.seed ?? hashSeed(level.seed, opts.difficulty),
      speedAt: (s) => speed.start + (speed.end - speed.start) * Math.min(1, Math.max(0, s / length)),
      reaction: d.reaction,
      rowGap: [d.rowGap[0] * gapScale, d.rowGap[1] * gapScale],
      baseSpeed: d.speedStart,
      roles,
      doubleRow: d.doubleRow * (0.5 + busy * 0.5),
      fullRow: d.id === "little" ? 0.08 : 0.12 + busy * 0.1,
      powers: level.powers,
      powerEvery: [140 + 60 * (1 - busy), 220 + 60 * (1 - busy)],
      gems: 3,
      key: level.mission.type === "key",
      length,
      checkpoints: 2,
      startFree: Math.max(30, speed.start * 3.5),
      worldAt: () => level.world,
      mustPower: level.mission.type === "power" ? level.mission.power : undefined,
    });
  }
  if (opts.mode === "practice") {
    const world = opts.endlessWorlds?.[0] ?? "forest";
    const lanes = d.lanes;
    return new Track({
      lanes,
      seed: opts.seed ?? hashSeed("practice", opts.difficulty),
      speedAt: () => Math.min(d.speedStart, 8.5),
      reaction: Math.max(d.reaction, 0.9),
      rowGap: [30, 34],
      baseSpeed: Math.min(d.speedStart, 8.5),
      roles: { low: 1 },
      doubleRow: 0,
      fullRow: 0,
      powers: [],
      powerEvery: [9999, 9999],
      gems: 0,
      key: false,
      checkpoints: 0,
      startFree: 26,
      worldAt: () => world,
      practice: true,
    });
  }
  // Endless.
  const cycle = opts.endlessWorlds?.length ? opts.endlessWorlds : (["forest"] as WorldId[]);
  const top = d.speedTop + 1;
  const roles: Partial<Record<Role, number>> = { ...d.roles };
  return new Track({
    lanes: d.lanes,
    seed: opts.seed ?? hashSeed("endless", opts.difficulty, Date.now()),
    speedAt: (s) => Math.min(top, d.speedStart + (top - d.speedStart) * Math.min(1, s / 3500)),
    reaction: d.reaction,
    rowGap: d.rowGap,
    baseSpeed: d.speedStart,
    roles,
    doubleRow: d.doubleRow,
    fullRow: d.id === "little" ? 0.06 : 0.16,
    powers: ["magnet", "shield", "boots", "doubler", "wings", "clock"],
    powerEvery: [170, 260],
    gems: 0,
    key: false,
    checkpoints: 0,
    startFree: Math.max(30, d.speedStart * 3.5),
    worldAt: (s) => cycle[Math.floor(Math.max(0, s) / ENDLESS_WORLD_LENGTH) % cycle.length],
  });
}

export const worldIndex = (id: WorldId) => worlds.findIndex((w) => w.id === id);
