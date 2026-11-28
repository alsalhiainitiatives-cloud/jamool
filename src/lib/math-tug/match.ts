/**
 * «شدّ الحبل» match rules: a pure, deterministic simulation. The UI only
 * reads this state and animates towards it; nothing visual decides a result.
 *
 * rope: −1 … +1. Negative means the blue team (left) is winning ground,
 * positive the red team (right). A round is won when |rope| reaches 1,
 * or, when time runs out, by whoever holds more ground. A dead heat at
 * the bell goes to a short sudden-death: the next correct answer wins.
 */
import type { BandId } from "./questions.ts";

export type Side = "blue" | "red";
export type MatchConfig = {
  /** Rope gained by one correct answer (fraction of the distance to win). */
  pull: number;
  /** Extra pull per answer in a streak, and how many answers it can grow for. */
  comboStep: number;
  comboCap: number;
  /** Optional, limited bonus for a quick answer (0 disables it). */
  speedBonus: number;
  speedWindowMs: number;
  /** Seconds per round; null means no clock (youngest band and practice). */
  roundSeconds: number | null;
  /** Rounds needed to win the match (1 = single round, 2 = best of three). */
  roundsToWin: number;
  /** |rope| under this at the bell counts as a draw. */
  tieMargin: number;
};

/** All tuning lives here. */
export function configFor(band: BandId, bestOfThree = false): MatchConfig {
  const young = band <= 2;
  return {
    pull: band === 1 ? 0.15 : 0.1,
    comboStep: 0.015,
    comboCap: 3,
    speedBonus: young ? 0 : 0.02,
    speedWindowMs: band <= 3 ? 5000 : 4000,
    roundSeconds: band === 1 ? null : band === 2 ? 120 : 90,
    roundsToWin: bestOfThree ? 2 : 1,
    tieMargin: 0.02,
  };
}

export type TeamStats = { correct: number; wrong: number; streak: number; best: number; rounds: number };
export type Phase = "play" | "sudden" | "roundOver" | "over";
export type MatchState = {
  rope: number;
  round: number;
  phase: Phase;
  /** Seconds left in the round (null when untimed). */
  left: number | null;
  blue: TeamStats;
  red: TeamStats;
  roundWinner: Side | "draw" | null;
  winner: Side | "draw" | null;
  /** Monotonic counter of accepted answers, used to drop duplicates. */
  seq: number;
  lastPull: { side: Side; force: number; seq: number } | null;
  /** Last answer id accepted from each side (repeated or stale submissions are dropped). */
  ids: { blue: number; red: number };
};

const team = (): TeamStats => ({ correct: 0, wrong: 0, streak: 0, best: 0, rounds: 0 });

export function startMatch(cfg: MatchConfig): MatchState {
  return { rope: 0, round: 1, phase: "play", left: cfg.roundSeconds, blue: team(), red: team(), roundWinner: null, winner: null, seq: 0, lastPull: null, ids: { blue: -1, red: -1 } };
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function endRound(s: MatchState, cfg: MatchConfig, w: Side | "draw"): MatchState {
  const blue = { ...s.blue, rounds: s.blue.rounds + (w === "blue" ? 1 : 0) };
  const red = { ...s.red, rounds: s.red.rounds + (w === "red" ? 1 : 0) };
  const done = blue.rounds >= cfg.roundsToWin || red.rounds >= cfg.roundsToWin;
  return { ...s, blue, red, roundWinner: w, phase: done ? "over" : "roundOver", winner: done ? (blue.rounds > red.rounds ? "blue" : red.rounds > blue.rounds ? "red" : "draw") : null };
}

/**
 * One answer from one side. `id` is the answer's own sequence number as the
 * player saw it; a stale or repeated submission (same id) is ignored, and
 * nothing is accepted once a round is over.
 */
export function answer(s: MatchState, cfg: MatchConfig, side: Side, correct: boolean, ms: number, id: number): MatchState {
  if (s.phase !== "play" && s.phase !== "sudden") return s;
  if (id <= s.ids[side]) return s;
  const ids = { ...s.ids, [side]: id };
  const t = s[side];
  if (!correct) {
    return { ...s, ids, [side]: { ...t, wrong: t.wrong + 1, streak: 0 } } as MatchState;
  }
  const streak = t.streak + 1;
  const combo = Math.min(streak - 1, cfg.comboCap) * cfg.comboStep;
  const fast = cfg.speedBonus && ms < cfg.speedWindowMs ? cfg.speedBonus * (1 - ms / cfg.speedWindowMs) : 0;
  const force = cfg.pull + combo + fast;
  const dir = side === "blue" ? -1 : 1;
  const rope = clamp(s.rope + dir * force, -1, 1);
  let next: MatchState = { ...s, ids, rope, seq: s.seq + 1, lastPull: { side, force, seq: s.seq + 1 }, [side]: { ...t, correct: t.correct + 1, streak, best: Math.max(t.best, streak) } } as MatchState;
  if (s.phase === "sudden" || Math.abs(rope) >= 1) next = endRound(next, cfg, side);
  return next;
}

/** Clock tick (seconds). At zero the ground decides; a dead heat goes to sudden death. */
export function tick(s: MatchState, cfg: MatchConfig, dt: number): MatchState {
  if (s.phase !== "play" || s.left === null) return s;
  const left = Math.max(0, s.left - dt);
  if (left > 0) return { ...s, left };
  if (Math.abs(s.rope) < cfg.tieMargin) return { ...s, left: 0, phase: "sudden" };
  return endRound({ ...s, left: 0 }, cfg, s.rope < 0 ? "blue" : "red");
}

export function nextRound(s: MatchState, cfg: MatchConfig): MatchState {
  if (s.phase !== "roundOver") return s;
  return { ...s, rope: 0, round: s.round + 1, phase: "play", left: cfg.roundSeconds, roundWinner: null, lastPull: null, blue: { ...s.blue, streak: 0 }, red: { ...s.red, streak: 0 } };
}

export const accuracy = (t: TeamStats) => (t.correct + t.wrong ? Math.round((100 * t.correct) / (t.correct + t.wrong)) : 0);

/* ---------------- computer opponent ---------------- */

export type AiLevel = "easy" | "normal" | "hard";
export const aiProfiles: Record<AiLevel, { label: string; accuracy: number; meanMs: number; jitterMs: number }> = {
  easy: { label: "ثعلوب المبتدئ", accuracy: 0.65, meanMs: 7000, jitterMs: 2500 },
  normal: { label: "ثعلوب الذكي", accuracy: 0.8, meanMs: 5000, jitterMs: 1800 },
  hard: { label: "ثعلوب البطل", accuracy: 0.9, meanMs: 3500, jitterMs: 1200 },
};

/**
 * The computer answers its own questions from the same band, so both sides
 * face the same difficulty. It is right `accuracy` of the time and takes a
 * human-like time; nothing about the outcome is pre-decided. Slower for
 * younger bands.
 */
export function aiTurn(level: AiLevel, band: BandId, roll: () => number): { ms: number; correct: boolean } {
  const p = aiProfiles[level];
  const slow = band === 1 ? 1.6 : band === 2 ? 1.25 : 1;
  const ms = Math.max(1200, (p.meanMs + (roll() * 2 - 1) * p.jitterMs) * slow);
  return { ms, correct: roll() < p.accuracy };
}
