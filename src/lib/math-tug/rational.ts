/**
 * Exact rational numbers for the question engine, so fractions, decimals
 * and percentages are compared exactly and never through floating point.
 * Values are always kept reduced with a positive denominator.
 */
export type Q = { n: number; d: number };

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

export function q(n: number, d = 1): Q {
  if (!Number.isInteger(n) || !Number.isInteger(d)) throw new Error(`non-integer rational ${n}/${d}`);
  if (d === 0) throw new Error("zero denominator");
  const s = d < 0 ? -1 : 1;
  const g = gcd(n, d);
  return { n: (s * n) / g || 0, d: (s * d) / g };
}

export const add = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Q, b: Q) => q(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
export const div = (a: Q, b: Q) => {
  if (b.n === 0) throw new Error("division by zero");
  return q(a.n * b.d, a.d * b.n);
};
export const eq = (a: Q, b: Q) => a.n === b.n && a.d === b.d;
export const cmp = (a: Q, b: Q) => Math.sign(a.n * b.d - b.n * a.d);
export const isInt = (a: Q) => a.d === 1;

/** Parses "7", "-3", "2.5", "3/4" exactly. */
export function parse(s: string): Q {
  const t = s.trim().replace("−", "-");
  if (/^-?\d+\/\d+$/.test(t)) {
    const [a, b] = t.split("/").map(Number);
    return q(a, b);
  }
  if (/^-?\d+(\.\d+)?$/.test(t)) {
    const neg = t.startsWith("-");
    const [i, f = ""] = t.replace("-", "").split(".");
    const d = 10 ** f.length;
    return q((neg ? -1 : 1) * (Number(i) * d + Number(f || 0)), d);
  }
  throw new Error(`cannot parse ${s}`);
}

/** Exact decimal text when the denominator is 2^a·5^b, otherwise null. */
export function toDecimal(a: Q): string | null {
  let d = a.d;
  let k = 0;
  while (d % 2 === 0) { d /= 2; k++; }
  let m = 0;
  while (d % 5 === 0) { d /= 5; m++; }
  if (d !== 1) return null;
  const places = Math.max(k, m);
  const scaled = (a.n * 10 ** places) / a.d;
  if (!places) return String(scaled);
  const neg = scaled < 0;
  const s = String(Math.abs(scaled)).padStart(places + 1, "0");
  return `${neg ? "-" : ""}${s.slice(0, -places)}.${s.slice(-places)}`;
}

export const fracText = (a: Q) => (a.d === 1 ? String(a.n) : `${a.n}/${a.d}`);
