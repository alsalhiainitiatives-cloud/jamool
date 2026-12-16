"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { WorldControlIcon as Icon } from "@/components/ui/WorldControlIcon";
import { RoundBtn } from "@/components/jamool/Reward";
import { intro, levels, type LevelId } from "@/data/treasure";
import { treasure, useTreasure } from "@/lib/treasure-progress";
import { cn } from "@/lib/cn";
import { ART, Sprite, THALOOB } from "./pieces";

export const MAP_ART = "/assets/thaloob/game/map.webp";

/**
 * The adventure map: the island with its six places joined by one path.
 * Done places carry a golden flag, the next one glows and Thaloob stands
 * there, later ones wait in soft shade. Any open place can be replayed.
 */
export function TreasureMap() {
  const t = useTreasure();
  const current = (levels.find((l) => !t.done[l.id])?.id ?? 6) as LevelId;
  const [pick, setPick] = useState<LevelId>(current);
  const [introOpen, setIntroOpen] = useState(true);
  const chosen = levels.find((l) => l.id === pick)!;
  const open = t.unlocked(pick);
  const showIntro = introOpen && !t.introSeen;

  return (
    <div className="tq-mapstage relative isolate min-h-[calc(100svh-4.5rem)] overflow-hidden bg-[#0F3E55] text-[#FFF3DC]">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(70%_60%_at_50%_45%,#1E7B8C_0%,#13526A_45%,#0C2E45_100%)]" />

      <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-5 sm:px-8 lg:grid-cols-[1fr_minmax(0,34rem)_1fr] lg:gap-10">
        {/* side: story and the chosen place (start side in RTL) */}
        <aside className="order-2 flex flex-col gap-4 lg:order-1">
          <div className="flex items-center gap-3">
            <RoundBtn label="عالم الألعاب" href="/games" tone="dark">
              <Icon name="home" size={28} />
            </RoundBtn>
            <div>
              <p className="font-display text-sm font-bold text-[#7FE7E0]">مغامرة ثعلوب</p>
              <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">سر الكنز المفقود</h1>
            </div>
          </div>
          <div className="flex items-center gap-2" aria-label={`أكملت ${t.count.toLocaleString("ar-EG")} من ٦ أماكن`}>
            {levels.map((l) => (
              <Sprite key={l.id} src={ART.map} className={cn("h-9 w-auto transition-all duration-500", t.done[l.id] ? "" : "opacity-25 grayscale")} />
            ))}
            <span className="ms-1 font-display text-lg font-extrabold tabular-nums">{t.count.toLocaleString("ar-EG")}/٦</span>
          </div>

          <div key={pick} className="tq-place rounded-[1.6rem] bg-[#FFF8EA] p-5 text-[#20264D] shadow-[0_20px_40px_-20px_rgb(0_0_0/0.6)]">
            <p className="font-display text-sm font-bold text-[#C0761F]">
              المكان {pick.toLocaleString("ar-EG")} · {chosen.skill}
            </p>
            <h2 className="font-display text-3xl font-extrabold">{chosen.title}</h2>
            <p className="mt-1 text-lg font-bold text-[#20264D]/75">{chosen.objective}</p>
            <div className="mt-4 flex items-center gap-3">
              {open ? (
                <Link href={`/games/treasure/${pick}`} className="tq-cta">
                  {t.done[pick] ? "العب مرة أخرى" : "ابدأ المغامرة"}
                  <Icon name="play" size={26} />
                </Link>
              ) : (
                <p className="flex items-center gap-2 rounded-full bg-[#20264D]/8 px-4 py-2 text-base font-bold text-[#20264D]/70">
                  <Sprite src={ART.key} className="h-7 w-auto opacity-60" />
                  أكمل «{levels[pick - 2].title}» أولًا
                </p>
              )}
            </div>
          </div>
        </aside>

        {/* the map itself */}
        <div className="tq-map order-1 lg:order-2">
          <Image src={MAP_ART} alt="خريطة جزيرة الكنز" fill priority sizes="(min-width: 1024px) 34rem, 94vw" className="object-cover" />
          <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <polyline points={levels.map((l) => `${l.at[0]},${l.at[1]}`).join(" ")} fill="none" stroke="rgb(255 238 190 / 0.85)" strokeWidth="0.7" strokeDasharray="1.4 1.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="tq-trail" />
          </svg>
          {levels.map((l) => {
            const done = !!t.done[l.id];
            const isOpen = t.unlocked(l.id);
            const here = l.id === current && !t.done[6];
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => setPick(l.id)}
                onDoubleClick={() => isOpen && (window.location.href = `${window.location.pathname.startsWith("/app") ? "/app" : ""}/games/treasure/${l.id}`)}
                aria-pressed={pick === l.id}
                aria-label={`${l.title}${done ? "، أكملته" : isOpen ? "، متاح" : "، مغلق"}`}
                className={cn("tq-node", done && "is-done", isOpen && !done && "is-open", !isOpen && "is-locked", pick === l.id && "is-picked")}
                style={{ left: `${l.at[0]}%`, top: `${l.at[1]}%` } as CSSProperties}
              >
                <span className="tq-node-gem">{done ? <Sprite src={ART.flag} className="h-full w-full" /> : <span className="tq-node-no">{l.id.toLocaleString("ar-EG")}</span>}</span>
                {here ? <Sprite src={THALOOB} alt="" className="tq-node-hero" /> : null}
              </button>
            );
          })}
          <span className={cn("tq-chest", t.done[6] && "is-open")} style={{ left: `${levels[5].at[0] + 14}%`, top: `${levels[5].at[1] + 4}%` }} aria-hidden>
            <Sprite src={t.done[6] ? ART.chestOpen : ART.chest} className="h-full w-full" />
          </span>
        </div>

        <div className="order-3 hidden lg:block" />
      </div>

      {showIntro ? (
        <div className="absolute inset-0 z-40 grid place-items-center bg-[#0C2E45]/70 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-label="بداية المغامرة">
          <div className="tq-sheet flex w-[min(32rem,94vw)] flex-col items-center rounded-[2rem] bg-[#FFF8EA] p-6 text-center text-[#20264D] sm:p-8">
            <div className="relative">
              <Sprite src={ART.map} className="tq-float absolute -right-16 top-2 h-20 w-auto rotate-12" />
              <Image src={THALOOB} alt="" width={681} height={960} sizes="160px" className="h-40 w-auto" />
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold leading-snug">{intro}</p>
            <button type="button" autoFocus onClick={() => { setIntroOpen(false); treasure.seeIntro(); }} className="tq-cta mt-5">
              هيا نساعده!
              <Icon name="play" size={26} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
