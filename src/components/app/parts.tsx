"use client";

import { useEffect, useState } from "react";
import { characterImages, type CharacterId } from "@/lib/brand-assets";
import { buddyInfo } from "./state";

/** Bright, friendly sticker colours (fill, shadow) used round-robin. */
export const palette: [string, string][] = [
  ["#FF6F59", "#C9462F"],
  ["#3E8EF7", "#1C5FB0"],
  ["#6FD25A", "#3FA538"],
  ["#8D6BE8", "#5E3FB8"],
  ["#FFB020", "#D98200"],
  ["#1FB5A5", "#0D7D71"],
  ["#FF7BAC", "#CC4B7F"],
];
export const tone = (i: number) => {
  const [c, cd] = palette[i % palette.length];
  return { "--c": c, "--cd": cd } as React.CSSProperties;
};

export const digits = (n: number | string) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);

export function StarIcon({ size = 30, off }: { size?: number; off?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden style={off ? { filter: "grayscale(1)", opacity: 0.4 } : undefined}>
      <path d="M32 7l7.6 15.4 17 2.5-12.3 12 2.9 16.9L32 45.7l-15.2 8.1 2.9-16.9-12.3-12 17-2.5z" fill="#d99a06" transform="translate(0 3)" />
      <path d="M32 5l7.6 15.4 17 2.5-12.3 12 2.9 16.9L32 43.7l-15.2 8.1 2.9-16.9-12.3-12 17-2.5z" fill="#FFC43D" stroke="#26213f" strokeWidth="3.4" strokeLinejoin="round" />
      <path d="M24 20l4-6" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity=".8" />
    </svg>
  );
}

export function Tick({ color = "#3FA538", size = 20 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function PlayTri({ size = 30, color = "#fff" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M7 4.6v14.8a1.6 1.6 0 0 0 2.5 1.3l11-7.4a1.6 1.6 0 0 0 0-2.6l-11-7.4A1.6 1.6 0 0 0 7 4.6z" fill={color} stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function Chevron({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m14.5 5-7 7 7 7" />
    </svg>
  );
}

/** A round head-shot of a character (cropped from the full cut-out). */
export function Avatar({ id, size = 50 }: { id: CharacterId; size?: number }) {
  const b = buddyInfo[id];
  const img = characterImages[id];
  return (
    <span className="k-avatar" style={{ width: size, height: size, ["--av" as string]: b.soft, ["--avd" as string]: b.color }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img.src} alt="" width={img.width} height={img.height} />
    </span>
  );
}

const CONFETTI = ["#FF6F59", "#3E8EF7", "#6FD25A", "#8D6BE8", "#FFC43D", "#1FB5A5"];
/** A short shower of coloured paper when a child finishes something. */
export function Confetti({ run }: { run: number }) {
  const [bits, setBits] = useState<{ id: number; left: number; delay: number; c: string; r: number }[]>([]);
  useEffect(() => {
    if (!run) return;
    setBits(Array.from({ length: 34 }, (_, i) => ({ id: run * 100 + i, left: Math.random() * 100, delay: Math.random() * 0.5, c: CONFETTI[i % CONFETTI.length], r: 240 + Math.random() * 480 })));
    const t = window.setTimeout(() => setBits([]), 2800);
    return () => window.clearTimeout(t);
  }, [run]);
  if (!bits.length) return null;
  return (
    <div className="k-confetti" aria-hidden>
      {bits.map((b) => (
        <i key={b.id} style={{ left: `${b.left}%`, animationDelay: `${b.delay}s`, ["--c" as string]: b.c, ["--r" as string]: `${b.r}deg` }} />
      ))}
    </div>
  );
}

/** Soft rolling hills under a hero. */
export function Hills() {
  return (
    <div className="k-hills" aria-hidden>
      <svg viewBox="0 0 520 128" preserveAspectRatio="none">
        <path d="M0 62C90 22 170 28 250 56s170 20 270-16v88H0z" fill="#8ee06f" />
        <path d="M0 88C80 58 170 66 260 90s170 8 260-22v60H0z" fill="#6fd25a" />
        <path d="M0 112c120-24 250-24 520 0v16H0z" fill="#4fba46" />
      </svg>
    </div>
  );
}
