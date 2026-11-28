"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { BadgeMedal } from "@/components/features/BadgeMedal";
import { Character } from "@/components/brand/Character";
import { badges, type Badge } from "@/data/badges";
import type { CharacterId } from "@/lib/brand-assets";
import { cn } from "@/lib/cn";
import { completeActivity, useProgress } from "@/lib/progress";
import { Icon } from "./icons";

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

const CONFETTI = ["#F5A63A", "#F0563A", "#2F7BEA", "#8D6BE8", "#1E9E96", "#FFC43D"];

/** A celebration card: the hero cheers, stars fill one by one, points count up, new badges appear. */
export function Celebration({ hero, result, of = 3, actions }: { hero: CharacterId; result: RewardResult; of?: number; actions: ReactNode }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (shown >= result.stars) return;
    const t = window.setTimeout(() => setShown((s) => s + 1), 450);
    return () => window.clearTimeout(t);
  }, [shown, result.stars]);

  return (
    <div className="relative isolate flex flex-col items-center overflow-hidden px-6 py-8 text-center">
      {/* confetti */}
      {Array.from({ length: 28 }, (_, k) => (
        <span
          key={k}
          aria-hidden
          className="absolute -top-4 -z-10 h-3 w-2 rounded-sm"
          style={{ left: `${(k * 37) % 100}%`, background: CONFETTI[k % CONFETTI.length], animation: `confetti-fall ${2.2 + (k % 5) * 0.35}s linear ${(k % 7) * 0.25}s infinite` }}
        />
      ))}
      <Character id={hero} decorative sizes="240px" className="!h-44 !w-auto animate-[bob_1.2s_ease-in-out_infinite] sm:!h-56" />
      <div className="mt-4 flex gap-3" aria-label={`${result.stars} من ${of} نجوم`}>
        {Array.from({ length: of }, (_, k) => (
          <span key={k} className={cn("transition-all duration-500 ease-[var(--ease-bounce)]", k < shown ? "scale-100 text-[#FFC43D] drop-shadow-[0_4px_0_#C98A12]" : "scale-75 text-black/10")}>
            <Icon name="star" size={64} />
          </span>
        ))}
      </div>
      {result.points ? (
        <p className="mt-3 animate-pop text-4xl font-extrabold text-[#E0562A]" dir="ltr">+{result.points.toLocaleString("ar-EG")}</p>
      ) : null}
      {result.unlocked.length ? (
        <div className="mt-5 flex flex-wrap justify-center gap-6">
          {result.unlocked.map((b: Badge) => (
            <div key={b.id} className="animate-pop">
              <BadgeMedal badge={b} earned />
            </div>
          ))}
        </div>
      ) : null}
      <div className="mt-6 flex gap-4">{actions}</div>
    </div>
  );
}

/** Round icon button used across the players. */
export function RoundBtn({ label, onClick, href, children, tone = "light", big }: { label: string; onClick?: () => void; href?: string; children: ReactNode; tone?: "light" | "brand" | "dark"; big?: boolean }) {
  const cls = cn(
    "grid shrink-0 place-items-center rounded-full transition-transform duration-200 ease-[var(--ease-bounce)] hover:scale-110 active:scale-95 disabled:opacity-40",
    big ? "size-16 sm:size-[4.5rem]" : "size-12 sm:size-14",
    tone === "brand" && "bg-[#F5A63A] text-white shadow-[0_5px_0_#B8650E]",
    tone === "light" && "bg-white text-[#3a2a12] shadow-[0_4px_14px_-4px_rgb(0_0_0/0.25)]",
    tone === "dark" && "bg-black/35 text-white backdrop-blur-md",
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
