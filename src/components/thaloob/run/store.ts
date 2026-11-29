"use client";

/**
 * Saved progress as a tiny external store, shared by the game and the
 * game's card in the Games World. Lives in this browser only.
 */
import { useSyncExternalStore } from "react";
import { emptySave, loadSave, storeSave, type Save } from "@/lib/thaaloob-run/save";

const EMPTY = emptySave();
let cache: Save | null = null;
const listeners = new Set<() => void>();

export function getSave(): Save {
  if (!cache) cache = loadSave();
  return cache;
}

export function setSave(next: Save | ((s: Save) => Save)) {
  cache = typeof next === "function" ? next(getSave()) : next;
  storeSave(cache);
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key && e.key.startsWith("jamool.thaaloob-run")) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
};

export function useRunSave(): Save {
  return useSyncExternalStore(subscribe, getSave, () => EMPTY);
}
