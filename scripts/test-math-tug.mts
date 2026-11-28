/**
 * Tests for the «شدّ الحبل» engine. Run: node scripts/test-math-tug.ts
 * Checks thousands of generated questions per band and operation, plus the
 * match rules, with fixed seeds so failures are reproducible.
 */
import assert from "node:assert/strict";
import { add, div, eq, mul, parse, q, sub, toDecimal } from "../src/lib/math-tug/rational.ts";
import { bands, check, makeGenerator, valueOf, type Question } from "../src/lib/math-tug/questions.ts";
import { aiTurn, answer, configFor, nextRound, startMatch, tick } from "../src/lib/math-tug/match.ts";

let passed = 0;
const t = (name: string, fn: () => void) => {
  try {
    fn();
    passed++;
  } catch (e) {
    console.error("FAIL", name);
    throw e;
  }
};

/* rational */
t("rational basics", () => {
  assert.ok(eq(add(q(1, 3), q(1, 6)), q(1, 2)));
  assert.ok(eq(sub(q(1, 2), q(3, 4)), q(-1, 4)));
  assert.ok(eq(mul(q(2, 3), q(9, 4)), q(3, 2)));
  assert.ok(eq(div(q(1, 2), q(1, 4)), q(2)));
  assert.throws(() => div(q(1), q(0)));
  assert.throws(() => q(1, 0));
  assert.ok(eq(parse("0.1"), q(1, 10)));
  assert.ok(eq(add(parse("0.1"), parse("0.2")), parse("0.3")), "0.1 + 0.2 must be exactly 0.3");
  assert.equal(toDecimal(q(5, 2)), "2.5");
  assert.equal(toDecimal(q(-1, 4)), "-0.25");
  assert.equal(toDecimal(q(1, 3)), null);
});

/** Independent evaluator for numeric expressions the engine prints. */
function evaluate(expr: string): number | null {
  const src = expr.replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/").replace(/(\d+)²/g, "($1**2)").replace(/(\d+)³/g, "($1**3)").replace(/√(\d+)/g, "Math.sqrt($1)");
  if (/[^0-9+\-*/(). Mathsqr]/.test(src)) return null;
  try {
    return Function(`return (${src})`)() as number;
  } catch {
    return null;
  }
}

/* every band × every operation */
for (const b of bands) {
  for (const op of b.ops) {
    t(`band ${b.id} ${op}`, () => {
      const g = makeGenerator(b.id, [op], 1000 + b.id * 31 + op.length);
      const seen = new Set<string>();
      for (let i = 0; i < 1500; i++) {
        const qn: Question = g.next();
        assert.equal(qn.op, op);
        assert.ok(qn.choices.includes(qn.answer), `${qn.key}: answer not among choices`);
        assert.equal(new Set(qn.choices).size, qn.choices.length, `${qn.key}: duplicate choice text`);
        assert.ok(qn.choices.length >= 2 && qn.choices.length <= 4, `${qn.key}: choice count`);
        if (qn.kind === "number" || qn.kind === "ratio") {
          const vals = qn.choices.map((c) => valueOf(qn.kind, c));
          vals.forEach((v, k) => assert.ok(v, `${qn.key}: unparsable choice ${qn.choices[k]}`));
          for (let a = 0; a < vals.length; a++) for (let c = a + 1; c < vals.length; c++) assert.ok(!eq(vals[a]!, vals[c]!), `${qn.key}: two choices with the same value (${qn.choices})`);
          if (b.id <= 3) vals.forEach((v) => assert.ok(v!.n >= 0, `${qn.key}: negative choice for young band`));
        }
        assert.ok(check(qn, qn.answer), `${qn.key}: answer does not check`);
        assert.equal(qn.choices.filter((c) => check(qn, c)).length, 1, `${qn.key}: more than one correct choice`);
        assert.ok(!/NaN|Infinity|undefined/.test(JSON.stringify(qn)), `${qn.key}: bad value`);
        // where the expression is plain arithmetic, verify the answer independently
        if (qn.expr && qn.expr.endsWith("= ?") && qn.kind === "number" && !/[x:%/^]/.test(qn.expr.replace(" = ?", ""))) {
          const v = evaluate(qn.expr.replace(" = ?", ""));
          if (v !== null) assert.ok(Math.abs(v - Number(qn.answer)) < 1e-9, `${qn.key}: ${qn.expr} gives ${v}, engine says ${qn.answer}`);
        }
        seen.add(qn.key);
      }
      if (!["shapes"].includes(op)) assert.ok(seen.size > 5, `${op}: too little variety`);
    });
  }
}

t("equivalent fractions accepted", () => {
  const g = makeGenerator(4, ["fractions"], 7);
  for (let i = 0; i < 200; i++) {
    const qn = g.next();
    if (qn.kind === "number" && qn.answer.includes("/")) {
      const v = valueOf("number", qn.answer)!;
      assert.ok(check(qn, `${v.n * 3}/${v.d * 3}`), "unsimplified equivalent should still be correct");
      return;
    }
  }
});

t("same seed → same questions", () => {
  const a = makeGenerator(3, "all", 42), b = makeGenerator(3, "all", 42);
  for (let i = 0; i < 50; i++) assert.deepEqual(a.next(), b.next());
});

t("no immediate repeats", () => {
  const g = makeGenerator(2, ["add"], 5);
  const keys: string[] = [];
  for (let i = 0; i < 300; i++) keys.push(g.next().key);
  for (let i = 1; i < keys.length; i++) assert.notEqual(keys[i], keys[i - 1]);
});

/* match rules */
t("correct answers pull the rope and win", () => {
  const cfg = configFor(3);
  let s = startMatch(cfg);
  let id = 0;
  while (s.phase === "play") s = answer(s, cfg, "blue", true, 9000, id++);
  assert.equal(s.phase, "over");
  assert.equal(s.winner, "blue");
  assert.ok(s.rope <= -1);
});

t("wrong answers do not move the rope or go negative", () => {
  const cfg = configFor(3);
  let s = startMatch(cfg);
  s = answer(s, cfg, "red", false, 1000, 0);
  assert.equal(s.rope, 0);
  assert.equal(s.red.wrong, 1);
});

t("duplicate submissions ignored", () => {
  const cfg = configFor(3);
  let s = startMatch(cfg);
  s = answer(s, cfg, "red", true, 9000, 5);
  const r1 = s.rope;
  s = answer(s, cfg, "red", true, 9000, 5);
  s = answer(s, cfg, "red", true, 9000, 3);
  assert.equal(s.rope, r1);
  assert.equal(s.red.correct, 1);
});

t("no answers after the round ends", () => {
  const cfg = configFor(3);
  let s = startMatch(cfg);
  let id = 0;
  while (s.phase === "play") s = answer(s, cfg, "red", true, 9000, id++);
  const after = answer(s, cfg, "blue", true, 100, 999);
  assert.equal(after, s);
});

t("combo is capped", () => {
  const cfg = configFor(3);
  let s = startMatch(cfg);
  const forces: number[] = [];
  for (let i = 0; i < 6 && s.phase === "play"; i++) {
    s = answer(s, cfg, "blue", true, 99999, i);
    forces.push(s.lastPull!.force);
  }
  assert.ok(Math.max(...forces) <= cfg.pull + cfg.comboCap * cfg.comboStep + 1e-9);
});

t("time out: ground decides, dead heat → sudden death", () => {
  const cfg = configFor(3);
  let s = startMatch(cfg);
  s = answer(s, cfg, "red", true, 9000, 0);
  s = tick(s, cfg, 999);
  assert.equal(s.winner, "red");
  let d = startMatch(cfg);
  d = tick(d, cfg, 999);
  assert.equal(d.phase, "sudden");
  d = answer(d, cfg, "blue", true, 9000, 0);
  assert.equal(d.winner, "blue");
});

t("best of three", () => {
  const cfg = configFor(3, true);
  let s = startMatch(cfg);
  let id = 0;
  while (s.phase === "play") s = answer(s, cfg, "blue", true, 9000, id++);
  assert.equal(s.phase, "roundOver");
  s = nextRound(s, cfg);
  assert.equal(s.rope, 0);
  while (s.phase === "play") s = answer(s, cfg, "red", true, 9000, id++);
  s = nextRound(s, cfg);
  while (s.phase === "play") s = answer(s, cfg, "blue", true, 9000, id++);
  assert.equal(s.winner, "blue");
  assert.equal(s.blue.rounds, 2);
});

t("youngest band has no clock and no speed pressure", () => {
  const c = configFor(1);
  assert.equal(c.roundSeconds, null);
  assert.equal(c.speedBonus, 0);
});

t("AI is beatable and not perfect", () => {
  let x = 1;
  const roll = () => ((x = (x * 16807) % 2147483647) / 2147483647);
  let right = 0;
  for (let i = 0; i < 2000; i++) if (aiTurn("hard", 3, roll).correct) right++;
  assert.ok(right / 2000 < 0.95 && right / 2000 > 0.8);
});

console.log(`math-tug: ${passed} tests passed`);
