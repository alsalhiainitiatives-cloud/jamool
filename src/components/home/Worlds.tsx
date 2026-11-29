"use client";

import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Character } from "@/components/brand/Character";
import { Sparkle } from "@/components/brand/Decor";
import { Planet } from "@/components/surahs/Planet";
import { Glyph } from "@/components/ui/Glyph";
import { games } from "@/data/games";
import { noorGalaxyById } from "@/data/noor";
import { pictureStories } from "@/data/stories";
import { worldByHero, type World, type WorldItem } from "@/data/worlds";
import { sectionIcons } from "@/lib/brand-assets";
import { cn } from "@/lib/cn";
import { Burst, enter, useInView } from "./fx";
import { SceneTile } from "./SceneTile";
import "./Worlds.css";
import "./ThaloobStage.css";
import { Icon } from "@/components/jamool/icons";

/* ================================================================== */
/* Shared bits                                                         */
/* ================================================================== */

function Art({ art, className }: { art: WorldItem["art"]; className?: string }) {
  if (art.kind === "scene") return <SceneTile {...art} className={className} />;
  const g = noorGalaxyById[art.galaxy];
  return <Planet look={g.look} glow className={className} />;
}

/** A short title: the hero's face in a coin, and a few words. */
function Title({ world, seen, align = "center" }: { world: World; seen: boolean; align?: "center" | "start" }) {
  return (
    <div className={cn("relative z-10 flex items-center gap-3", align === "center" ? "justify-center" : "justify-start")}>
      <span
        className={cn("grid size-14 shrink-0 place-items-center overflow-hidden rounded-full ring-4 ring-white/80 transition-all duration-700 ease-[var(--ease-bounce)] sm:size-16", seen ? "scale-100 rotate-0" : "scale-0 -rotate-90")}
        style={{ background: world.color }}
      >
        <Character id={world.hero} decorative sizes="64px" className="!h-[135%] !w-auto translate-y-[20%]" />
      </span>
      <h2
        className={cn("text-[clamp(2rem,4.6vw,3.6rem)] font-bold leading-tight text-navy-deep transition-all delay-150 duration-700", seen ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0")}
      >
        {world.title}
      </h2>
    </div>
  );
}

function Shell({ world, children, className }: { world: World; children: ReactNode; className?: string }) {
  return (
    <section aria-label={`عالم ${world.name}`} className={cn("relative overflow-hidden py-16 sm:py-24", className)}>
      {children}
    </section>
  );
}

type ShelfEntry = {
  title: string;
  href: string;
  excerpt: string;
  color: string;
  photo?: string;
};

const shelf: ShelfEntry[] = [
  ...pictureStories.map((story) => ({
    title: story.title,
    href: `/stories/${story.slug}`,
    excerpt: story.summary,
    color: story.cover.sky,
    photo: story.cover.image.src,
  })),
  {
    title: "عالم جمّول",
    href: worldByHero.jamool.href,
    excerpt: "تصفّح مكتبة القصص، والحكايات المسموعة، والفيديو والصور.",
    color: "#263661",
  },
];

export function JamoolShelf() {
  const world = worldByHero.jamool;
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <Shell world={world}>
      <div ref={ref} className="container-page relative">
        <Title world={world} seen={seen} />
        <div className="jamool-books-layout">
          <ul className="jamool-books" aria-label="كتب مختارة من عالم جمّول">
            {shelf.map((entry) => (
              <li key={entry.href}>
                <Link href={entry.href} aria-label={entry.title} className={cn("jamool-shelf-book", !entry.photo && "jamool-shelf-library")} style={{ "--book-color": entry.color } as CSSProperties}>
                  <span className="jamool-shelf-preview" aria-hidden="true">
                    <span className="jamool-shelf-preview-caption">{entry.photo ? "عن الحكاية" : "مكتبة جمّول"}</span>
                    <strong>{entry.title}</strong>
                    <span className="jamool-shelf-excerpt">{entry.excerpt}</span>
                    <span className="jamool-shelf-cta">{entry.photo ? "اقرأ القصة" : "ادخل العالم"} <Glyph name="forward" size={15} /></span>
                  </span>
                  <span className="jamool-shelf-hinge" aria-hidden="true">
                    <span className="jamool-shelf-front">
                      {entry.photo ? (
                        <Image src={entry.photo} fill alt="" sizes="(max-width: 500px) 45vw, (max-width: 820px) 30vw, 190px" />
                      ) : (
                        <span className="jamool-library-art">
                          {pictureStories.slice(0, 3).map((story) => (
                            <span key={story.slug}>
                              <Image src={story.cover.image.src} alt="" fill sizes="75px" />
                            </span>
                          ))}
                        </span>
                      )}
                      <span className="jamool-shelf-cover-title">
                        <strong>{entry.title}</strong>
                        {!entry.photo && <small>تصفّح المكتبة <Glyph name="forward" size={13} /></small>}
                      </span>
                    </span>
                    <span className="jamool-shelf-endpaper"><Glyph name="sparkle" size={20} /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Character id="jamool" decorative sizes="220px" className="jamool-books-guide" />
        </div>
      </div>
    </Shell>
  );
}

const thaloobCars = [
  { title: "عالم الألعاب", href: "/games", img: "/assets/thaloob/train/car-games.webp", w: 756, h: 492 },
  { title: "المسابقات الإبداعية", href: "/competitions#creative", img: "/assets/thaloob/train/car-creative.webp", w: 738, h: 516 },
  { title: "المسابقات الثقافية والوطنية", href: "/competitions#culture", img: "/assets/thaloob/train/car-culture.webp", w: 736, h: 525 },
];

const thaloobPicks = [
  { title: "سر الكنز المفقود", tag: "مغامرة وألغاز", href: "/games/treasure", image: "/assets/thaloob/game/bg-gate.webp", hover: null, tone: "#F0563A", fit: "cover" },
  { title: "شدّ الحبل", tag: "تحدي الحساب", href: "/games/math-tug", image: "/assets/thaloob/mathtug/ready.webp", hover: "/assets/thaloob/mathtug/personss.gif", tone: "#2F7BEA", fit: "contain" },
  { title: "مكتبة الألعاب", tag: "كل الألعاب", href: "/games", image: "/assets/thaloob/icons/all.webp", hover: null, tone: "#8D6BE8", fit: "icon" },
];

/**
 * Thaloob's corner of the home page: a small window onto his world (the
 * toy train rolling past the station sign, Thaloob waving) that leads into
 * /thaloob, with his favourite games as chunky toy cards below it.
 */
export function ThaloobCards() {
  const world = worldByHero.thaloob;
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <Shell world={world}>
      <div ref={ref} className={cn("container-page relative", seen && "th-seen")}>
        <Title world={world} seen={seen} />

        <div className="th-stage">
          {/* eslint-disable-next-line @next/next/no-img-element -- layered scene art */}
          <img src="/assets/thaloob/train/bg.webp" alt="" className="th-bg" loading="lazy" />
          <Link href={world.href} className="th-sign" aria-label="ادخل عالم ثعلوب">
            {/* eslint-disable-next-line @next/next/no-img-element -- layered scene art */}
            <img src="/assets/thaloob/train/sign.webp" alt="" loading="lazy" />
            <svg viewBox="0 0 830 205" aria-hidden className="th-sign-text">
              <defs>
                <linearGradient id="th-ink-o" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#FFB347" />
                  <stop offset="0.55" stopColor="#F2711C" />
                  <stop offset="1" stopColor="#D4500F" />
                </linearGradient>
                <linearGradient id="th-ink-b" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#4FA3F7" />
                  <stop offset="1" stopColor="#1D5FC4" />
                </linearGradient>
              </defs>
              <text x="415" y="112" textAnchor="middle" dominantBaseline="middle" direction="rtl" textLength="720" lengthAdjust="spacingAndGlyphs" className="th-ink">
                <tspan fill="url(#th-ink-b)">عالم </tspan>
                <tspan fill="url(#th-ink-o)">ثعلوب</tspan>
              </text>
            </svg>
          </Link>
          {/* eslint-disable-next-line @next/next/no-img-element -- the approved character art */}
          <img src="/assets/characters/thaloob.webp" alt="" className="th-guide" loading="lazy" />

          <div className="th-track" aria-label="قطار ثعلوب">
            <div className="th-train">
              <span className="th-engine" aria-hidden>
                <span className="th-cab">
                  {/* eslint-disable-next-line @next/next/no-img-element -- the approved character art */}
                  <img src="/assets/characters/thaloob.webp" alt="" className="th-driver" loading="lazy" />
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element -- layered scene art */}
                <img src="/assets/thaloob/train/engine-open.webp" alt="" className="th-unit-img" loading="lazy" />
              </span>
              {thaloobCars.map((c) => (
                <Link key={c.href} href={c.href} className="th-car" style={{ aspectRatio: `${c.w} / ${c.h}` }} aria-label={c.title}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- layered scene art */}
                  <img src={c.img} alt="" className="th-unit-img" loading="lazy" />
                  <span className="th-car-tip">{c.title}</span>
                </Link>
              ))}
            </div>
          </div>

          <Link href={world.href} className="th-enter">
            <Icon name="play" size={30} />
            ادخل عالم ثعلوب
          </Link>
        </div>

        <ul className="th-picks" aria-label="ألعاب ثعلوب">
          {thaloobPicks.map((g, k) => (
            <li key={g.href} style={{ "--tone": g.tone, "--k": k } as CSSProperties}>
              <Link href={g.href} className="th-pick">
                <span className={cn("th-pick-art", `is-${g.fit}`)}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- game covers and the animated scene */}
                  <img src={g.image} alt="" loading="lazy" />
                  {g.hover ? (
                    // eslint-disable-next-line @next/next/no-img-element -- plays on hover
                    <img src={g.hover} alt="" loading="lazy" className="th-pick-hover" />
                  ) : null}
                  <span className="th-pick-tag">{g.tag}</span>
                </span>
                <span className="th-pick-copy">
                  <strong>{g.title}</strong>
                  <span className="th-pick-play">
                    <Icon name="play" size={26} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}

/* ================================================================== */
/* 4. Noor: her galaxies orbit around her. Pointing at the system slows */
/*    it; pointing at a planet makes it glow and shows its name.        */
/* ================================================================== */

export function NoorOrbit() {
  const w = worldByHero.noor;
  const [ref, seen] = useInView<HTMLDivElement>();
  const n = w.items.length;
  return (
    <Shell world={w}>
      {Array.from({ length: 22 }, (_, i) => (
        <span key={i} aria-hidden className="absolute text-[#6141ad]/35 animate-twinkle" style={{ left: `${(i * 41) % 100}%`, top: `${(i * 29) % 100}%`, animationDelay: `${(i % 7) * 0.5}s` }}>
          <Sparkle size={6 + (i % 4) * 3} />
        </span>
      ))}
      <div ref={ref} className="container-page relative">
        <Title world={w} seen={seen} />

        <div className={cn("group/orbit relative mx-auto mb-8 mt-10 aspect-square w-[min(92vw,38rem,calc(var(--stage)-11rem))] transition-all duration-[1200ms] ease-[var(--ease-soft)]", seen ? "scale-100 opacity-100" : "scale-75 opacity-0")}>
          {/* rings */}
          <span aria-hidden className="absolute inset-[6%] rounded-full border-2 border-dashed border-[#6141ad]/30" />
          <span aria-hidden className="absolute inset-[22%] rounded-full border border-[#6141ad]/20" />
          {/* Noor */}
          <div className="absolute inset-[17%] flex items-end justify-center">
            <span aria-hidden className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgb(255_231_163/0.45),transparent_65%)] animate-sun" />
            <Character id="noor" decorative sizes="300px" className="relative !h-full !w-auto animate-float" />
          </div>
          {/* the orbiting galaxies */}
          <div className="absolute inset-0 animate-[orbit_48s_linear_infinite] group-hover/orbit:[animation-play-state:paused] motion-reduce:animate-none">
            {w.items.map((item, i) => {
              const a = (i / n) * Math.PI * 2 - Math.PI / 2;
              return (
                <div key={item.title} className="absolute w-[24%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${50 + 44 * Math.cos(a)}%`, top: `${50 + 44 * Math.sin(a)}%` }}>
                  <div className="animate-[counter-orbit_48s_linear_infinite] group-hover/orbit:[animation-play-state:paused] motion-reduce:animate-none">
                    <Link href={item.href} aria-label={item.title} className="group relative block">
                      <Burst />
                      <span className="block transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:scale-125 group-hover:rotate-12">
                        <Art art={item.art} className="w-full" />
                      </span>
                      <span className="absolute left-1/2 top-[92%] w-max -translate-x-1/2 rounded-full bg-white px-3 py-1 font-display text-sm font-bold text-navy shadow-soft transition-transform duration-300 group-hover:scale-110 sm:text-base">
                        {item.title}
                      </span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ================================================================== */
/* 5. Maha: a gallery line. Paintings hang from a string with pegs and  */
/*    sway in the breeze; pointing at one sets it swinging.             */
/* ================================================================== */

const frames = ["#FFC43D", "#F0563A", "#8D6BE8", "#2F7BEA"];

export function MahaGallery() {
  const w = worldByHero.maha;
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <Shell world={w}>
      {/* paint splashes */}
      {[["#FFC43D", 8, 20, 90], ["#F0563A", 88, 14, 70], ["#8D6BE8", 80, 78, 110], ["#2F7BEA", 12, 82, 80]].map(([c, x, y, s], i) => (
        <span key={i} aria-hidden className="absolute rounded-full opacity-25 blur-2xl" style={{ background: c as string, left: `${x}%`, top: `${y}%`, width: s as number, height: s as number }} />
      ))}
      <div ref={ref} className="container-page relative">
        <Title world={w} seen={seen} />

        <div className="relative mx-auto mt-10 max-w-6xl">
          {/* the string */}
          <svg aria-hidden viewBox="0 0 1000 80" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-16 w-full">
            <path d="M0 10 Q 500 90 1000 10" fill="none" stroke="#FFF4DE" strokeWidth="3" strokeDasharray={seen ? "0" : "1200"} strokeDashoffset={seen ? 0 : 1200} style={{ transition: "stroke-dashoffset 1.4s ease" }} />
          </svg>

          <div className="flex items-start gap-6 lg:gap-10">
            <ul className="flex flex-1 items-start justify-center gap-3 overflow-x-auto pb-6 pt-4 [scrollbar-width:none] sm:gap-6 [&::-webkit-scrollbar]:hidden">
              {w.items.map((item, i) => {
                const sag = Math.sin(((i + 0.5) / w.items.length) * Math.PI) * 44;
                return (
                  <li key={item.title} className="shrink-0" style={{ marginTop: sag }}>
                    <div {...enter(seen, i, "-translate-y-24")}>
                      <Link href={item.href} aria-label={item.title} className="group relative block">
                        <div className="origin-top animate-[sway_5s_ease-in-out_infinite] group-hover:animate-[swing_1.1s_ease-in-out] motion-reduce:animate-none" style={{ animationDelay: `${i * -1.2}s` }}>
                          {/* peg */}
                          <span aria-hidden className="relative z-10 mx-auto block h-7 w-3.5 rounded-sm shadow-sm" style={{ background: frames[i % frames.length] }}>
                            <span className="absolute inset-x-1 top-1 h-1 rounded bg-white/50" />
                          </span>
                          <Burst />
                          {/* the painting */}
                          <div className="-mt-3 w-[9.5rem] rotate-[var(--t)] bg-white p-2 pb-8 shadow-[0_18px_28px_-12px_rgb(0_0_0/0.6)] transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:scale-110 sm:w-[12rem]" style={{ ["--t" as string]: `${i % 2 ? 2 : -2}deg` } as CSSProperties}>
                            <div className="relative aspect-square overflow-hidden">
                              <Art art={item.art} />
                            </div>
                            <p className="absolute inset-x-0 bottom-1.5 text-center font-display text-sm font-bold text-navy sm:text-base">{item.title}</p>
                          </div>
                        </div>
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Maha at her easel */}
            <div className={cn("relative mt-10 hidden shrink-0 transition-all duration-1000 ease-[var(--ease-bounce)] lg:block", seen ? "translate-x-0 opacity-100" : "-translate-x-20 opacity-0")}>
              <Character id="maha" decorative flip sizes="260px" className="!h-[28rem] !w-auto origin-bottom animate-[sway_5s_ease-in-out_infinite]" />
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
