"use client";

/**
 * The app's local settings: the favourite friend (buddy). No name or age is asked; guests simply enter. It lives
 * only in this browser (localStorage); nothing is sent anywhere.
 */
import { useSyncExternalStore } from "react";
import type { CharacterId } from "@/lib/brand-assets";

export type AgeChoice = "3-5" | "6-8" | "9-12";
export type Profile = { name: string; age: AgeChoice; buddy: CharacterId };

const KEY = "jamool.app.profile.v1";
const SERVER = "__server__";
let raw: string | null | undefined;
const listeners = new Set<() => void>();

function readRaw(): string | null {
  if (raw !== undefined) return raw;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    raw = null;
  }
  return raw;
}

function parse(value: string | null): Profile | null {
  if (!value) return null;
  try {
    const p = JSON.parse(value) as Profile;
    return p && p.buddy && p.age ? p : null;
  } catch {
    return null;
  }
}

export function saveProfile(next: Profile) {
  raw = JSON.stringify(next);
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    /* kept in memory for this visit */
  }
  listeners.forEach((l) => l());
}

export function clearProfile() {
  raw = null;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Entering as a guest needs no name and no age: the favourite friend is the only (optional) choice. */
export const GUEST: Profile = { name: "", age: "6-8", buddy: "jamool" };

/** `ready` is false on the server and during hydration, so nothing flashes. `profile` is always set (guest by default). */
export function useProfile(): { ready: boolean; profile: Profile; stored: boolean } {
  const snap = useSyncExternalStore(subscribe, readRaw, () => SERVER as string | null);
  if (snap === SERVER) return { ready: false, profile: GUEST, stored: false };
  const p = parse(snap);
  return { ready: true, profile: p ?? GUEST, stored: !!p };
}

/* Last thing the child opened, so Home can say "pick up where you left off". */
const RECENT = "jamool.app.recent.v1";
export type Recent = { title: string; href: string; kind: "story" | "letter" | "game" };
export function rememberRecent(r: Recent) {
  try {
    window.localStorage.setItem(RECENT, JSON.stringify(r));
  } catch {
    /* ignore */
  }
}
export function readRecent(): Recent | null {
  try {
    const v = window.localStorage.getItem(RECENT);
    return v ? (JSON.parse(v) as Recent) : null;
  } catch {
    return null;
  }
}

export const ageChoices: { value: AgeChoice; label: string; hint: string }[] = [
  { value: "3-5", label: "٣ – ٥", hint: "صغير" },
  { value: "6-8", label: "٦ – ٨", hint: "متوسط" },
  { value: "9-12", label: "٩ – ١٢", hint: "كبير" },
];

export const buddyInfo: Record<CharacterId, { name: string; color: string; deep: string; soft: string; line: string }> = {
  jamool: { name: "جمّول", color: "#F5A63A", deep: "#C9780E", soft: "#FFE7BD", line: "أنا جمّول! هيا نقرأ حكاية جميلة." },
  thaloob: { name: "ثعلوب", color: "#F0563A", deep: "#B8381F", soft: "#FFD9CE", line: "أنا ثعلوب! جاهز لأي تحدّي؟" },
  zizou: { name: "زيزو", color: "#2F8BEA", deep: "#1C5FB0", soft: "#D3E8FF", line: "أنا زيزو! عندي ألف سؤال، وأنت؟" },
  noor: { name: "نور", color: "#8D6BE8", deep: "#5E3FB8", soft: "#E6DDFF", line: "أنا نور! نتعلّم ونحفظ معًا." },
  maha: { name: "مها", color: "#1FB5A5", deep: "#0D7D71", soft: "#CBF3EC", line: "أنا مها! ألوّن وأرسم كل شيء." },
};
