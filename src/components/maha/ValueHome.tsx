"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Character } from "@/components/brand/Character";
import { Icon } from "@/components/jamool/icons";
import { KidIcon } from "@/components/jamool/KidIcons";
import { RoundBtn } from "@/components/jamool/Reward";
import { StoryGame } from "@/components/jamool/StoryGame";
import { useArabicVoice } from "@/components/jamool/voice";
import { drawingById } from "@/data/coloring";
import { valueById, type ValueId } from "@/data/maha";
import { cn } from "@/lib/cn";
import { completeActivity, useProgress } from "@/lib/progress";
import { GardenPlant, useGrowth, ValueBadge } from "./Garden";
import { LineArt } from "./LineArt";
import { MahaIcon } from "./MahaIcons";

/**
 * One value's garden bed: the value's badge, its meaning in one line, the
 * plant that grows here, and four big activity cards — read the story,
 * play "what would you do?", colour its picture, and (soon) watch its
 * video — plus a small task to do today at home.
 */
export function ValueHome({ id }: { id: ValueId }) {
  const v = valueById(id)!;
  const growth = useGrowth()(v);
  const p = useProgress();
  const voice = useArabicVoice();
  const [game, setGame] = useState(false);
  const today = new Date().toDateString();
  const dailyId = `daily:${v.id}:${today}`;
  const page = drawingById(v.page)!;

  return (
    <div className="relative min-h-[var(--stage)] overflow-hidden pb-16" style={{ background: `radial-gradient(80% 60% at 50% 20%, ${v.light} 0%, color-mix(in oklab, ${v.color} 55%, ${v.light}) 55%, ${v.color} 100%)` }}>
      <span aria-hidden className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.25)_1.5px,transparent_1.6px)] [background-size:22px_22px]" />
      <div className="relative mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        <div className="flex items-center justify-between">
          <RoundBtn label="حديقة القيم" href="/values">
            <MahaIcon name="garden" size={40} />
          </RoundBtn>
          <RoundBtn label="عالم مها" href="/art">
            <Icon name="home" />
          </RoundBtn>
        </div>

        {/* the value */}
        <div className="mt-2 grid items-center gap-6 md:grid-cols-[auto_1fr_auto]">
          <div className="mx-auto animate-pop">
            <ValueBadge v={v} size="lg" />
          </div>
          <div className="text-center md:text-right">
            <h1 className="text-5xl font-extrabold text-white [text-shadow:0_4px_0_rgb(38_33_63/0.55)] sm:text-6xl">{v.name}</h1>
            <p className="mt-3 inline-block rounded-full border-[3px] border-[#26213f] bg-white px-5 py-2 text-xl font-extrabold text-[#2a1d0c] shadow-[0_4px_0_#26213f] sm:text-2xl">{v.meaning}</p>
          </div>
          <div className="mx-auto flex items-end">
            <Character id={v.hero} decorative priority sizes="220px" className="!h-40 !w-auto animate-[bob_2.4s_ease-in-out_infinite]" />
            <GardenPlant stage={growth.stage} color={v.color} className="-ms-6 h-32 w-32" />
          </div>
        </div>

        {/* activities */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          <Activity href={`/values/${v.id}/story`} done={growth.steps[0]} color={v.color} label="القصة" art={<StoryArt />} />
          <Activity onClick={() => setGame(true)} done={growth.steps[1]} color={v.color} label="ماذا تفعل؟" art={<Big><Icon name="game" size={96} /></Big>} />
          <Activity href={`/values/${v.id}/color`} done={growth.steps[2]} color={v.color} label="لوّن" art={<div className="size-[82%]"><LineArt drawing={page} fills={Object.fromEntries(page.regions.slice(0, 1).map((r) => [r.id, page.sample[r.id]]))} /></div>} />
          <Activity locked color={v.color} label="الفيديو" art={<Big><span className="block size-24"><KidIcon id="video" on /></span></Big>} />
        </div>

        {/* today's task */}
        <div className="mt-8 flex flex-wrap items-center gap-4 rounded-[2rem] border-[4px] border-[#26213f] bg-white p-4 shadow-[0_7px_0_#26213f] sm:p-5">
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-[#FFF3D1]">
            <MahaIcon name="sprout" size={46} />
          </span>
          <p className="min-w-0 flex-1 text-xl font-extrabold text-[#2a1d0c] sm:text-2xl">{v.daily}</p>
          <button
            type="button"
            aria-pressed={p.has(dailyId)}
            aria-label="فعلتها!"
            title="فعلتها!"
            onClick={() => completeActivity(dailyId, 1)}
            className={cn("grid size-16 place-items-center rounded-full border-[4px] border-[#26213f] shadow-[0_5px_0_#26213f] transition-all duration-300 ease-[var(--ease-bounce)] active:translate-y-1 active:shadow-none", p.has(dailyId) ? "scale-110 bg-[#D8F3E6]" : "bg-[#FFD866] hover:-translate-y-1")}
          >
            {p.has(dailyId) ? <Icon name="check" size={40} /> : <Icon name="star" size={40} />}
          </button>
        </div>
      </div>

      {game ? <StoryGame story={v.story} game={v.game} homeHref={`/values/${v.id}`} voice={voice} onClose={() => setGame(false)} /> : null}
    </div>
  );
}

function Big({ children }: { children: ReactNode }) {
  return <span className="grid size-full place-items-center">{children}</span>;
}

function StoryArt() {
  return (
    <Big>
      <Icon name="book" size={104} />
    </Big>
  );
}

function Activity({ href, onClick, done, locked, color, label, art }: { href?: string; onClick?: () => void; done?: boolean; locked?: boolean; color: string; label: string; art: ReactNode }) {
  const inner = (
    <>
      <span className="relative grid aspect-square w-full place-items-center overflow-hidden rounded-[1.4rem]" style={{ background: `radial-gradient(circle at 50% 40%, #fff 0%, color-mix(in oklab, ${color} 22%, #fff) 100%)` }}>
        <span className={cn("grid size-full place-items-center transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:scale-110 group-hover:rotate-[-4deg]", locked && "opacity-40 grayscale")}>{art}</span>
        {locked ? (
          <span className="absolute inset-0 grid place-items-center">
            <MahaIcon name="lock" size={60} />
          </span>
        ) : null}
      </span>
      <span className="mt-3 block text-center text-xl font-extrabold text-[#2a1d0c] sm:text-2xl">{locked ? "قريبًا" : label}</span>
      {done ? (
        <span className="absolute -left-3 -top-3 animate-pop">
          <Icon name="star" size={50} />
        </span>
      ) : null}
    </>
  );
  const cls = cn(
    "group relative block rounded-[2rem] border-[4px] border-[#26213f] bg-white p-3 shadow-[0_8px_0_#26213f] transition-all duration-300 ease-[var(--ease-bounce)]",
    locked ? "cursor-default" : "hover:-translate-y-1.5 active:translate-y-1 active:shadow-[0_2px_0_#26213f]",
  );
  if (href) return <Link href={href} className={cls} aria-label={label}>{inner}</Link>;
  return (
    <button type="button" onClick={onClick} disabled={locked} className={cn(cls, "w-full")} aria-label={locked ? `${label} (قريبًا)` : label}>
      {inner}
    </button>
  );
}
