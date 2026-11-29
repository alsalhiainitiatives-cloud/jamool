/**
 * The run simulation: Thaloob's movement, collisions, pickups, power-ups,
 * hearts, checkpoints and the result of a run. It has no idea how anything
 * looks. It steps in fixed 1/120 s ticks so the same inputs always give the
 * same run (the tests rely on this). The renderer reads its state and the
 * events it emits each frame.
 */
import {
  AIR_TIME, BLOCK_HEIGHT, BOOTS_JUMP_VELOCITY, FLY_HEIGHT, GRAVITY, HIGH_BOTTOM, HIGH_TOP, JUMP_VELOCITY, LANE_CHANGE_TIME,
  LANE_WIDTH, LOW_HEIGHT, OBSTACLE_HALF_WIDTH, PLAYER_HALF_DEPTH, PLAYER_HALF_WIDTH, PLAYER_HEIGHT, PLAYER_SLIDE_HEIGHT, SIM_STEP,
  SLIDE_TIME, laneX,
} from "./config.ts";
import { difficultyById, type DifficultyId } from "./difficulty.ts";
import type { Level, Mission } from "./levels.ts";
import { CLOCK_SCALE, powerById, type PowerId } from "./powers.ts";
import { moverS, type Marker, type Obstacle, type Pickup, type RunMode, type Track } from "./track.ts";
import type { WorldId } from "./worlds.ts";

export type Input = "left" | "right" | "jump" | "slide";

export type RunEvent =
  | { type: "coin"; id: number; value: number }
  | { type: "gem"; id: number; gem: number }
  | { type: "key"; id: number }
  | { type: "power"; id: number; power: PowerId }
  | { type: "powerEnd"; power: PowerId }
  | { type: "jump"; boots: boolean }
  | { type: "land"; hard: boolean }
  | { type: "slide" }
  | { type: "lane"; dir: -1 | 1 }
  | { type: "nudge" }
  | { type: "bump"; obstacle: number; role: Obstacle["role"]; heartsLeft: number }
  | { type: "shield"; obstacle: number }
  | { type: "checkpoint"; index: number }
  | { type: "respawn" }
  | { type: "finish" }
  | { type: "over" }
  | { type: "portal"; world: WorldId }
  | { type: "sign"; text: string };

export type Status = "running" | "respawning" | "finishing" | "finished" | "over";

export type RunResult = {
  mode: RunMode;
  levelId?: string;
  finished: boolean;
  coins: number;
  coinGoal: number;
  coinTotal: number;
  gems: number[];
  gemTotal: number;
  key: boolean;
  bumps: number;
  jumps: number;
  slides: number;
  distance: number;
  seconds: number;
  powersUsed: PowerId[];
  stars: number;
  starCoins: boolean;
  starMission: boolean;
  score: number;
};

export type SimOptions = {
  track: Track;
  mode: RunMode;
  difficulty: DifficultyId;
  level?: Level;
  /** Automatic jump and slide (little explorer option). */
  autoAssist?: boolean;
  /** Adaptive help: multiplies the running speed (0.78 … 1). */
  speedFactor?: number;
};

const MAGNET_PULL = 0.22;

export class RunSim {
  readonly track: Track;
  readonly mode: RunMode;
  readonly difficulty: DifficultyId;
  readonly level?: Level;
  readonly lanes: number;
  readonly maxHearts: number;
  autoAssist: boolean;
  speedFactor: number;

  // Player state.
  s = 0;
  x = 0;
  lane: number;
  prevLane: number;
  y = 0;
  vy = 0;
  grounded = true;
  slideT = 0;
  speed = 0;
  bumpT = 0;
  stumbleT = 0;
  /** Seconds since the start of the run (simulation time). */
  time = 0;
  hearts: number;
  status: Status = "running";
  statusT = 0;
  world: WorldId;

  coins = 0;
  gems = new Set<number>();
  key = false;
  bumps = 0;
  jumps = 0;
  slides = 0;
  powersUsed = new Set<PowerId>();
  power: Partial<Record<PowerId, number>> = {};
  powerMax: Partial<Record<PowerId, number>> = {};

  readonly taken = new Set<number>();
  readonly hit = new Set<number>();
  /** Coins flying to the magnet: id -> seconds left. */
  readonly pulled = new Map<number, number>();
  events: RunEvent[] = [];

  private acc = 0;
  private jumpBuffer = 0;
  private slideAfterLanding = false;
  private checkpointS: number;
  private markIdx = 0;
  private pickIdx = 0;
  private obsIdx = 0;
  private wingsCoinAt = 0;
  private coinGoal = 0;
  private coinTotal = 0;
  private gemTotal = 0;

  constructor(o: SimOptions) {
    this.track = o.track;
    this.mode = o.mode;
    this.difficulty = o.difficulty;
    this.level = o.level;
    this.lanes = o.track.p.lanes;
    this.lane = this.prevLane = Math.floor(this.lanes / 2);
    this.x = laneX(this.lane, this.lanes);
    const d = difficultyById(o.difficulty);
    this.maxHearts = o.mode === "practice" ? Infinity : o.mode === "endless" && d.hearts === Infinity ? 5 : d.hearts;
    this.hearts = this.maxHearts;
    this.autoAssist = !!o.autoAssist;
    this.speedFactor = o.speedFactor ?? 1;
    this.checkpointS = Math.max(0, o.track.p.startFree - 18);
    this.world = o.track.p.worldAt(0);
    this.track.ensure(200);
    if (o.mode === "adventure" && o.track.p.length) {
      this.track.ensure(o.track.p.length + 100);
      this.track.sort();
      this.coinTotal = this.track.pickups.filter((p) => p.type === "coin").length;
      this.coinGoal = Math.max(1, Math.round(this.coinTotal * 0.6));
      this.gemTotal = this.track.pickups.filter((p) => p.type === "gem").length;
    } else {
      this.track.sort();
    }
    this.speed = this.track.p.speedAt(0) * this.speedFactor * 0.6;
  }

  get timeScale() {
    return this.power.clock ? CLOCK_SCALE : 1;
  }
  get flying() {
    return !!this.power.wings;
  }
  get sliding() {
    return this.slideT > 0;
  }
  get invulnerable() {
    return this.bumpT > 0 || this.flying || this.mode === "practice";
  }
  get goal() {
    return { coinGoal: this.coinGoal, coinTotal: this.coinTotal, gemTotal: this.gemTotal };
  }
  /** 0 … 1 through an adventure level. */
  get progress() {
    const L = this.track.p.length;
    return L ? Math.min(1, this.s / L) : 0;
  }

  input(i: Input) {
    if (this.status !== "running") return;
    if (i === "left" || i === "right") {
      const dir = i === "left" ? -1 : 1;
      const next = Math.min(this.lanes - 1, Math.max(0, this.lane + dir));
      if (next !== this.lane) {
        this.prevLane = this.lane;
        this.lane = next;
        this.events.push({ type: "lane", dir });
      }
      return;
    }
    if (i === "jump") {
      if (this.flying) return;
      if (this.grounded) this.doJump();
      else this.jumpBuffer = 0.16;
      return;
    }
    if (i === "slide") {
      if (this.flying) return;
      if (this.grounded) this.doSlide();
      else {
        // Dive down quickly and slide on landing.
        this.vy = Math.min(this.vy, -JUMP_VELOCITY * 1.3);
        this.slideAfterLanding = true;
      }
    }
  }

  private doJump() {
    const boots = !!this.power.boots;
    this.vy = boots ? BOOTS_JUMP_VELOCITY : JUMP_VELOCITY;
    this.grounded = false;
    this.slideT = 0;
    this.jumps++;
    this.events.push({ type: "jump", boots });
  }

  private doSlide() {
    this.slideT = SLIDE_TIME;
    this.slides++;
    this.events.push({ type: "slide" });
  }

  /** Advances by real seconds `dt`; the calm clock slows the whole run. */
  update(dt: number) {
    this.acc += Math.min(dt, 0.1);
    while (this.acc >= SIM_STEP) {
      this.acc -= SIM_STEP;
      this.tick(SIM_STEP * this.timeScale, SIM_STEP);
    }
  }

  private tick(dt: number, realDt: number) {
    if (this.status === "finished" || this.status === "over") return;
    this.time += dt;
    this.statusT += dt;

    if (this.status === "respawning") {
      if (this.statusT > 1.1) this.respawn();
      return;
    }

    // Power-up timers run in real time so the calm clock does not stretch itself.
    for (const k of Object.keys(this.power) as PowerId[]) {
      const left = (this.power[k] ?? 0) - realDt;
      if (left <= 0) {
        delete this.power[k];
        this.events.push({ type: "powerEnd", power: k });
        if (k === "wings") this.bumpT = Math.max(this.bumpT, 1.4);
      } else this.power[k] = left;
    }

    // Speed.
    const nominal = this.track.p.speedAt(this.s) * this.speedFactor;
    let target = nominal;
    if (this.stumbleT > 0) {
      this.stumbleT -= dt;
      target *= 0.55;
    }
    if (this.status === "finishing") target = nominal * Math.max(0, 1 - this.statusT / 1.4);
    const k = target > this.speed ? 1.6 : 6;
    this.speed += (target - this.speed) * Math.min(1, k * dt);
    this.s += this.speed * dt;
    if (this.bumpT > 0) this.bumpT -= dt;

    // Lanes.
    const tx = laneX(this.lane, this.lanes);
    const step = (LANE_WIDTH / LANE_CHANGE_TIME) * dt;
    this.x = Math.abs(tx - this.x) <= step ? tx : this.x + Math.sign(tx - this.x) * step;

    // Vertical.
    if (this.flying) {
      this.y += (FLY_HEIGHT - this.y) * Math.min(1, 5 * dt);
      this.vy = 0;
      this.grounded = false;
      this.slideT = 0;
    } else if (!this.grounded) {
      this.vy -= GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y <= 0) {
        const hard = this.vy < -JUMP_VELOCITY * 1.05;
        this.y = 0;
        this.vy = 0;
        this.grounded = true;
        this.events.push({ type: "land", hard });
        if (this.slideAfterLanding) {
          this.slideAfterLanding = false;
          this.doSlide();
        } else if (this.jumpBuffer > 0) this.doJump();
      }
    }
    if (this.jumpBuffer > 0) this.jumpBuffer -= dt;
    if (this.slideT > 0) this.slideT -= dt;

    if (this.status === "finishing") {
      if (this.statusT > 1.6) this.status = "finished";
      this.collect(dt);
      return;
    }

    if (this.autoAssist) this.assist();
    this.track.ensure(this.s + 220);
    this.collide();
    this.collect(dt);
    this.markers();
    if (this.flying) this.wingsCoins();
  }

  private assist() {
    if (!this.grounded || this.flying) return;
    const lx = laneX(this.lane, this.lanes);
    for (let i = this.obsIdx; i < this.track.obstacles.length; i++) {
      const o = this.track.obstacles[i];
      const os = moverS(o, this.s);
      if (os > this.s + 12) break;
      if (this.hit.has(o.id) || Math.abs(laneX(o.lane, this.lanes) - lx) > 0.1) continue;
      const dist = os - (this.s + PLAYER_HALF_DEPTH);
      if (dist < -0.2) continue;
      if ((o.role === "low" || o.role === "gap") && dist < this.speed * AIR_TIME * 0.4) this.doJump();
      else if (o.role === "high" && dist < this.speed * 0.2 && !this.sliding) this.doSlide();
      return;
    }
  }

  private collide() {
    const obs = this.track.obstacles;
    while (this.obsIdx < obs.length && obs[this.obsIdx].s + obs[this.obsIdx].len < this.s - 4) this.obsIdx++;
    const top = this.y + (this.sliding ? PLAYER_SLIDE_HEIGHT : PLAYER_HEIGHT);
    for (let i = this.obsIdx; i < obs.length; i++) {
      const o = obs[i];
      const os = moverS(o, this.s);
      if (os > this.s + 25) break;
      if (this.hit.has(o.id)) continue;
      if (this.s + PLAYER_HALF_DEPTH < os || this.s - PLAYER_HALF_DEPTH > os + o.len) continue;
      const dx = Math.abs(this.x - laneX(o.lane, this.lanes));
      if (dx > OBSTACLE_HALF_WIDTH + PLAYER_HALF_WIDTH) continue;
      let touching = false;
      switch (o.role) {
        case "low":
          touching = this.y < LOW_HEIGHT - 0.05;
          break;
        case "high":
          touching = top > HIGH_BOTTOM && this.y < HIGH_TOP;
          break;
        case "block":
          touching = this.y < BLOCK_HEIGHT;
          break;
        case "mover":
          touching = this.y < 1.9;
          break;
        case "gap":
          touching = this.grounded && this.s > os + 0.35 && this.s < os + o.len - 0.35;
          break;
      }
      if (!touching || this.invulnerable) continue;
      // Steering into the side of a big obstacle just bounces back a lane.
      const moving = Math.abs(this.x - laneX(this.lane, this.lanes)) > 0.05;
      if (moving && (o.role === "block" || o.role === "mover") && this.lane !== o.lane) continue;
      if (moving && (o.role === "block" || o.role === "mover") && this.prevLane !== this.lane && this.s - PLAYER_HALF_DEPTH > os + 0.15) {
        this.lane = this.prevLane;
        this.events.push({ type: "nudge" });
        continue;
      }
      this.bump(o);
      return;
    }
  }

  private bump(o: Obstacle) {
    this.hit.add(o.id);
    if (this.power.shield) {
      delete this.power.shield;
      this.bumpT = 1.1;
      this.events.push({ type: "shield", obstacle: o.id });
      this.events.push({ type: "powerEnd", power: "shield" });
      return;
    }
    const d = difficultyById(this.difficulty);
    this.bumps++;
    this.bumpT = d.bumpGrace;
    this.stumbleT = 1.1;
    this.slideT = 0;
    if (o.role === "gap") {
      // A cartoon boing out of the hole.
      this.vy = JUMP_VELOCITY * 0.95;
      this.grounded = false;
    }
    if (Number.isFinite(this.hearts)) this.hearts--;
    this.events.push({ type: "bump", obstacle: o.id, role: o.role, heartsLeft: this.hearts });
    if (this.hearts <= 0) {
      if (this.mode === "endless") {
        this.status = "over";
        this.events.push({ type: "over" });
      } else {
        this.status = "respawning";
        this.statusT = 0;
      }
    }
  }

  private respawn() {
    this.s = this.checkpointS;
    this.speed = this.track.p.speedAt(this.s) * this.speedFactor * 0.5;
    this.y = 0;
    this.vy = 0;
    this.grounded = true;
    this.slideT = 0;
    this.lane = this.prevLane = Math.floor(this.lanes / 2);
    this.x = laneX(this.lane, this.lanes);
    this.hearts = this.maxHearts;
    this.bumpT = 2.4;
    this.stumbleT = 0;
    for (const o of this.track.obstacles) if (o.s > this.s) this.hit.delete(o.id);
    this.obsIdx = 0;
    this.pickIdx = 0;
    this.markIdx = this.track.markers.findIndex((m) => m.s > this.s + 0.01);
    if (this.markIdx < 0) this.markIdx = this.track.markers.length;
    this.status = "running";
    this.statusT = 0;
    this.events.push({ type: "respawn" });
  }

  private collect(dt: number) {
    const picks = this.track.pickups;
    while (this.pickIdx < picks.length && picks[this.pickIdx].s < this.s - 6) this.pickIdx++;
    const d = difficultyById(this.difficulty);
    const magnet = !!this.power.magnet;
    const reach = magnet ? d.magnetRadius + 3 : 1.2;
    const center = this.y + (this.sliding ? 0.35 : 0.75);
    for (let i = this.pickIdx; i < picks.length; i++) {
      const p = picks[i];
      if (p.s > this.s + reach + 1) break;
      if (this.taken.has(p.id) || this.pulled.has(p.id)) continue;
      const ds = Math.abs(p.s - this.s);
      const dx = Math.abs(laneX(p.lane, this.lanes) - this.x);
      if (magnet && p.type === "coin" && ds < d.magnetRadius + 3 && dx < d.magnetRadius) {
        this.pulled.set(p.id, MAGNET_PULL);
        continue;
      }
      if (ds < 0.95 && dx < 1.05 && Math.abs(p.y - center) < (this.flying ? 1.6 : 1.25)) this.take(p);
    }
    for (const [id, left] of this.pulled) {
      const t = left - dt;
      if (t <= 0) {
        this.pulled.delete(id);
        const p = picks.find((q) => q.id === id);
        if (p) this.take(p);
      } else this.pulled.set(id, t);
    }
  }

  private take(p: Pickup) {
    if (this.taken.has(p.id)) return;
    this.taken.add(p.id);
    if (p.type === "coin") {
      const value = this.power.doubler ? 2 : 1;
      this.coins += value;
      this.events.push({ type: "coin", id: p.id, value });
    } else if (p.type === "gem") {
      this.gems.add(p.gem ?? 0);
      this.events.push({ type: "gem", id: p.id, gem: p.gem ?? 0 });
    } else if (p.type === "key") {
      this.key = true;
      this.events.push({ type: "key", id: p.id });
    } else if (p.type === "power" && p.power) {
      const d = difficultyById(this.difficulty);
      const dur = powerById(p.power).duration * d.powerTime;
      this.power[p.power] = dur;
      this.powerMax[p.power] = dur;
      this.powersUsed.add(p.power);
      if (p.power === "wings") {
        this.slideT = 0;
        this.wingsCoinAt = this.s + 6;
      }
      this.events.push({ type: "power", id: p.id, power: p.power });
    }
  }

  /** While flying, a trail of coins appears in the air ahead. */
  private wingsCoins() {
    const left = this.power.wings ?? 0;
    if (left < 1.2) return;
    const ahead = this.s + this.speed * Math.min(1.6, left - 1);
    while (this.wingsCoinAt < ahead) {
      const s = this.wingsCoinAt;
      const lane = Math.floor(((Math.sin(s * 0.06) + 1) / 2) * this.lanes * 0.999);
      insertSorted(this.track.pickups, { id: 1_000_000 + Math.round(s * 10), type: "coin", s, lane, y: FLY_HEIGHT + 0.75 });
      this.wingsCoinAt += 2;
    }
  }

  private markers() {
    const ms = this.track.markers;
    while (this.markIdx < ms.length && ms[this.markIdx].s <= this.s) {
      const m: Marker = ms[this.markIdx++];
      if (m.type === "checkpoint") {
        this.checkpointS = m.s;
        this.events.push({ type: "checkpoint", index: m.index });
      } else if (m.type === "finish") {
        this.status = "finishing";
        this.statusT = 0;
        this.power = {};
        this.events.push({ type: "finish" });
      } else if (m.type === "portal") {
        this.world = m.world;
        this.events.push({ type: "portal", world: m.world });
      } else if (m.type === "sign") {
        this.events.push({ type: "sign", text: m.text });
      }
    }
  }

  /** Takes and clears the events since the last frame. */
  drain(): RunEvent[] {
    const e = this.events;
    this.events = [];
    return e;
  }

  result(): RunResult {
    const finished = this.status === "finished" || this.status === "finishing";
    const starCoins = this.coins >= this.coinGoal;
    const starMission = finished && !!this.level && missionDone(this.level.mission, this);
    const stars = finished ? 1 + (starCoins ? 1 : 0) + (starMission ? 1 : 0) : 0;
    return {
      mode: this.mode,
      levelId: this.level?.id,
      finished,
      coins: this.coins,
      coinGoal: this.coinGoal,
      coinTotal: this.coinTotal,
      gems: [...this.gems].sort(),
      gemTotal: this.gemTotal,
      key: this.key,
      bumps: this.bumps,
      jumps: this.jumps,
      slides: this.slides,
      distance: Math.round(this.s),
      seconds: Math.round(this.time),
      powersUsed: [...this.powersUsed],
      stars,
      starCoins,
      starMission,
      score: Math.round(this.s) + this.coins * 5,
    };
  }
}

export function missionDone(m: Mission, sim: Pick<RunSim, "gems" | "key" | "bumps" | "powersUsed" | "goal">): boolean {
  switch (m.type) {
    case "gems":
      return sim.gems.size >= Math.max(1, sim.goal.gemTotal);
    case "key":
      return sim.key;
    case "clean":
      return sim.bumps <= m.maxBumps;
    case "power":
      return sim.powersUsed.has(m.power);
  }
}

function insertSorted(list: Pickup[], p: Pickup) {
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid].s < p.s) lo = mid + 1;
    else hi = mid;
  }
  list.splice(lo, 0, p);
}
