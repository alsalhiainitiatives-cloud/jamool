"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Character } from "@/components/brand/Character";
import { SectionIcon } from "@/components/brand/SectionIcon";
import { badges, type Badge } from "@/data/badges";
import type { CharacterId } from "@/lib/brand-assets";
import { cn } from "@/lib/cn";
import { completeActivity, useProgress } from "@/lib/progress";
import { Icon } from "./icons";

const INK = "#26213f";

/**
 * Saves a finished activity and reports what it earned: stars, points and
 * any badge that was unlocked by it. Each activity is rewarded once.
 */
export function useReward() {
  const p = useProgress();
  return (id: string, stars: number) => {
    const before = new Set(badges.filter((b) => p.countPrefix(b.prefix) >= b.count).map((b) => b.id));
    const first = completeActivity(id, stars);
    const ids = first ? [...p.ids, id] : p.ids;
    const unlocked = badges.filter((b) => !before.has(b.id) && ids.filter((x) => x.startsWith(b.prefix)).length >= b.count);
    return { stars, points: first ? stars * 10 : 0, first, unlocked };
  };
}

export type RewardResult = ReturnType<ReturnType<typeof useReward>>;

const CONFETTI = ["#F5A63A", "#F0563A", "#2F7BEA", "#8D6BE8", "#1E9E96", "#FFC43D", "#5DAA3A"];
const cheers = ["أحسنت!", "رائع!", "بطل!", "ممتاز!"];

/** Counts a number up from zero. */
function useCount(to: number, delay = 900) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!to) return;
    let raf = 0;
    const t0 = performance.now() + delay;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 900));
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, delay]);
  return n;
}

/**
 * The reward card, in the same chunky sticker style as the world's icons:
 * a ribbon that cheers, the hero bouncing in front of turning sun rays,
 * stars that pop in one by one, a coin counter, and any new badge with a
 * shine sweeping across it.
 */
export function Celebration({ hero, result, of = 3, actions }: { hero: CharacterId; result: RewardResult; of?: number; actions: ReactNode }) {
  const [shown, setShown] = useState(0);
  const points = useCount(result.points, 450 * Math.max(1, result.stars) + 300);
  const cheer = cheers[(result.stars + of) % cheers.length];

  useEffect(() => {
    if (shown >= result.stars) return;
    const t = window.setTimeout(() => setShown((s) => s + 1), shown === 0 ? 650 : 420);
    return () => window.clearTimeout(t);
  }, [shown, result.stars]);

  return (
    <div className="relative isolate animate-pop">
      {/* confetti falling over the whole card */}
      <div aria-hidden className="pointer-events-none absolute -inset-x-6 -top-10 bottom-0 z-20 overflow-hidden">
        {Array.from({ length: 34 }, (_, k) => (
          <span
            key={k}
            className={cn("absolute -top-4", k % 3 ? "h-3.5 w-2 rounded-sm" : "size-3 rounded-full")}
            style={{ left: `${(k * 29) % 100}%`, background: CONFETTI[k % CONFETTI.length], animation: `confetti-fall ${2.4 + (k % 5) * 0.4}s linear ${(k % 9) * 0.22}s infinite` }}
          />
        ))}
      </div>

      <div className="relative overflow-hidden rounded-[2.5rem] border-[5px] bg-[linear-gradient(180deg,#FFF3D1_0%,#FFE2A6_100%)] px-5 pb-6 pt-14 text-center shadow-[0_10px_0_#26213f,0_30px_60px_-20px_rgb(0_0_0/0.6)] sm:px-8" style={{ borderColor: INK }}>
        {/* turning sun rays behind the hero */}
        <span aria-hidden className="absolute left-1/2 top-[8.5rem] -z-10 aspect-square w-[42rem] -translate-x-1/2 -translate-y-1/2 animate-[spin_24s_linear_infinite] rounded-full bg-[repeating-conic-gradient(rgb(255_255_255/0.75)_0deg_10deg,transparent_10deg_20deg)] [mask-image:radial-gradient(circle,#000_25%,transparent_62%)]" />

        <div className="relative mx-auto h-[min(13rem,24svh)]">
          <span aria-hidden className="absolute bottom-0 left-1/2 h-5 w-40 -translate-x-1/2 rounded-[50%] bg-black/15 blur-sm" />
          <Character id={hero} decorative sizes="260px" className="relative mx-auto !h-full !w-auto animate-[cheer_1.4s_var(--ease-bounce)_infinite]" />
        </div>

        {/* stars */}
        <div className="mt-3 flex items-end justify-center gap-2 sm:gap-4" aria-label={`${result.stars} من ${of} نجوم`}>
          {Array.from({ length: of }, (_, k) => {
            const on = k < shown;
            return (
              <span key={k} className={cn("relative transition-all duration-500 ease-[var(--ease-bounce)]", k === 1 && of === 3 && "-translate-y-3", on ? "scale-100 opacity-100" : "scale-50 opacity-30 grayscale")}>
                <Icon name="star" size={k === 1 && of === 3 ? 84 : 68} />
                {on ? (
                  <span aria-hidden className="absolute inset-0">
                    {[0, 1, 2, 3, 4, 5].map((r) => (
                      <span key={r} className="absolute left-1/2 top-1/2 h-1.5 w-4 rounded-full bg-[#FFC43D]" style={{ transform: `rotate(${r * 60}deg) translateX(46px)`, animation: "star-burst 0.6s ease-out both" }} />
                    ))}
                  </span>
                ) : null}
              </span>
            );
          })}
        </div>

        {/* points */}
        {result.points ? (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border-[3px] bg-white py-1.5 pe-5 ps-2 shadow-[0_4px_0_#26213f]" style={{ borderColor: INK }}>
            <span className="animate-[spin-y_2.4s_linear_infinite]">
              <Icon name="coin" size={40} />
            </span>
            <span className="text-3xl font-extrabold tabular-nums text-[#2a1d0c]" dir="ltr">
              +{points.toLocaleString("ar-EG")}
            </span>
          </div>
        ) : null}

        {/* new badges */}
        {result.unlocked.length ? (
          <div className="mt-5 flex flex-wrap justify-center gap-4">
            {result.unlocked.map((b: Badge, k) => (
              <div key={b.id} className="flex flex-col items-center" style={{ animation: `pop 0.6s var(--ease-bounce) ${1.6 + k * 0.3}s both` }} data-section={b.section}>
                <span className="relative grid size-24 place-items-center overflow-hidden rounded-full border-[4px] bg-accent-soft shadow-[0_5px_0_#26213f]" style={{ borderColor: INK }}>
                  <span aria-hidden className="absolute inset-1 rounded-full ring-4 ring-[#FFC43D]" />
                  <SectionIcon id={b.section} size={58} />
                  <span aria-hidden className="absolute inset-y-0 -left-10 w-8 rotate-12 bg-white/70 blur-[2px] [animation:shine_2.4s_ease-in-out_2.2s_infinite]" />
                </span>
                <span className="mt-2 rounded-full border-[3px] bg-[#8D6BE8] px-4 py-1 text-base font-extrabold text-white" style={{ borderColor: INK }}>
                  {b.name}
                </span>
              </div>
            ))}
          </div>
        ) : null}

        <div className="mt-6 flex justify-center gap-4">{actions}</div>
      </div>

      {/* the ribbon */}
      <div className="absolute inset-x-0 top-0 z-10 flex -translate-y-1/2 justify-center">
        <svg viewBox="0 0 320 84" className="w-[min(22rem,88%)] overflow-visible drop-shadow-[0_5px_0_#26213f]" aria-hidden>
          <path d="M4 26 h46 v44 H4 l14 -22z" fill="#B8301A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M316 26 h-46 v44 h46 l-14 -22z" fill="#B8301A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M34 8 h252 v58 H34z" fill="#F0563A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M44 16 h232" stroke="#fff" strokeOpacity=".45" strokeWidth="4" strokeLinecap="round" />
        </svg>
        <span className="absolute top-1/2 -translate-y-[60%] text-[clamp(1.8rem,5vw,2.6rem)] font-extrabold text-white [text-shadow:0_3px_0_#26213f]">{cheer}</span>
      </div>
    </div>
  );
}

/** Wraps a celebration in a full-screen veil. */
export function RewardOverlay({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#1d1206]/75 px-4 pb-6 pt-16 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="w-[min(36rem,100%)]">{children}</div>
    </div>
  );
}

/** Round sticker button used across the players: drawn icon, ink rim, chunky shadow. */
export function RoundBtn({ label, onClick, href, children, tone = "light", big }: { label: string; onClick?: () => void; href?: string; children: ReactNode; tone?: "light" | "brand" | "dark"; big?: boolean }) {
  const cls = cn(
    "grid shrink-0 place-items-center rounded-full border-[3px] border-[#26213f] shadow-[0_4px_0_#26213f] transition-all duration-200 ease-[var(--ease-bounce)] hover:-translate-y-0.5 hover:scale-105 active:translate-y-1 active:shadow-[0_0_0_#26213f] disabled:opacity-40",
    big ? "size-[4.25rem] sm:size-20" : "size-14 sm:size-16",
    tone === "brand" ? "bg-[#FFD866]" : tone === "dark" ? "bg-white/90 backdrop-blur" : "bg-white",
  );
  return href ? (
    <Link href={href} aria-label={label} title={label} className={cls}>
      {children}
    </Link>
  ) : (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={cls}>
      {children}
    </button>
  );
}
