"use client";

/**
 * Where each story was left: the page the child stopped on, so the book
 * can open right there with a bookmark, and the cards can show an
 * unfinished story. Kept in this browser only.
 */
import { useSyncExternalStore } from "react";

export type Mark = { page: number; total: number; done: boolean; at: number };
type Reading = Record<string, Mark>;

const KEY = "jamool.reading.v1";
let cache: Reading | null = null;
const listeners = new Set<() => void>();
const EMPTY: Reading = {};

function read(): Reading {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Reading;
  } catch {
    cache = {};
  }
  return cache!;
}
function write(next: Reading) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* memory only */
  }
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Saves the page reached; `done` once the last page has been seen. */
export function saveMark(slug: string, page: number, total: number, done = false) {
  const cur = read()[slug];
  if (cur && cur.page === page && cur.done === done) return;
  write({ ...read(), [slug]: { page, total, done, at: Date.now() } });
}

export function useReading() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** A story is "in progress" when it was opened past the first page and not finished since. */
export const inProgress = (m?: Mark) => Boolean(m && !m.done && m.page > 0);
