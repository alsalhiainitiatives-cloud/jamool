/* eslint-disable @next/next/no-img-element -- small game sprites at fixed sizes */
import type { CSSProperties } from "react";
import { gemArt, gemName, type Gem } from "@/data/treasure";
import { cn } from "@/lib/cn";

export const THALOOB = "/assets/characters/thaloob.webp";
export const ART = {
  map: "/assets/thaloob/game/map-piece.webp",
  chest: "/assets/thaloob/game/chest.webp",
  chestOpen: "/assets/thaloob/game/chest-open.webp",
  hedge: "/assets/thaloob/game/hedge.webp",
  path: "/assets/thaloob/game/path.webp",
  rock: "/assets/thaloob/game/rock.webp",
  stone: "/assets/thaloob/game/stone.webp",
  stoneLit: "/assets/thaloob/game/stone-lit.webp",
  key: "/assets/thaloob/game/key.webp",
  gear: "/assets/thaloob/game/gear.webp",
  flag: "/assets/thaloob/game/flag.webp",
  sparkle: "/assets/maha3d/fx/sparkle.webp",
};

export function GemImg({ g, className, style }: { g: Gem; className?: string; style?: CSSProperties }) {
  return <img src={gemArt[g]} alt={gemName[g]} draggable={false} className={cn("pointer-events-none block h-full w-full select-none object-contain", className)} style={style} />;
}

export function Sprite({ src, alt = "", className, style }: { src: string; alt?: string; className?: string; style?: CSSProperties }) {
  return <img src={src} alt={alt} draggable={false} className={cn("pointer-events-none block select-none object-contain", className)} style={style} />;
}

/** A small burst of golden sparkles, used when something clicks into place. */
export function Twinkle({ n = 8 }: { n?: number }) {
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden>
      {Array.from({ length: n }, (_, k) => {
        const a = (k / n) * Math.PI * 2;
        return <img key={k} src={ART.sparkle} alt="" className="tq-twinkle" style={{ ["--dx" as string]: `${Math.cos(a) * 120}%`, ["--dy" as string]: `${Math.sin(a) * 120}%`, ["--d" as string]: `${(k % 3) * 0.05}s` } as CSSProperties} />;
      })}
    </span>
  );
}

/** Deterministic shuffle so a round's order is stable while it is played. */
export function shuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  let s = seed * 9301 + 49297;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
