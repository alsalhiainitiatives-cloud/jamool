"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/jamool/icons";
import { RoundBtn } from "@/components/jamool/Reward";
import { Glyph } from "@/components/ui/Glyph";
import { gameCategories, gameCategoryText, gameHref, games, type GameCategory } from "@/data/games";
import { levels } from "@/data/treasure";
import { useTreasure } from "@/lib/treasure-progress";
import { cn } from "@/lib/cn";
import { GameCategoryIcon } from "./GameCategoryIcon";

const gameFilters = [{ value: "all" as const, label: "جميع الألعاب" }, ...gameCategories];

/**
 * عالم الألعاب: the featured adventure first, then the playable library as
 * game covers, then an honest «قريبًا» shelf. Nothing planned is presented
 * as playable.
 */
export function GamesWorld() {
  const t = useTreasure();
  const [cat, setCat] = useState<GameCategory | "all">("all");
  const featured = games.find((g) => g.featured)!;
  const ready = games.filter((g) => g.status === "ready" && (cat === "all" || g.categories.includes(cat)));
  const soon = games.filter((g) => g.status === "planned" && (cat === "all" || g.categories.includes(cat)));
  const next = levels.find((l) => !t.done[l.id]);

  return (
    <div className="gw-stage relative isolate min-h-[calc(100svh-4.5rem)] overflow-hidden bg-[#0B2A4A] pb-16 text-[#FFF3DC]">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(80%_50%_at_50%_0%,#13607A_0%,#0D3A5E_45%,#0A2140_100%)]" />

      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-8 sm:pt-8">
        <div className="flex items-center gap-3">
          <RoundBtn label="عالم ثعلوب" href="/thaloob" tone="dark">
            <Icon name="home" size={28} />
          </RoundBtn>
          <div>
            <p className="font-display text-sm font-bold text-[#7FE7E0]">عالم ثعلوب</p>
            <h1 className="font-display text-3xl font-extrabold sm:text-5xl">عالم الألعاب</h1>
          </div>
        </div>

        {/* featured adventure */}
        <Link href={gameHref(featured)} className="gw-hero group mt-6 block">
          <span className="absolute inset-0 overflow-hidden rounded-[2rem]">
            <Image src={featured.poster ?? featured.cover!} alt="" fill priority sizes="(min-width: 1024px) 80rem, 100vw" className="gw-hero-art object-cover" />
            <span className="absolute inset-0 bg-[linear-gradient(to_left,rgb(8_30_56/0.95)_0%,rgb(8_30_56/0.75)_38%,transparent_70%)]" />
          </span>
          <span className="relative flex h-full max-w-xl flex-col justify-center gap-3 p-6 sm:p-10">
            <span className="w-fit rounded-full bg-[#F7C84C] px-3 py-1 font-display text-sm font-extrabold text-[#20264D]">مغامرة ثعلوب الكبرى</span>
            <span className="font-display text-3xl font-extrabold leading-tight sm:text-5xl">{featured.title}</span>
            <span className="text-lg font-bold text-[#FFF3DC]/85 sm:text-xl">{featured.blurb}</span>
            <span className="flex items-center gap-2" aria-label={`أكملت ${t.count} من ٦`}>
              {levels.map((l) => (
                <span key={l.id} className={cn("h-2.5 w-8 rounded-full", t.done[l.id] ? "bg-[#F7C84C]" : "bg-white/25")} />
              ))}
            </span>
            <span className="tq-cta mt-2 w-fit">
              {t.count === 0 ? "ابدأ المغامرة" : next ? `تابع: ${next.title}` : "العب من جديد"}
              <Icon name="play" size={26} />
            </span>
          </span>
          <Image src="/assets/characters/thaloob.webp" alt="" width={681} height={960} sizes="220px" className="gw-hero-fox" />
        </Link>

        {/* playable library */}
        <section className="mt-10">
          <div className="gw-filters">
            <h2 id="gw-filter-heading" className="gw-filter-heading">تصفّح حسب النوع</h2>
            <div role="group" aria-labelledby="gw-filter-heading" className="gw-cats">
              {gameFilters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  data-category={filter.value}
                  aria-pressed={cat === filter.value}
                  onClick={() => setCat(filter.value)}
                  className="gw-cat"
                >
                  <span className="gw-cat-icon"><GameCategoryIcon category={filter.value} /></span>
                  <span className="gw-cat-label">{filter.label}</span>
                  {cat === filter.value && <span className="gw-cat-check"><Glyph name="check" size={13} /></span>}
                </button>
              ))}
            </div>
          </div>
          <p role="status" className="sr-only">الألعاب المتاحة للعب {ready.length.toLocaleString("ar-SA")}. قيد الإعداد {soon.length.toLocaleString("ar-SA")}.</p>
          <ul key={cat} className="mt-8 grid gap-5 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3">
            {ready.map((g, i) => (
              <li key={g.slug} className="gw-card-wrap" style={{ animationDelay: `${i * 80}ms` }}>
                <Link href={gameHref(g)} className="gw-card group">
                  <span className="gw-cover">
                    {g.isNew ? <span className="gw-new">جديدة</span> : null}
                    {g.cover ? <Image src={g.cover} alt="" fill sizes="(min-width: 1024px) 26rem, (min-width: 640px) 46vw, 92vw" className="object-cover transition-transform duration-700 group-hover:scale-105" /> : null}
                    <span className="gw-play" aria-hidden>
                      <Icon name="play" size={30} />
                    </span>
                  </span>
                  <span className="mt-3 block font-display text-xl font-extrabold leading-tight">{g.title}</span>
                  <span className="mt-1 block text-sm font-bold text-[#7FE7E0]">
                    {gameCategoryText(g)} · {g.ages}
                  </span>
                </Link>
              </li>
            ))}
            {!ready.length ? <li className="col-span-full rounded-2xl bg-white/5 p-6 text-center text-lg font-bold text-[#FFF3DC]/70">لا توجد لعبة جاهزة من هذا النوع بعد.</li> : null}
          </ul>
        </section>

        {/* honest coming-soon shelf */}
        {soon.length ? (
          <section className="mt-14">
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">قريبًا في عالم الألعاب</h2>
            <p className="mt-1 font-bold text-[#FFF3DC]/65">ألعاب يجهّزها ثعلوب الآن، وليست متاحة للعب بعد.</p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {soon.map((g) => (
                <li key={g.slug} className="rounded-[1.4rem] border-2 border-dashed border-white/15 bg-white/[0.04] p-5">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold text-[#FFF3DC]/75">قيد الإعداد</span>
                  <p className="mt-3 font-display text-xl font-extrabold">{g.title}</p>
                  <p className="mt-1 text-sm font-bold text-[#FFF3DC]/60">{g.blurb}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
