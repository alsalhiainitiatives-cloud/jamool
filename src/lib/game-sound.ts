"use client";

import { interfaceSoundEnabled } from "./interface-sound";

/**
 * Gentle game sounds made in the browser (no audio files, nothing to load):
 * soft chimes for taps, a rising arpeggio for success and a low "hmm" for a
 * try-again. Only ever played after a child's own tap, never on page load.
 */
let ctx: AudioContext | null = null;

function tone(freq: number, at: number, dur: number, type: OscillatorType = "sine", vol = 0.12) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime + at);
  g.gain.linearRampToValueAtTime(vol, ctx.currentTime + at + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + at);
  o.stop(ctx.currentTime + at + dur + 0.05);
}

export type Sfx = "tap" | "good" | "oops" | "win" | "step" | "open";

export function play(sfx: Sfx, on = true, pitch = 0) {
  if (!on || !interfaceSoundEnabled() || typeof window === "undefined") return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    return;
  }
  const base = 523.25 * Math.pow(2, pitch / 12);
  if (sfx === "tap") tone(base * 1.5, 0, 0.18, "triangle", 0.08);
  if (sfx === "step") tone(base, 0, 0.22, "sine", 0.1);
  if (sfx === "good") [0, 4, 7].forEach((n, i) => tone(base * Math.pow(2, n / 12), i * 0.07, 0.35, "triangle", 0.09));
  if (sfx === "oops") tone(220, 0, 0.3, "sine", 0.07);
  if (sfx === "open") [0, 7, 12].forEach((n, i) => tone(base * 0.5 * Math.pow(2, n / 12), i * 0.12, 0.6, "sine", 0.1));
  if (sfx === "win") [0, 4, 7, 12, 16].forEach((n, i) => tone(base * Math.pow(2, n / 12), i * 0.11, 0.55, "triangle", 0.1));
}
