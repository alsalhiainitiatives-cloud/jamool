/**
 * «شدّ الحبل» question engine: data-driven, seeded and exact.
 *
 * - Six skill bands (ages are a suggestion, children pick freely).
 * - Each band offers its own operations; every operation has a generator.
 * - Answers are computed with exact rationals (no floating-point equality).
 * - Distractors are plausible mistakes, always distinct in value from the
 *   answer and from each other, and never negative for young bands.
 * - Expressions are space-separated tokens so the UI can render fractions,
 *   gaps and powers cleanly inside an LTR-isolated math line.
 */
import { add, cmp, div, eq, fracText, isInt, mul, q, sub, toDecimal, type Q } from "./rational.ts";

export type BandId = 1 | 2 | 3 | 4 | 5 | 6;
export type Op =
  | "count" | "compare" | "shapes" | "add" | "sub" | "sequence" | "missing" | "mul" | "div" | "mixed"
  | "fractions" | "decimals" | "order" | "percent" | "ratio" | "negative" | "powers" | "algebra" | "roots" | "reasoning";

export type Shape = "round" | "tri" | "square" | "hex" | "heart" | "star";
export const shapeName: Record<Shape, string> = { round: "الدائرة", tri: "المثلث", square: "المربع", hex: "الشكل السداسي", heart: "القلب", star: "النجمة" };

export type Visual =
  | { kind: "count"; item: Shape; n: number }
  | { kind: "groups"; item: Shape; a: number; b: number; how: "plus" | "minus" | "versus" };

export type AnswerKind = "number" | "symbol" | "ratio" | "shape";

export type Question = {
  key: string;
  band: BandId;
  op: Op;
  /** Short Arabic instruction. */
  prompt: string;
  /** Space-separated math tokens, "?" marks the gap. */
  expr?: string;
  visual?: Visual;
  kind: AnswerKind;
  answer: string;
  choices: string[];
  hint: string;
  /** The finished statement shown after answering. */
  explain: string;
};

export type Band = { id: BandId; title: string; ages: string; ops: Op[]; choices: number };

export const bands: Band[] = [
  { id: 1, title: "المستكشف الصغير", ages: "٤–٥", ops: ["count", "compare", "add", "sub", "sequence", "shapes"], choices: 3 },
  { id: 2, title: "البطل الصغير", ages: "٦–٧", ops: ["add", "sub", "sequence", "compare", "missing"], choices: 4 },
  { id: 3, title: "المتحدي", ages: "٨–٩", ops: ["mul", "div", "add", "sub", "mixed"], choices: 4 },
  { id: 4, title: "المحترف", ages: "١٠–١١", ops: ["fractions", "decimals", "mul", "div", "order"], choices: 4 },
  { id: 5, title: "العبقري", ages: "١٢–١٣", ops: ["percent", "ratio", "negative", "powers", "mixed"], choices: 4 },
  { id: 6, title: "الأسطورة", ages: "١٤–١٥", ops: ["algebra", "roots", "powers", "order", "reasoning"], choices: 4 },
];

export const opInfo: Record<Op, { label: string; symbol: string }> = {
  count: { label: "العدّ", symbol: "١٢٣" },
  compare: { label: "المقارنة", symbol: "<>" },
  shapes: { label: "الأشكال", symbol: "△" },
  add: { label: "الجمع", symbol: "+" },
  sub: { label: "الطرح", symbol: "−" },
  sequence: { label: "المتتاليات", symbol: "…" },
  missing: { label: "العدد المفقود", symbol: "□" },
  mul: { label: "الضرب", symbol: "×" },
  div: { label: "القسمة", symbol: "÷" },
  mixed: { label: "عمليات منوّعة", symbol: "±" },
  fractions: { label: "الكسور", symbol: "½" },
  decimals: { label: "الأعداد العشرية", symbol: "0.5" },
  order: { label: "ترتيب العمليات", symbol: "( )" },
  percent: { label: "النسبة المئوية", symbol: "%" },
  ratio: { label: "النسب والتناسب", symbol: ":" },
  negative: { label: "الأعداد السالبة", symbol: "−٣" },
  powers: { label: "القوى والأسس", symbol: "x²" },
  algebra: { label: "الجبر", symbol: "x" },
  roots: { label: "الجذور", symbol: "√" },
  reasoning: { label: "التفكير الرياضي", symbol: "؟" },
};

/* ---------------- seeded randomness ---------------- */

export type Rng = { next: () => number; int: (a: number, b: number) => number; pick: <T>(xs: readonly T[]) => T; shuffle: <T>(xs: T[]) => T[] };

export function rng(seed: number): Rng {
  let s = seed >>> 0 || 1;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (a: number, b: number) => a + Math.floor(next() * (b - a + 1));
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(next() * xs.length)];
  const shuffle = <T,>(xs: T[]) => {
    const a = [...xs];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  return { next, int, pick, shuffle };
}

/* ---------------- formatting ---------------- */

const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
export const sup = (n: number) => String(n).split("").map((c) => SUP[c] ?? c).join("");
/** Integers and exact decimals as decimals, everything else as a reduced fraction. */
const fmtNum = (v: Q, asFraction = false) => (asFraction ? fracText(v) : (toDecimal(v) ?? fracText(v)));
/** Negative numbers inside an expression get brackets: (−3). */
const tok = (n: number) => (n < 0 ? `(−${-n})` : String(n));

/** Value of an answer text (numbers, fractions, decimals, ratios) for exact comparison. */
export function valueOf(kind: AnswerKind, text: string): Q | null {
  try {
    if (kind === "ratio") {
      const [a, b] = text.split(":").map(Number);
      return q(a, b);
    }
    if (kind !== "number") return null;
    const t = text.replace("−", "-");
    if (t.includes("/")) {
      const [a, b] = t.split("/").map(Number);
      return q(a, b);
    }
    const neg = t.startsWith("-");
    const [i, f = ""] = t.replace("-", "").split(".");
    const d = 10 ** f.length;
    return q((neg ? -1 : 1) * (Number(i) * d + Number(f || 0)), d);
  } catch {
    return null;
  }
}

/** True when `given` is the right answer (equivalent fractions and decimals count). */
export function check(question: Question, given: string): boolean {
  if (question.kind === "number" || question.kind === "ratio") {
    const a = valueOf(question.kind, question.answer);
    const b = valueOf(question.kind, given);
    if (question.kind === "ratio") return given === question.answer; // a ratio must be in simplest form
    return !!a && !!b && eq(a, b);
  }
  return given === question.answer;
}

/* ---------------- distractors ---------------- */

function numberChoices(r: Rng, answer: Q, count: number, extra: Q[], opts: { min?: number; max?: number; asFraction?: boolean; integer?: boolean }): string[] {
  const pool: Q[] = [...extra];
  const steps = isInt(answer) ? [1, -1, 2, -2, 10, -10, 3, -3, 5, -5] : [];
  for (const s of steps) pool.push(add(answer, q(s)));
  if (!isInt(answer)) {
    const tenth = q(1, toDecimal(answer) && !opts.asFraction ? 10 : answer.d);
    for (const k of [1, -1, 2, -2, 10, -10]) pool.push(add(answer, mul(tenth, q(k))));
  }
  const chosen: Q[] = [];
  for (const v of r.shuffle(pool.filter(Boolean))) {
    if (chosen.length >= count - 1) break;
    if (eq(v, answer) || chosen.some((c) => eq(c, v))) continue;
    if (opts.min !== undefined && cmp(v, q(opts.min)) < 0) continue;
    if (opts.max !== undefined && cmp(v, q(opts.max)) > 0) continue;
    if (opts.integer && !isInt(v)) continue;
    chosen.push(v);
  }
  // fallback: walk away from the answer until we have enough
  for (let k = 1; chosen.length < count - 1; k++) {
    for (const s of [k, -k]) {
      const v = add(answer, q(s));
      if (chosen.length < count - 1 && !eq(v, answer) && !chosen.some((c) => eq(c, v)) && (opts.min === undefined || cmp(v, q(opts.min)) >= 0) && (opts.max === undefined || cmp(v, q(opts.max)) <= 0 || k > 20)) chosen.push(v);
    }
  }
  return r.shuffle([answer, ...chosen].map((v) => fmtNum(v, opts.asFraction)));
}

/* ---------------- generators ---------------- */

type Gen = (r: Rng, b: Band) => Omit<Question, "band" | "op">;
const SHAPES: Shape[] = ["round", "tri", "square", "hex", "heart", "star"];
const numQ = (r: Rng, b: Band, key: string, prompt: string, expr: string, answer: Q, extra: Q[], hint: string, opts: { min?: number; max?: number; asFraction?: boolean; integer?: boolean } = {}, visual?: Visual): Omit<Question, "band" | "op"> => {
  const text = fmtNum(answer, opts.asFraction);
  const young = b.id === 1 ? { max: 12 } : b.id === 2 ? { max: 30 } : {};
  return { key, prompt, expr, visual, kind: "number", answer: text, choices: numberChoices(r, answer, b.choices, extra, { ...young, ...opts }), hint, explain: expr.replace("?", text) };
};

const gens: Record<Op, Gen> = {
  count(r, b) {
    const n = r.int(2, 10);
    const item = r.pick(SHAPES);
    return numQ(r, b, `count:${n}:${item}`, "كم عددها؟", "", q(n), [], "عُدّها واحدة واحدة وأشِر إلى كل واحدة.", { min: 1 }, { kind: "count", item, n });
  },
  compare(r, b) {
    if (b.id === 1) {
      const a = r.int(1, 9);
      let c = r.int(1, 9);
      if (c === a) c = a === 9 ? 8 : a + 1;
      const item = r.pick(SHAPES);
      const big = Math.max(a, c);
      return { key: `cmp1:${a}:${c}`, prompt: "أيّ عدد أكبر؟", expr: "", visual: { kind: "groups", item, a, b: c, how: "versus" }, kind: "number", answer: String(big), choices: r.shuffle([String(a), String(c)]), hint: "عُدّ كل مجموعة، الأكثر عددًا هي الأكبر.", explain: `${big} أكبر` };
    }
    const a = r.int(0, 20);
    const c = r.next() < 0.2 ? a : r.int(0, 20);
    const sym = a > c ? ">" : a < c ? "<" : "=";
    return { key: `cmp:${a}:${c}`, prompt: "اختر الإشارة الصحيحة", expr: `${a} ? ${c}`, kind: "symbol", answer: sym, choices: [">", "<", "="], hint: "الفم المفتوح يأكل العدد الأكبر.", explain: `${a} ${sym} ${c}` };
  },
  shapes(r, b) {
    const target = r.pick(SHAPES);
    const others = r.shuffle(SHAPES.filter((s) => s !== target)).slice(0, b.choices - 1);
    return { key: `shape:${target}`, prompt: `أين ${shapeName[target]}؟`, kind: "shape", answer: target, choices: r.shuffle([target, ...others]), hint: "انظر إلى عدد الأضلاع والزوايا.", explain: `هذا ${shapeName[target]}` };
  },
  add(r, b) {
    if (b.id === 1) {
      const a = r.int(1, 5), c = r.int(1, 5);
      const item = r.pick(SHAPES);
      return numQ(r, b, `add1:${a}:${c}`, "كم المجموع؟", `${a} + ${c} = ?`, q(a + c), [], "ضع المجموعتين معًا وعُدّها كلها.", { min: 0 }, { kind: "groups", item, a, b: c, how: "plus" });
    }
    if (b.id === 2) {
      const a = r.int(1, 15), c = r.int(1, 20 - a);
      return numQ(r, b, `add2:${a}:${c}`, "احسب", `${a} + ${c} = ?`, q(a + c), [q(Math.abs(a - c))], `ابدأ من ${a} وعُدّ ${c} إلى الأمام.`, { min: 0 });
    }
    const a = r.int(100, 799), c = r.int(10, 999 - a);
    return numQ(r, b, `add3:${a}:${c}`, "احسب", `${a} + ${c} = ?`, q(a + c), [q(a + c + 10), q(a + c - 10), q(a + c + 100)], "اجمع الآحاد ثم العشرات ثم المئات، ولا تنسَ الحمل.", { min: 0 });
  },
  sub(r, b) {
    if (b.id === 1) {
      const a = r.int(2, 9), c = r.int(1, a - 1);
      const item = r.pick(SHAPES);
      return numQ(r, b, `sub1:${a}:${c}`, "كم بقي؟", `${a} − ${c} = ?`, q(a - c), [], "احذف من المجموعة ثم عُدّ ما بقي.", { min: 0 }, { kind: "groups", item, a, b: c, how: "minus" });
    }
    if (b.id === 2) {
      const a = r.int(3, 20), c = r.int(1, a);
      return numQ(r, b, `sub2:${a}:${c}`, "احسب", `${a} − ${c} = ?`, q(a - c), [q(a + c)], `ابدأ من ${a} وعُدّ ${c} إلى الخلف.`, { min: 0 });
    }
    const a = r.int(120, 999), c = r.int(11, a - 1);
    return numQ(r, b, `sub3:${a}:${c}`, "احسب", `${a} − ${c} = ?`, q(a - c), [q(a - c + 10), q(a - c - 10)], "اطرح الآحاد ثم العشرات ثم المئات، واستلف عند الحاجة.", { min: 0 });
  },
  sequence(r, b) {
    const step = b.id === 1 ? 1 : r.pick([2, 5, 10]);
    const start = b.id === 1 ? r.int(1, 6) : step * r.int(0, 4) + (step === 2 ? r.int(0, 1) : 0);
    const len = b.id === 1 ? 4 : 5;
    const gap = r.int(1, len - 1);
    const xs = Array.from({ length: len }, (_, i) => start + i * step);
    const expr = xs.map((x, i) => (i === gap ? "?" : String(x))).join(" ، ");
    return numQ(r, b, `seq:${start}:${step}:${gap}`, "ما العدد المفقود؟", expr, q(xs[gap]), [], `كل عدد يزيد ${step} على الذي قبله.`, { min: 0 });
  },
  missing(r, b) {
    const a = r.int(1, 12), c = r.int(1, 8);
    if (r.next() < 0.5) return numQ(r, b, `mis+:${a}:${c}`, "ما العدد المفقود؟", `${a} + ? = ${a + c}`, q(c), [q(a + c)], `كم نضيف إلى ${a} لنصل إلى ${a + c}؟`, { min: 0 });
    return numQ(r, b, `mis-:${a}:${c}`, "ما العدد المفقود؟", `? − ${c} = ${a}`, q(a + c), [q(a), q(a - c)], `أي عدد إذا أخذنا منه ${c} بقي ${a}؟`, { min: 0 });
  },
  mul(r, b) {
    if (b.id <= 3) {
      const a = r.int(2, 10), c = r.int(2, 10);
      return numQ(r, b, `mul:${a}:${c}`, "احسب", `${a} × ${c} = ?`, q(a * c), [q(a + c), q(a * (c + 1)), q(a * (c - 1))], `${a} × ${c} يعني جمع ${a} عدد ${c} مرات.`, { min: 0 });
    }
    const a = r.int(12, 99), c = r.int(3, 9);
    return numQ(r, b, `mul4:${a}:${c}`, "احسب", `${a} × ${c} = ?`, q(a * c), [q(a * c + 10), q(a * c - 10), q(a * (c + 1))], `فكّك ${a} إلى عشرات وآحاد، واضرب كل جزء في ${c}.`, { min: 0 });
  },
  div(r, b) {
    const c = b.id <= 3 ? r.int(2, 10) : r.int(3, 12);
    const res = b.id <= 3 ? r.int(2, 10) : r.int(11, 40);
    const a = c * res;
    return numQ(r, b, `div:${a}:${c}`, "احسب", `${a} ÷ ${c} = ?`, q(res), [q(res + 1), q(res - 1), q(c)], `أي عدد إذا ضربناه في ${c} أعطى ${a}؟`, { min: 1 });
  },
  mixed(r, b) {
    if (b.id <= 3) return gens[r.pick(["add", "sub", "mul", "div"] as Op[])](r, b);
    // band 5+: integer operations including negatives
    return gens[r.pick(["negative", "order", "mul"] as Op[])](r, { ...b, id: Math.min(b.id, 5) as BandId });
  },
  fractions(r, b) {
    const kind = r.int(0, 2);
    if (kind === 0) {
      const d = r.pick([3, 4, 5, 6, 8, 10]);
      const a = r.int(1, d - 1), c = r.int(1, d - 1);
      const ans = q(a + c, d);
      return numQ(r, b, `fadd:${a}:${c}:${d}`, "احسب واكتب الناتج في أبسط صورة", `${a}/${d} + ${c}/${d} = ?`, ans, [q(a + c, 2 * d), q(a + c + 1, d), q(Math.abs(a - c) || 1, d)], "المقام نفسه، فاجمع البسطين فقط ثم بسّط.", { asFraction: true });
    }
    if (kind === 1) {
      const d = r.pick([2, 3, 4, 5]);
      const a = r.int(1, d - 1), k = r.int(2, 4);
      return numQ(r, b, `feq:${a}:${d}:${k}`, "أكمل الكسر المكافئ", `${a}/${d} = ?/${d * k}`, q(a * k), [q(a + k), q(a * k + 1), q(d * k - a)], `ضربنا المقام في ${k}، فاضرب البسط في ${k} أيضًا.`, { min: 1 });
    }
    const d = r.pick([4, 6, 8, 10, 12]);
    const half = q(1, 2);
    const a = r.int(1, d - 1);
    const f = q(a, d);
    const sym = cmp(f, half) > 0 ? ">" : cmp(f, half) < 0 ? "<" : "=";
    return { key: `fcmp:${a}:${d}`, prompt: "اختر الإشارة الصحيحة", expr: `${a}/${d} ? 1/2`, kind: "symbol", answer: sym, choices: [">", "<", "="], hint: `نصف ${d} هو ${d / 2}.`, explain: `${a}/${d} ${sym} 1/2` };
  },
  decimals(r, b) {
    const a = r.int(11, 89), c = r.int(11, 89);
    const x = q(a, 10), y = q(c, 10);
    if (r.next() < 0.5) {
      return numQ(r, b, `dadd:${a}:${c}`, "احسب", `${toDecimal(x)} + ${toDecimal(y)} = ?`, add(x, y), [q(a + c, 100), add(add(x, y), q(1))], "ضع الفاصلتين تحت بعضهما ثم اجمع.", {});
    }
    const [hi, lo] = cmp(x, y) >= 0 ? [x, y] : [y, x];
    return numQ(r, b, `dsub:${a}:${c}`, "احسب", `${toDecimal(hi)} − ${toDecimal(lo)} = ?`, sub(hi, lo), [add(hi, lo)], "ضع الفاصلتين تحت بعضهما ثم اطرح.", { min: 0 });
  },
  order(r, b) {
    if (b.id <= 5) {
      const a = r.int(2, 20), c = r.int(2, 9), d = r.int(2, 9);
      if (r.next() < 0.5) return numQ(r, b, `ord:${a}:${c}:${d}`, "احسب (انتبه للترتيب)", `${a} + ${c} × ${d} = ?`, q(a + c * d), [q((a + c) * d)], "الضرب قبل الجمع.", { min: 0 });
      return numQ(r, b, `ordp:${a}:${c}:${d}`, "احسب (انتبه للأقواس)", `( ${a} + ${c} ) × ${d} = ?`, q((a + c) * d), [q(a + c * d)], "ما بين الأقواس أولًا.", { min: 0 });
    }
    const a = r.int(2, 12), c = r.int(2, 12), m = r.int(2, 6), e = r.int(2, 6), k = r.int(2, 9);
    const dd = e * k;
    const ans = (a + c) * m - dd / e;
    return numQ(r, b, `ord6:${a}:${c}:${m}:${dd}:${e}`, "احسب", `( ${a} + ${c} ) × ${m} − ${dd} ÷ ${e} = ?`, q(ans), [((a + c) * m - dd) / e, a + c * m - k, (a + c) * m].filter((v) => Number.isInteger(v)).map((v) => q(v)), "الأقواس، ثم الضرب والقسمة، ثم الطرح.", { integer: true });
  },
  percent(r, b) {
    const p = r.pick([10, 20, 25, 50, 75]);
    const base = p === 25 || p === 75 ? 4 * r.int(2, 25) : p === 20 ? 5 * r.int(2, 20) : 10 * r.int(1, 15);
    const ans = (p * base) / 100;
    return numQ(r, b, `pct:${p}:${base}`, "احسب النسبة المئوية", `${p}% × ${base} = ?`, q(ans), [q(base - ans), q(ans * 2), q(p)], `${p}% تعني ${p} من كل ١٠٠.`, { min: 0 });
  },
  ratio(r, b) {
    if (r.next() < 0.5) {
      const g = r.int(2, 6), x = r.int(1, 6);
      let y = r.int(1, 7);
      if (y === x) y += 1;
      const s = (n: number, m: number) => `${n}:${m}`;
      const gx = x / gcdN(x, y), gy = y / gcdN(x, y);
      const answer = s(gx, gy);
      const pool = [s(gy, gx), s(gx + 1, gy), s(gx, gy + 1), s(gx * 2, gy * 3)].filter((t, i, a) => a.indexOf(t) === i && !eq(valueOf("ratio", t)!, q(gx, gy)));
      return { key: `ratio:${x * g}:${y * g}`, prompt: "اكتب النسبة في أبسط صورة", expr: `${x * g} : ${y * g} = ?`, kind: "ratio", answer, choices: r.shuffle([answer, ...pool.slice(0, b.choices - 1)]), hint: `اقسم الحدّين على ${g}.`, explain: `${x * g} : ${y * g} = ${answer}` };
    }
    const a = r.int(1, 6), bb = r.int(2, 8), k = r.int(2, 6);
    return numQ(r, b, `prop:${a}:${bb}:${k}`, "أكمل التناسب", `${a}/${bb} = ?/${bb * k}`, q(a * k), [q(a + k), q(bb * k - a)], `ضربنا ${bb} في ${k}.`, { min: 1 });
  },
  negative(r, b) {
    const t = r.int(0, 2);
    if (t === 0) {
      const a = -r.int(1, 20), c = r.int(1, 20);
      return numQ(r, b, `neg+:${a}:${c}`, "احسب", `${tok(a)} + ${c} = ?`, q(a + c), [q(-a + c), q(a - c)], "تحرّك على خط الأعداد إلى اليمين بمقدار العدد الموجب.", {});
    }
    if (t === 1) {
      const a = r.int(1, 15), c = r.int(a + 1, 25);
      return numQ(r, b, `neg-:${a}:${c}`, "احسب", `${a} − ${c} = ?`, q(a - c), [q(c - a)], `${c} أكبر من ${a}، فالناتج سالب.`, {});
    }
    const a = -r.int(2, 9), c = r.pick([-1, 1]) * r.int(2, 9);
    return numQ(r, b, `negx:${a}:${c}`, "احسب", `${tok(a)} × ${tok(c)} = ?`, q(a * c), [q(-a * c)], "سالب × سالب = موجب، وسالب × موجب = سالب.", {});
  },
  powers(r, b) {
    if (b.id <= 5) {
      const t = r.int(0, 2);
      const [base, exp] = t === 0 ? [r.int(2, 15), 2] : t === 1 ? [r.int(2, 6), 3] : [2, r.int(2, 10)];
      const ans = base ** exp;
      return numQ(r, b, `pow:${base}:${exp}`, "احسب", `${base}${sup(exp)} = ?`, q(ans), [q(base * exp), q(ans + base), q(base ** (exp - 1))], `اضرب ${base} في نفسه ${exp} مرات.`, { min: 0 });
    }
    const base = r.pick([2, 3, 5, 10]), m = r.int(2, 6), n = r.int(2, 5);
    if (r.next() < 0.5) return numQ(r, b, `powm:${base}:${m}:${n}`, "أوجد الأس", `${base}${sup(m)} × ${base}${sup(n)} = ${base}^?`, q(m + n), [q(m * n), q(Math.abs(m - n) || 1)], "عند ضرب قوى لها الأساس نفسه نجمع الأسس.", { min: 1 });
    return numQ(r, b, `powp:${base}:${m}:${n}`, "أوجد الأس", `( ${base}${sup(m)} )${sup(n)} = ${base}^?`, q(m * n), [q(m + n), q(m * n + 1)], "قوة القوة: نضرب الأسس.", { min: 1 });
  },
  algebra(r, b) {
    const a = r.int(2, 9), x = r.int(-5, 12), c = r.int(-15, 20);
    const rhs = a * x + c;
    if (r.next() < 0.65) {
      const left = c >= 0 ? `${a}x + ${c}` : `${a}x − ${-c}`;
      return numQ(r, b, `lin:${a}:${x}:${c}`, "أوجد قيمة x", `${left} = ${rhs}`, q(x), [q(rhs - c), q(x + 1), q(-x)], `انقل ${Math.abs(c)} إلى الطرف الآخر ثم اقسم على ${a}.`, {});
    }
    const v = r.int(2, 9);
    const left = c >= 0 ? `${a}x + ${c}` : `${a}x − ${-c}`;
    return numQ(r, b, `eval:${a}:${v}:${c}`, `احسب عندما x = ${v}`, `${left} = ?`, q(a * v + c), [q(a + v + c), q(a * v - c)], `عوّض ${v} مكان x.`, {});
  },
  roots(r, b) {
    const n = r.int(2, 20);
    if (r.next() < 0.7) return numQ(r, b, `root:${n}`, "احسب", `√${n * n} = ?`, q(n), [(n * n) / 2, n + 1, n - 1, n * 2].filter((v) => Number.isInteger(v)).map((v) => q(v)), `أي عدد إذا ضربناه في نفسه أعطى ${n * n}؟`, { min: 0, integer: true });
    const m = r.int(2, 9);
    return numQ(r, b, `root2:${n}:${m}`, "احسب", `√${n * n} + ${m}² = ?`, q(n + m * m), [q(n + 2 * m), q(n * n + m * m)], "احسب الجذر والمربع كلًّا على حدة ثم اجمع.", { min: 0 });
  },
  reasoning(r, b) {
    const t = r.int(0, 3);
    let xs: number[];
    let hint: string;
    if (t === 0) {
      const s = r.int(2, 9), st = -r.int(2, 7);
      xs = Array.from({ length: 5 }, (_, i) => s + i * st);
      hint = `كل حد ينقص ${-st}.`;
    } else if (t === 1) {
      const s = r.int(1, 4), f = r.pick([2, 3]);
      xs = Array.from({ length: 5 }, (_, i) => s * f ** i);
      hint = `كل حد يُضرب في ${f}.`;
    } else if (t === 2) {
      const s = r.int(1, 4);
      xs = Array.from({ length: 5 }, (_, i) => (s + i) ** 2);
      hint = "إنها مربعات أعداد متتالية.";
    } else {
      const a = r.int(1, 3), c = r.int(1, 4);
      xs = [a, c];
      for (let i = 2; i < 5; i++) xs.push(xs[i - 1] + xs[i - 2]);
      hint = "كل حد مجموع الحدّين اللذين قبله.";
    }
    const ans = xs.pop()!;
    return numQ(r, b, `rsn:${t}:${xs.join(",")}`, "ما الحد التالي؟", `${xs.map(tok).join(" ، ")} ، ?`, q(ans), [q(xs[3] + (xs[3] - xs[2])), q(ans + 1)], hint, {});
  },
};

function gcdN(a: number, b: number) {
  while (b) [a, b] = [b, a % b];
  return Math.abs(a) || 1;
}

/* ---------------- the generator ---------------- */

export type Generator = { next: (op?: Op) => Question; band: Band; ops: Op[] };

/**
 * A stream of questions for a band and a set of operations. It avoids
 * repeating a recent question and is fully reproducible from its seed.
 */
export function makeGenerator(bandId: BandId, ops: Op[] | "all", seed: number): Generator {
  const band = bands.find((x) => x.id === bandId)!;
  const allowed = ops === "all" ? band.ops : ops.filter((o) => band.ops.includes(o));
  const use = allowed.length ? allowed : band.ops;
  const r = rng(seed);
  const recent: string[] = [];
  const next = (forced?: Op): Question => {
    for (let tries = 0; ; tries++) {
      const op = forced ?? r.pick(use);
      const body = gens[op](r, band);
      if (recent.includes(body.key) && tries < 12) continue;
      recent.push(body.key);
      if (recent.length > 24) recent.shift();
      return { ...body, band: band.id, op };
    }
  };
  return { next, band, ops: use };
}

/** Exposes the internal helpers for tests. */
export const __test = { div, mul };
