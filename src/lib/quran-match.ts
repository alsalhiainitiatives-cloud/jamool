/**
 * Loose comparison between Uthmani verse text and what a speech recogniser
 * hears. Both sides are reduced to a bare letter skeleton (no diacritics,
 * no Qur'anic annotation marks, unified alef/ya/ta-marbuta forms) and then
 * compared with a small edit-distance tolerance, because Uthmani spelling
 * (e.g. ٱلْعَٰلَمِينَ) differs from everyday spelling (العالمين).
 * The verse text itself is never changed; this only drives matching.
 */

const STRIP = /[ؐ-ًؚ-ٰٟۖ-ۭـ‌-‏﻿]/g;

/**
 * `spoken` reads the Uthmani dagger alef (ـٰ) and the waw/ya written for a
 * long alef (صلوٰة، موسىٰ) as a full alef, the way the word is pronounced.
 */
export function normalizeArabic(s: string, spoken = false) {
  const t = spoken ? s.replace(/[وى]\u0670/g, "ا").replace(/\u0670/g, "ا") : s;
  return t
    .replace(STRIP, "")
    .replace(/[ٱأإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ئ/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ة/g, "ه")
    .replace(/[^ء-ي]/g, "");
}

function distance(a: string, b: string) {
  if (a === b) return 0;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

/**
 * Does a heard word match the expected word? The expected side carries two
 * skeletons (as written, and as spoken with its long alefs). Long words
 * (6+ letters) also tolerate one stray letter from the recogniser; short
 * words must match exactly, so «واحد» is not «أحد» and «قال» is not «قل».
 */
export function sameWord(expected: string | string[], heard: string) {
  if (!heard) return false;
  return (Array.isArray(expected) ? expected : [expected]).some(
    (e) => e === heard || (Math.min(e.length, heard.length) >= 6 && distance(e, heard) <= 1),
  );
}

export type Unit = { ayah: number; display: string; norm: string; forms: string[] };

/**
 * Splits verses into word units. Stand-alone pause marks (ۚ ۖ …) have no
 * letters, so they ride along with the word before them.
 */
export function toUnits(ayahs: { number: number; text: string }[]): Unit[] {
  const out: Unit[] = [];
  for (const a of ayahs) {
    for (const token of a.text.split(/\s+/).filter(Boolean)) {
      const norm = normalizeArabic(token);
      const prev = out[out.length - 1];
      if (!norm && prev && prev.ayah === a.number) prev.display += " " + token;
      else if (norm) out.push({ ayah: a.number, display: token, norm, forms: [...new Set([norm, normalizeArabic(token, true)])] });
    }
  }
  return out;
}

/** Words a child may say before the surah itself (isti'adha, basmala). */
export const openingWords = new Set(["اعوذ", "بالله", "من", "الشيطان", "الرجيم", "بسم", "الله", "الرحمن", "الرحيم"]);
