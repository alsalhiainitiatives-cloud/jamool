"use client";

/**
 * Adventure progress for «سر الكنز المفقود», kept in this browser only.
 * `done` marks finished levels (a level unlocks when the previous one is
 * done); `round` remembers where a child left a level so it resumes there.
 * Rewards go through the shared progress store, which counts each once.
 */
import { useSyncExternalStore } from "react";
import type { LevelId } from "@/data/treasure";

type State = { done: Partial<Record<LevelId, true>>; round: Partial<Record<LevelId, number>>; introSeen?: boolean; sound?: boolean };
const KEY = "jamool.treasure.v1";
const EMPTY: State = { done: {}, round: {}, sound: true };
let cache: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    const p = raw ? (JSON.parse(raw) as State) : EMPTY;
    cache = { ...EMPTY, ...p, done: { ...p.done }, round: { ...p.round } };
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: State) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: keep it for this visit */
  }
  listeners.forEach((l) => l());
}

export const treasure = {
  finish(id: LevelId) {
    const s = read();
    write({ ...s, done: { ...s.done, [id]: true }, round: { ...s.round, [id]: 0 } });
  },
  saveRound(id: LevelId, round: number) {
    const s = read();
    if (s.round[id] !== round) write({ ...s, round: { ...s.round, [id]: round } });
  },
  seeIntro() {
    write({ ...read(), introSeen: true });
  },
  setSound(on: boolean) {
    write({ ...read(), sound: on });
  },
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useTreasure() {
  const s = useSyncExternalStore(subscribe, read, () => EMPTY);
  const unlocked = (id: LevelId) => id === 1 || !!s.done[(id - 1) as LevelId];
  const count = Object.keys(s.done).length;
  return { ...s, unlocked, count, sound: s.sound !== false };
}
