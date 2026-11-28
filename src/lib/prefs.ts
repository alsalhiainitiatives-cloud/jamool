"use client";

/**
 * Platform-wide display preferences, kept in this browser: the language of
 * interfaces that support it (games first) and therefore the digits they
 * show — Arabic with ١٢٣, English with 123. Changed from the header toggle.
 */
import { useSyncExternalStore } from "react";

export type Lang = "ar" | "en";
const KEY = "jamool.prefs.v1";
type Prefs = { lang: Lang };
const DEFAULT: Prefs = { lang: "ar" };
let cache: Prefs | null = null;
const listeners = new Set<() => void>();

function read(): Prefs {
  if (cache) return cache;
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? "null");
    cache = p?.lang === "en" ? { lang: "en" } : DEFAULT;
  } catch {
    cache = DEFAULT;
  }
  return cache;
}

export function setLang(lang: Lang) {
  cache = { lang };
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* keep it for this visit */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, () => read().lang, () => "ar");
}
