"use client";

/**
 * Which gardening moments the child has already played (dig, water, weed,
 * harvest), so a scene isn't repeated on every visit. Learning progress
 * itself lives in the main progress store; this is only about animations.
 */
import { useSyncExternalStore } from "react";

const KEY = "jamool.garden-tended.v1";
let cache: Record<string, true> | null = null;
const listeners = new Set<() => void>();
const EMPTY: Record<string, true> = {};

function read() {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    cache = {};
  }
  return cache!;
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function markTended(id: string) {
  const cur = read();
  if (cur[id]) return;
  cache = { ...cur, [id]: true };
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* memory only */
  }
  listeners.forEach((l) => l());
}

export function useTended() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
