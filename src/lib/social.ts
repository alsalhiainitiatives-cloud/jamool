"use client";

/**
 * Likes and sticker comments for Jamool's world. Kept in this browser only
 * (localStorage): nothing is sent anywhere and no child writes free text,
 * so there is nothing to moderate.
 */
import { useSyncExternalStore } from "react";

export type Vote = "up" | "down" | null;
export type StickerComment = { sticker: string; phrase: string; at: number };
type Social = { votes: Record<string, Vote>; comments: Record<string, StickerComment[]> };

const KEY = "jamool.social.v1";
const EMPTY: Social = { votes: {}, comments: {} };
let cache: Social | null = null;
const listeners = new Set<() => void>();

function read(): Social {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Social) : EMPTY;
    cache = { votes: parsed.votes ?? {}, comments: parsed.comments ?? {} };
  } catch {
    cache = EMPTY;
  }
  return cache;
}
function write(next: Social) {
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

export function useSocial(id: string) {
  const s = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    vote: s.votes[id] ?? null,
    comments: s.comments[id] ?? [],
    setVote: (v: Vote) => {
      const cur = read();
      write({ ...cur, votes: { ...cur.votes, [id]: cur.votes[id] === v ? null : v } });
    },
    addComment: (c: Omit<StickerComment, "at">) => {
      const cur = read();
      write({ ...cur, comments: { ...cur.comments, [id]: [{ ...c, at: Date.now() }, ...(cur.comments[id] ?? [])] } });
    },
  };
}

/** A steady sample count per item so the numbers don't jump between visits. */
export function seedCount(id: string, min = 40, span = 400) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return min + (h % span);
}
