/**
 * Tests for «ثعلوب وصائد الكنوز». Run: npm run test:run
 *
 * - Every one of the 50 levels, in all 4 difficulties, generates a track that
 *   keeps the "no trap" rule between every pair of rows.
 * - A bot that follows the coin path finishes every level × difficulty with
 *   no bump, and a bot that picks random lanes after a human-like reaction
 *   delay never meets an unavoidable obstacle either.
 * - Endless runs stay fair for 3 km in every difficulty.
 * - Power-ups, hearts, checkpoints, the save format and the rewards.
 * Seeds are fixed, so a failure always replays the same way.
 */
import assert from "node:assert/strict";
import { AIR_TIME, SLIDE_TIME, laneX } from "../src/lib/thaaloob-run/config.ts";
import { difficulties, type DifficultyId } from "../src/lib/thaaloob-run/difficulty.ts";
import { levels } from "../src/lib/thaaloob-run/levels.ts";
import { hashSeed, makeRng, type Rng } from "../src/lib/thaaloob-run/rng.ts";
import { RunSim } from "../src/lib/thaaloob-run/sim.ts";
import { actionFor, buildTrack, neededTime, passable, rowIsFair, type Row } from "../src/lib/thaaloob-run/track.ts";
import { applyResult, buy, emptySave, equip, levelUnlocked, openChest, sanitize, worldUnlocked } from "../src/lib/thaaloob-run/save.ts";

let passed = 0;
const t = (name: string, fn: () => void) => {
  const t0 = Date.now();
  try {
    fn();
    passed++;
    console.log(`ok   ${name} (${Date.now() - t0} ms)`);
  } catch (e) {
    console.error(`FAIL ${name}`);
    throw e;
  }
};

const DIFFS = difficulties.map((d) => d.id);

/* ------------------------------------------------------------------- bots */

type Bot = (sim: RunSim) => void;

function currentRow(sim: RunSim): { row?: Row; prev?: Row; idx: number } {
  const rows = sim.track.rows;
  let idx = rows.findIndex((r) => r.s + r.len > sim.s - 0.31);
  if (idx < 0) idx = rows.length;
  return { row: rows[idx], prev: rows[idx - 1], idx };
}

function act(sim: RunSim, row: Row) {
  const cell = row.cells[sim.lane];
  const a = actionFor(cell);
  const dist = row.s - (sim.s + 0.3);
  const v = Math.max(sim.speed, 1);
  if (a === "jump" && sim.grounded && dist < v * AIR_TIME * 0.33 && dist > -0.3) sim.input("jump");
  if (a === "slide" && sim.grounded && !sim.sliding && dist < (SLIDE_TIME * v - 1.6) * 0.55 && dist > -0.3) sim.input("slide");
}

function steerTo(sim: RunSim, lane: number) {
  while (sim.lane < lane) sim.input("right");
  while (sim.lane > lane) sim.input("left");
}

/** Follows the generator's coin path. */
const pathBot: Bot = (sim) => {
  const { row, prev } = currentRow(sim);
  if (!row) return;
  if (!prev || sim.s > prev.s + prev.len + 0.32) steerTo(sim, row.path);
  act(sim, row);
};

/** Picks a random fair lane only after a human-like reaction delay. */
function randomBot(rng: Rng, reaction: number): Bot {
  const chosen = new Map<number, number>();
  return (sim) => {
    const { row, prev, idx } = currentRow(sim);
    if (!row) return;
    const prevEnd = prev ? prev.s + prev.len : 0;
    const seen = sim.s > prevEnd + 0.32 + reaction * sim.track.p.speedAt(sim.s);
    if (!chosen.has(idx) && (seen || !prev)) {
      const v = sim.track.p.speedAt(row.s);
      const a = sim.lane;
      const prevCell = prev ? prev.cells[a] : "free";
      // Time left after the reaction delay was already spent.
      const tLeft = (row.s - prevEnd) / v;
      const opts = row.cells.map((c, b) => ({ c, b })).filter(({ c, b }) => passable(c) && neededTime(prevCell, a, c, b, reaction) <= tLeft);
      assert.ok(opts.length, `trap at row ${idx} lane ${a} (seed ${sim.track.p.seed})`);
      chosen.set(idx, rng.pick(opts).b);
    }
    if (chosen.has(idx)) steerTo(sim, chosen.get(idx)!);
    act(sim, row);
  };
}

function play(sim: RunSim, bot: Bot, maxSeconds = 400, frame = 1 / 60) {
  for (let i = 0; i < maxSeconds / frame; i++) {
    bot(sim);
    sim.update(frame);
    sim.drain();
    if (sim.status === "finished" || sim.status === "over") break;
  }
  return sim.result();
}

/* ------------------------------------------------------------------ tests */

t("rng is deterministic", () => {
  const a = makeRng(42);
  const b = makeRng(42);
  for (let i = 0; i < 1000; i++) assert.equal(a.next(), b.next());
  assert.notEqual(hashSeed("forest", 1), hashSeed("forest", 2));
});

t("50 levels, 10 per world, unique ids and names", () => {
  assert.equal(levels.length, 50);
  assert.equal(new Set(levels.map((l) => l.id)).size, 50);
  assert.equal(new Set(levels.map((l) => l.name)).size, 50);
});

t("same level and difficulty always gives the same track", () => {
  const a = buildTrack({ mode: "adventure", difficulty: "hunter", level: levels[17] });
  const b = buildTrack({ mode: "adventure", difficulty: "hunter", level: levels[17] });
  a.ensure(5000);
  b.ensure(5000);
  assert.deepEqual(a.rows, b.rows);
  assert.deepEqual(a.pickups, b.pickups);
});

t("every level × difficulty track keeps the no-trap rule", () => {
  let rows = 0;
  for (const d of DIFFS) {
    const diff = difficulties.find((x) => x.id === d)!;
    for (const l of levels) {
      const tr = buildTrack({ mode: "adventure", difficulty: d, level: l });
      tr.ensure(1e6);
      tr.sort();
      assert.ok(tr.done, `${l.id}/${d} finished`);
      assert.ok(tr.markers.some((m) => m.type === "finish"));
      assert.equal(tr.markers.filter((m) => m.type === "checkpoint").length, 2, `${l.id}/${d} checkpoints`);
      for (let i = 0; i < tr.rows.length; i++) {
        const r = tr.rows[i];
        const prev = tr.rows[i - 1];
        const gap = prev ? r.s - (prev.s + prev.len) : r.s;
        assert.ok(rowIsFair(prev?.cells ?? null, gap, r.cells, tr.p.speedAt(r.s), diff.reaction), `${l.id}/${d} row ${i}`);
        rows++;
      }
      // No pickup inside a solid obstacle.
      for (const p of tr.pickups) {
        for (const o of tr.obstacles) {
          if (o.lane !== p.lane || (o.role !== "block" && o.role !== "mover")) continue;
          assert.ok(p.s < o.s - 0.2 || p.s > o.s + o.len + 0.2, `${l.id}/${d} pickup ${p.id} inside obstacle ${o.id}`);
        }
      }
      if (l.mission.type === "key") assert.ok(tr.pickups.some((p) => p.type === "key"), `${l.id}/${d} has a key`);
      if (l.mission.type === "power") assert.ok(tr.pickups.some((p) => p.power === (l.mission as { power: string }).power), `${l.id}/${d} mission power`);
      assert.equal(tr.pickups.filter((p) => p.type === "gem").length, 3, `${l.id}/${d} gems`);
    }
  }
  console.log(`     ${rows} rows checked`);
});

const levelResults: Record<DifficultyId, { stars: number; coins: number; total: number }[]> = { little: [], adventurer: [], hunter: [], legend: [] };

t("path bot finishes all 200 level × difficulty runs without a bump", () => {
  for (const d of DIFFS) {
    for (const l of levels) {
      const track = buildTrack({ mode: "adventure", difficulty: d, level: l });
      const sim = new RunSim({ track, mode: "adventure", difficulty: d, level: l });
      const r = play(sim, pathBot);
      assert.ok(r.finished, `${l.id}/${d} finished (s=${sim.s.toFixed(1)} status=${sim.status})`);
      assert.equal(r.bumps, 0, `${l.id}/${d} bumps`);
      assert.ok(r.coins >= r.coinGoal, `${l.id}/${d} coins ${r.coins}/${r.coinGoal}`);
      levelResults[d].push({ stars: r.stars, coins: r.coins, total: r.coinTotal });
    }
  }
  for (const d of DIFFS) {
    const rs = levelResults[d];
    console.log(`     ${d}: avg stars ${(rs.reduce((n, r) => n + r.stars, 0) / rs.length).toFixed(2)}, avg coins ${Math.round(rs.reduce((n, r) => n + r.total, 0) / rs.length)}`);
  }
});

t("random-lane bot with reaction delay never gets trapped (3 seeds each)", () => {
  for (const d of DIFFS) {
    const diff = difficulties.find((x) => x.id === d)!;
    for (const l of levels) {
      for (let seed = 0; seed < 3; seed++) {
        const track = buildTrack({ mode: "adventure", difficulty: d, level: l });
        const sim = new RunSim({ track, mode: "adventure", difficulty: d, level: l });
        const r = play(sim, randomBot(makeRng(hashSeed(l.id, d, seed)), diff.reaction * 0.95));
        assert.ok(r.finished, `${l.id}/${d}/${seed} finished`);
        assert.equal(r.bumps, 0, `${l.id}/${d}/${seed} bumps`);
      }
    }
  }
});

t("endless runs stay fair for 3 km and change worlds", () => {
  for (const d of DIFFS) {
    const diff = difficulties.find((x) => x.id === d)!;
    for (let seed = 1; seed <= 3; seed++) {
      const track = buildTrack({ mode: "endless", difficulty: d, endlessWorlds: ["forest", "desert", "village"], seed: hashSeed("e", d, seed) });
      const sim = new RunSim({ track, mode: "endless", difficulty: d });
      const worldsSeen = new Set<string>([sim.world]);
      const bot = randomBot(makeRng(seed), diff.reaction * 0.95);
      for (let i = 0; i < 60 * 600 && sim.s < 3000; i++) {
        bot(sim);
        sim.update(1 / 60);
        for (const e of sim.drain()) if (e.type === "portal") worldsSeen.add(e.world);
      }
      assert.ok(sim.s >= 3000, `${d} reached 3 km (s=${sim.s})`);
      assert.equal(sim.bumps, 0, `${d}/${seed} bumps`);
      assert.ok(worldsSeen.size >= 3, `${d} worlds ${[...worldsSeen]}`);
    }
  }
});

t("practice mode never ends and never takes hearts", () => {
  const track = buildTrack({ mode: "practice", difficulty: "adventurer" });
  const sim = new RunSim({ track, mode: "practice", difficulty: "adventurer" });
  let signs = 0;
  for (let i = 0; i < 60 * 90; i++) {
    sim.update(1 / 60);
    for (const e of sim.drain()) if (e.type === "sign") signs++;
  }
  assert.equal(sim.status, "running");
  assert.ok(signs >= 5);
  assert.equal(sim.hearts, Infinity);
});

t("auto-assist lets the little explorer pass jumps and slides by only steering", () => {
  for (const l of levels.slice(0, 20)) {
    const track = buildTrack({ mode: "adventure", difficulty: "little", level: l });
    const sim = new RunSim({ track, mode: "adventure", difficulty: "little", level: l, autoAssist: true });
    const steer: Bot = (s) => {
      const { row, prev } = currentRow(s);
      if (row && (!prev || s.s > prev.s + prev.len + 0.32)) steerTo(s, row.path);
    };
    const r = play(sim, steer);
    assert.ok(r.finished);
    assert.equal(r.bumps, 0, `${l.id} bumps with assist`);
  }
});

t("adventure never ends early: hearts send you back to a checkpoint", () => {
  const l = levels[12];
  const track = buildTrack({ mode: "adventure", difficulty: "adventurer", level: l });
  const sim = new RunSim({ track, mode: "adventure", difficulty: "adventurer", level: l });
  let respawns = 0;
  for (let i = 0; i < 60 * 400 && sim.status !== "finished"; i++) {
    sim.update(1 / 60);
    for (const e of sim.drain()) if (e.type === "respawn") respawns++;
    // Help only after two respawns, to prove the level can still be finished.
    if (respawns >= 2) pathBot(sim);
  }
  assert.ok(respawns >= 2, "respawned");
  assert.equal(sim.status, "finished");
  assert.ok(sim.result().stars >= 1);
});

t("endless ends after the hearts run out", () => {
  const track = buildTrack({ mode: "endless", difficulty: "hunter", seed: 7 });
  const sim = new RunSim({ track, mode: "endless", difficulty: "hunter" });
  for (let i = 0; i < 60 * 300 && sim.status !== "over"; i++) sim.update(1 / 60);
  assert.equal(sim.status, "over");
  assert.equal(sim.bumps, 3);
});

/** A tiny track with one obstacle row, for power-up tests. */
function lab(cells: ("free" | "low" | "high" | "block" | "gap")[], power?: "shield" | "wings" | "magnet" | "clock" | "boots" | "doubler") {
  const track = buildTrack({ mode: "endless", difficulty: "adventurer", seed: 1 });
  track.ensure(1); // nothing yet beyond the start
  (track as unknown as { done: boolean }).done = true;
  track.rows.length = 0;
  track.obstacles.length = 0;
  track.pickups.length = 0;
  track.markers.length = 0;
  cells.forEach((c, lane) => {
    if (c !== "free") track.obstacles.push({ id: 900 + lane, role: c, lane, s: 60, len: 1.6, world: "forest", variant: 0, row: 0, span: 1, spanStart: lane });
  });
  for (let i = 0; i < 12; i++) track.pickups.push({ id: 100 + i, type: "coin", s: 30 + i * 1.7, lane: 0, y: 0.65 });
  if (power) track.pickups.push({ id: 50, type: "power", s: 20, lane: 1, y: 0.9, power });
  const sim = new RunSim({ track, mode: "endless", difficulty: "adventurer" });
  return sim;
}

t("shield takes one bump", () => {
  const sim = lab(["block", "block", "block"], "shield");
  const ev: string[] = [];
  for (let i = 0; i < 60 * 8; i++) {
    sim.update(1 / 60);
    ev.push(...sim.drain().map((e) => e.type));
  }
  assert.ok(ev.includes("power"));
  assert.ok(ev.includes("shield"));
  assert.equal(sim.bumps, 0);
  assert.equal(sim.hearts, 3);
});

t("wings fly over blocks and expire", () => {
  const sim = lab(["block", "block", "block"], "wings");
  let maxY = 0;
  const ev: string[] = [];
  for (let i = 0; i < 60 * 12; i++) {
    sim.update(1 / 60);
    maxY = Math.max(maxY, sim.y);
    ev.push(...sim.drain().map((e) => e.type));
  }
  assert.ok(maxY > 3, `flew (y=${maxY})`);
  assert.equal(sim.bumps, 0);
  assert.ok(ev.includes("powerEnd"));
  assert.equal(sim.power.wings, undefined);
});

t("magnet pulls coins from another lane", () => {
  const sim = lab(["free", "free", "free"], "magnet");
  for (let i = 0; i < 60 * 8; i++) sim.update(1 / 60);
  assert.equal(sim.coins, 12);
});

t("doubler doubles coins", () => {
  const sim = lab(["free", "free", "free"], "doubler");
  sim.input("left");
  // Stay in the middle until the power-up, then move to the coin lane.
  sim.input("right");
  for (let i = 0; i < 60 * 8; i++) {
    if (sim.s > 22 && sim.lane !== 0) sim.input("left");
    sim.update(1 / 60);
  }
  assert.equal(sim.coins, 24);
});

t("calm clock slows the run", () => {
  const a = lab(["free", "free", "free"]);
  const b = lab(["free", "free", "free"], "clock");
  for (let i = 0; i < 60 * 6; i++) {
    a.update(1 / 60);
    b.update(1 / 60);
  }
  assert.ok(b.s < a.s - 5, `clock ${b.s.toFixed(1)} vs ${a.s.toFixed(1)}`);
});

t("boots jump clears a block", () => {
  const sim = lab(["block", "block", "block"], "boots");
  for (let i = 0; i < 60 * 8; i++) {
    if (sim.power.boots && sim.grounded && sim.s > 60 - sim.speed * 0.35 && sim.s < 60) sim.input("jump");
    sim.update(1 / 60);
  }
  assert.equal(sim.bumps, 0);
});

t("jumping over a low obstacle and sliding under a high one", () => {
  for (const role of ["low", "high", "gap"] as const) {
    const sim = lab([role, role, role]);
    for (let i = 0; i < 60 * 8; i++) {
      const dist = 60 - (sim.s + 0.3);
      if (role !== "high" && sim.grounded && dist < sim.speed * AIR_TIME * 0.33 && dist > 0) sim.input("jump");
      if (role === "high" && !sim.sliding && dist < 2 && dist > 0) sim.input("slide");
      sim.update(1 / 60);
    }
    assert.equal(sim.bumps, 0, role);
  }
});

t("lane x positions are symmetric", () => {
  assert.equal(laneX(1, 3), 0);
  assert.equal(laneX(0, 2), -laneX(1, 2));
});

/* ------------------------------------------------------------------- save */

t("sanitize repairs broken or edited saves", () => {
  assert.deepEqual(sanitize(null), emptySave());
  assert.deepEqual(sanitize("x"), emptySave());
  const s = sanitize({
    wallet: -50,
    keys: "9",
    levels: { "forest-1": { stars: 99, gems: 255, plays: 2 }, "nope-1": { stars: 3 } },
    owned: ["hat-crown", "not-an-item"],
    equip: { hat: "hat-crown", glasses: "bandana-red" },
    settings: { difficulty: "godmode", music: 5, motion: "reduce" },
    achievements: ["first", "cheat"],
  });
  assert.equal(s.wallet, 0);
  assert.equal(s.keys, 0);
  assert.equal(s.levels["forest-1"].stars, 3);
  assert.equal(s.levels["forest-1"].gems, 7);
  assert.equal(s.levels["nope-1"], undefined);
  assert.ok(s.owned.includes("hat-crown") && !s.owned.includes("not-an-item"));
  assert.equal(s.equip.hat, "hat-crown");
  assert.equal(s.equip.glasses, "glasses-classic");
  assert.equal(s.settings.difficulty, "adventurer");
  assert.equal(s.settings.music, 1);
  assert.equal(s.settings.motion, "reduce");
  assert.deepEqual(s.achievements, ["first"]);
});

t("rewards are given once: stars, gems and keys", () => {
  const l = levels.find((x) => x.mission.type === "key")!;
  const track = buildTrack({ mode: "adventure", difficulty: "adventurer", level: l });
  const sim = new RunSim({ track, mode: "adventure", difficulty: "adventurer", level: l });
  // Path bot plus a detour for the key and gems.
  const r = play(sim, (s) => {
    const next = s.track.pickups.find((p) => (p.type === "key" || p.type === "gem") && !s.taken.has(p.id) && p.s > s.s && p.s - s.s < 14);
    const { row, prev } = currentRow(s);
    if (next && row && passable(row.cells[next.lane]) && (!prev || s.s > prev.s + prev.len + 0.32)) {
      steerTo(s, next.lane);
      act(s, row);
    } else pathBot(s);
  });
  assert.ok(r.finished);
  const a = applyResult(emptySave(), r);
  assert.equal(a.reward.newStars, r.stars);
  assert.equal(a.save.wallet, r.coins + r.stars * 25);
  assert.equal(a.save.keys, r.key ? 1 : 0);
  const b = applyResult(a.save, r);
  assert.equal(b.reward.newStars, 0);
  assert.equal(b.reward.starBonus, 0);
  assert.equal(b.reward.newGems, 0);
  assert.equal(b.reward.newKey, false);
  assert.equal(b.save.keys, a.save.keys);
  assert.equal(b.save.gemsTotal, a.save.gemsTotal);
  assert.equal(b.save.wallet, a.save.wallet + r.coins);
  assert.ok(a.save.achievements.includes("first"));
});

t("levels and worlds unlock in order", () => {
  let s = emptySave();
  assert.ok(levelUnlocked(s, "forest-1"));
  assert.ok(!levelUnlocked(s, "forest-2"));
  assert.ok(!worldUnlocked(s, "desert"));
  for (const l of levels.filter((x) => x.world === "forest")) {
    s = applyResult(s, { mode: "adventure", levelId: l.id, finished: true, coins: 10, coinGoal: 5, coinTotal: 20, gems: [], gemTotal: 3, key: false, bumps: 0, jumps: 1, slides: 0, distance: 300, seconds: 40, powersUsed: [], stars: 1, starCoins: false, starMission: false, score: 0 }).save;
  }
  assert.ok(worldUnlocked(s, "desert"));
  assert.ok(s.achievements.includes("forest"));
});

t("shop and chests", () => {
  let s = { ...emptySave(), wallet: 1000, keys: 2 };
  assert.equal(buy(s, "hat-crown"), null, "chest-only item cannot be bought");
  const bought = buy(s, "hat-cap")!;
  assert.equal(bought.wallet, 700);
  assert.equal(bought.equip.hat, "hat-cap");
  assert.equal(buy(bought, "hat-cap"), null, "no double purchase");
  assert.equal(equip(bought, "hat-explorer"), null, "cannot wear what you do not own");
  s = openChest(bought, "forest")!;
  assert.equal(s.keys, 0);
  assert.equal(s.wallet, 850);
  assert.ok(s.owned.includes("hat-explorer"));
  assert.equal(openChest(s, "forest"), null, "a chest opens once");
  assert.equal(openChest({ ...s, keys: 1 }, "desert"), null, "needs enough keys");
});

console.log(`\n${passed} tests passed`);
