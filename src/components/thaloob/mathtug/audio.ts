"use client";

/**
 * «شدّ الحبل» audio: real sound effects, an oasis ambience and a music loop.
 * Files load only after the first tap (browsers block sound before that) and
 * only for this game. Effects and music have separate switches; sound is
 * never needed to understand the game.
 */
const BASE = "/assets/thaloob/mathtug/audio/";
export type Fx = "good" | "oops" | "rope" | "beep" | "go" | "win" | "combo" | "tap";
const FILES: Fx[] = ["good", "oops", "rope", "beep", "go", "win", "combo", "tap"];
const VOL: Record<Fx, number> = { good: 0.55, oops: 0.45, rope: 0.5, beep: 0.5, go: 0.6, win: 0.7, combo: 0.5, tap: 0.35 };

let ctx: AudioContext | null = null;
const buffers = new Map<string, AudioBuffer>();
let loading: Promise<void> | null = null;
let loops: { music?: AudioBufferSourceNode; amb?: AudioBufferSourceNode; gain?: GainNode } = {};

function ensure() {
  if (typeof window === "undefined") return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    return null;
  }
  if (!loading) {
    const c = ctx;
    loading = Promise.all(
      [...FILES, "music", "ambience"].map(async (n) => {
        try {
          const r = await fetch(`${BASE}${n}.mp3`);
          buffers.set(n, await c.decodeAudioData(await r.arrayBuffer()));
        } catch {
          /* a missing file just stays silent */
        }
      }),
    ).then(() => undefined);
  }
  return ctx;
}

export function sfx(name: Fx, on: boolean) {
  if (!on) return;
  const c = ensure();
  const b = buffers.get(name);
  if (!c || !b) return;
  const src = c.createBufferSource();
  const g = c.createGain();
  g.gain.value = VOL[name];
  src.buffer = b;
  src.connect(g).connect(c.destination);
  src.start();
}

/** Starts (or stops) the music and ambience loops. */
export async function setLoops(on: boolean) {
  const c = ensure();
  if (!c) return;
  if (!on) {
    loops.music?.stop();
    loops.amb?.stop();
    loops = {};
    return;
  }
  if (loops.music) return;
  await loading;
  if (loops.music) return;
  const gain = c.createGain();
  gain.gain.value = 0;
  gain.gain.linearRampToValueAtTime(1, c.currentTime + 1.5);
  gain.connect(c.destination);
  const start = (name: string, vol: number) => {
    const b = buffers.get(name);
    if (!b) return undefined;
    const s = c.createBufferSource();
    const g = c.createGain();
    g.gain.value = vol;
    s.buffer = b;
    s.loop = true;
    s.connect(g).connect(gain);
    s.start();
    return s;
  };
  loops = { music: start("music", 0.22), amb: start("ambience", 0.35), gain };
}

/** Preload after the first user gesture. */
export const warmUp = () => void ensure();
