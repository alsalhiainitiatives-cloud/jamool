"use client";

/**
 * The child's own gallery: coloured pages and free drawings, saved in this
 * browser only (localStorage). Nothing is uploaded.
 */
import { useSyncExternalStore } from "react";

export type Artwork =
  | { kind: "color"; key: string; page: string; fills: Record<string, string>; at: number }
  | { kind: "draw"; key: string; png: string; at: number };

const KEY = "jamool.gallery.v1";
const EMPTY: Artwork[] = [];
let cache: Artwork[] | null = null;
const listeners = new Set<() => void>();

function read(): Artwork[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]") as Artwork[];
  } catch {
    cache = [];
  }
  return cache!;
}
function write(next: Artwork[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: keep it for this visit */
  }
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function saveArtwork(a: Artwork) {
  // one saved copy per colouring page; drawings keep the latest 12
  const rest = read().filter((x) => x.key !== a.key);
  const drawings = rest.filter((x) => x.kind === "draw");
  const trimmed = a.kind === "draw" && drawings.length >= 12 ? rest.filter((x) => x !== drawings[drawings.length - 1]) : rest;
  write([a, ...trimmed]);
}

export function useGallery() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
