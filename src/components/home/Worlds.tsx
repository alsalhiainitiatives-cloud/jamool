"use client";

import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Character } from "@/components/brand/Character";
import { Sparkle } from "@/components/brand/Decor";
import { StoryCover } from "@/components/features/StoryCover";
import { Planet } from "@/components/surahs/Planet";
import { Glyph } from "@/components/ui/Glyph";
import { noorGalaxyById } from "@/data/noor";
import { storyBySlug } from "@/data/stories";
import { worldByHero, type World, type WorldItem } from "@/data/worlds";
import { cn } from "@/lib/cn";
import { Burst, Tilt, enter, useInView } from "./fx";

/* ================================================================== */
/* Shared bits                                                         */
/* ================================================================== */

function Art({ art, className }: { art: WorldItem["art"]; className?: string }) {
  if (art.kind === "story") {
    const story = storyBySlug(art.slug);
    return story ? <StoryCover story={story} className={cn("size-full", className)} /> : null;
  }
  if (art.kind === "paint") {
    return (
      <div className={cn("grid size-full place-items-center p-[10%]", className)} style={{ background: art.bg }}>
        <Image src={`/assets/alphabet/${art.slug}.webp`} alt="" width={640} height={640} sizes="260px" className="h-full w-auto transition-transform duration-700 ease-[var(--ease-bounce)] group-hover:scale-110 group-hover:-rotate-3" />
      </div>
    );
  }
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
        className={cn("text-[clamp(2rem,4.6vw,3.6rem)] font-bold leading-tight text-cream transition-all delay-150 duration-700", seen ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0")}
      >
        {world.title}
      </h2>
    </div>
  );
}

function Shell({ world, children, className }: { world: World; children: ReactNode; className?: string }) {
  return (
    <section aria-label={`عالم ${world.name}`} className={cn("relative overflow-hidden bg-[var(--page)] py-16 transition-colors duration-1000 sm:py-24", className)}>
      {children}
    </section>
  );
}

/* ================================================================== */
/* 1. Jamool: a bookshelf. Books lean on the shelf; pointing at one     */
/*    pulls it out, turns it to face you and lets its pages flutter.    */
/* ================================================================== */

export function JamoolShelf() {
  const w = worldByHero.jamool;
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <Shell world={w}>
      {/* pages drifting up like a story escaping the shelf */}
      {[12, 28, 46, 64, 82].map((x, i) => (
        <span key={x} aria-hidden className="absolute bottom-10 h-7 w-5 rounded-sm bg-[#FFF6E6] shadow-sm motion-reduce:hidden" style={{ left: `${x}%`, animation: `drift-up ${9 + i}s linear ${i * 1.7}s infinite` }} />
      ))}
      <div ref={ref} className="container-page relative">
        <Title world={w} seen={seen} />

        <div className="relative mx-auto mt-14 grid max-w-6xl items-end gap-6 lg:grid-cols-[1fr_15rem]">
          {/* the shelf */}
          <div className="relative">
            <ul className="relative z-10 flex items-end justify-center gap-2 overflow-x-auto px-4 pb-0 pt-16 [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden">
              {w.items.map((item, i) => (
                <li key={item.title} className={cn(enter(seen, i, "-translate-y-40 rotate-6").className, "shrink-0")} style={enter(seen, i).style}>
                  <Link href={item.href} aria-label={item.title} className="group relative block outline-none" style={{ perspective: "900px" }}>
                    <Burst />
                    <div
                      className="relative h-[13.5rem] w-[9.5rem] origin-bottom transition-transform duration-500 ease-[var(--ease-bounce)] [transform-style:preserve-3d] [transform:var(--b)] group-hover:[transform:translateY(-1.5rem)_scale(1.06)] group-focus-visible:[transform:translateY(-1.5rem)_scale(1.06)] sm:h-[16rem] sm:w-[11rem]"
                      style={{ ["--b" as string]: `rotateY(-24deg) rotateZ(${i % 2 ? 2 : -2}deg)` }}
                    >
                      {/* page block on the left, spine on the right */}
                      <span aria-hidden className="absolute inset-y-[3%] -left-2 w-3 rounded-l-sm bg-[repeating-linear-gradient(90deg,#FFF6E6_0_2px,#E3D3B4_2px_3px)]" />
                      <div className="relative size-full overflow-hidden rounded-[0.6rem_1rem_1rem_0.6rem] shadow-[0_18px_28px_-12px_rgb(0_0_0/0.6)] ring-1 ring-black/10">
                        <Art art={item.art} />
                        <span aria-hidden className="absolute inset-y-0 right-0 w-[9%] bg-[linear-gradient(90deg,rgb(0_0_0/0.25),rgb(255_255_255/0.25),rgb(0_0_0/0.3))]" />
                        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(110deg,rgb(255_255_255/0.35)_0%,transparent_35%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                      </div>
                      {/* a page lifting as the book opens */}
                      <span aria-hidden className="absolute inset-y-[4%] left-0 w-[92%] origin-left rounded-r-md bg-[#FFF8EC] opacity-0 shadow-md transition-all duration-700 [transform:rotateY(0deg)] group-hover:opacity-100 group-hover:[transform:rotateY(-55deg)]" />
                    </div>
                    {/* title ribbon on hover */}
                    <span className="absolute -top-12 left-1/2 w-max max-w-[12rem] -translate-x-1/2 translate-y-2 scale-90 rounded-full bg-white px-4 py-1.5 text-center font-display text-sm font-bold text-navy opacity-0 shadow-soft transition-all duration-300 group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:opacity-100">
                      {item.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {/* the wooden shelf */}
            <div aria-hidden className="relative -mt-1 h-6 rounded-md bg-[linear-gradient(#B8804A,#8A5A2B)] shadow-[0_14px_22px_-10px_rgb(0_0_0/0.6)]">
              <span className="absolute inset-x-0 top-0 h-1.5 rounded-t-md bg-[#D59C60]" />
              <span className="absolute -bottom-10 left-[8%] h-10 w-3 rounded-b bg-[#7A4C22]" />
              <span className="absolute -bottom-10 right-[8%] h-10 w-3 rounded-b bg-[#7A4C22]" />
            </div>
          </div>

          {/* Jamool leaning on the shelf, waving */}
          <div className={cn("relative hidden justify-center transition-all duration-1000 ease-[var(--ease-bounce)] lg:flex", seen ? "translate-x-0 opacity-100" : "translate-x-20 opacity-0")}>
            <span aria-hidden className="absolute bottom-0 h-8 w-40 rounded-[50%] bg-black/25 blur-md" />
            <Character id="jamool" decorative sizes="260px" className="relative !h-[21rem] !w-auto origin-bottom animate-[sway_4s_ease-in-out_infinite]" />
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ================================================================== */
/* 2. Thaloob: a fanned hand of game cards. Each card lifts out of the  */
/*    hand, straightens and tilts toward your pointer.                  */
/* ================================================================== */

const suit = (
  <svg viewBox="0 0 24 24" fill="currentColor" className="size-5">
    <path d="M10 4h4v3a2 2 0 1 0 0 4v-1h4v4h-3a2 2 0 1 0-4 0v3H7v-4H4v-4h3a2 2 0 1 1 3 0z" />
  </svg>
);

export function ThaloobCards() {
  const w = worldByHero.thaloob;
  const [ref, seen] = useInView<HTMLDivElement>();
  const n = w.items.length;
  return (
    <Shell world={w}>
      {/* confetti of puzzle pieces */}
      {[[6, 18, 18], [92, 26, -24], [14, 78, 30], [86, 72, -12], [50, 8, 8]].map(([x, y, r], i) => (
        <span key={i} aria-hidden className="absolute text-white/15 animate-[hover-float_6s_ease-in-out_infinite]" style={{ left: `${x}%`, top: `${y}%`, transform: `rotate(${r}deg)`, animationDelay: `${i * 0.8}s` }}>
          <svg viewBox="0 0 24 24" fill="currentColor" className="size-14">
            <path d="M10 4h4v3a2 2 0 1 0 0 4v-1h4v4h-3a2 2 0 1 0-4 0v3H7v-4H4v-4h3a2 2 0 1 1 3 0z" />
          </svg>
        </span>
      ))}
      <div ref={ref} className="container-page relative">
        <Title world={w} seen={seen} />

        <div className="relative mx-auto mt-10 flex max-w-6xl flex-col items-center lg:flex-row-reverse lg:items-end lg:justify-center lg:gap-4">
          {/* Thaloob, arms crossed, sizing you up */}
          <div className={cn("relative z-0 -mb-6 transition-all duration-1000 ease-[var(--ease-bounce)] lg:mb-0", seen ? "translate-y-0 opacity-100" : "translate-y-16 opacity-0")}>
            <Character id="thaloob" decorative sizes="240px" className="!h-40 !w-auto lg:!h-[19rem]" />
          </div>

          {/* the hand of cards */}
          <ul className="relative flex h-[15rem] w-full max-w-4xl items-end justify-center [--fan:2.6rem] sm:h-[23rem] sm:[--fan:7.5rem] lg:[--fan:9.5rem]">
            {w.items.map((item, i) => {
              const mid = (n - 1) / 2;
              const rot = (i - mid) * 7;
              const lift = Math.abs(i - mid) ** 2 * 9;
              return (
                <li
                  key={item.title}
                  className="absolute bottom-0 origin-[50%_120%] transition-[transform,opacity] duration-[900ms] ease-[var(--ease-bounce)] hover:z-20 focus-within:z-20"
                  style={{
                    transform: seen ? `translateX(calc(${(mid - i)} * var(--fan))) rotate(${-rot}deg) translateY(${lift}px)` : "translateX(0) rotate(0) translateY(60%)",
                    opacity: seen ? 1 : 0,
                    transitionDelay: `${i * 90}ms`,
                  }}
                >
                  <Link href={item.href} aria-label={item.title} className="group block">
                    <div className="transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:-translate-y-16 group-hover:scale-110 group-focus-visible:-translate-y-16" style={{ ["--r" as string]: `${rot}deg` }}>
                      <Tilt className="rounded-[1.4rem]" max={18}>
                        <Burst />
                        <div className="relative w-[7.5rem] overflow-hidden rounded-[1.4rem] bg-white p-1.5 sm:p-2 shadow-[0_20px_34px_-14px_rgb(0_0_0/0.65)] ring-1 ring-black/5 sm:w-[12rem]">
                          <div className="relative aspect-[3/4] overflow-hidden rounded-[1rem]">
                            <Art art={item.art} />
                            <span aria-hidden className="absolute start-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 text-[#F0563A]">
                              {suit}
                            </span>
                            <span aria-hidden className="absolute bottom-2 end-2 grid size-8 rotate-180 place-items-center rounded-full bg-white/90 text-[#F0563A]">
                              {suit}
                            </span>
                          </div>
                          <p className="truncate px-1 pt-2 text-center font-display text-base font-bold text-navy sm:text-lg">{item.title}</p>
                        </div>
                      </Tilt>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Shell>
  );
}

/* ================================================================== */
/* 3. Zizou: floating holographic screens over a glowing grid floor.    */
/* ================================================================== */

export function ZizouHolo() {
  const w = worldByHero.zizou;
  const [ref, seen] = useInView<HTMLDivElement>();
  const spots = ["lg:translate-y-6", "lg:translate-y-6", "lg:-translate-y-4"];
  return (
    <Shell world={w}>
      {/* perspective grid floor */}
      <div aria-hidden className="absolute inset-x-[-20%] bottom-0 h-[55%] [transform:perspective(500px)_rotateX(62deg)] [transform-origin:bottom] opacity-40 [background-image:linear-gradient(rgb(255_255_255/0.35)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.35)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:linear-gradient(to_top,black,transparent)]" />
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} aria-hidden className="absolute size-1.5 rounded-full bg-cyan-200 animate-twinkle" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 70}%`, animationDelay: `${i * 0.3}s` }} />
      ))}

      <div ref={ref} className="container-page relative">
        <Title world={w} seen={seen} />

        <div className="relative mx-auto mt-12 grid max-w-6xl items-center gap-8 lg:grid-cols-[1fr_auto_1fr]">
          {/* screens */}
          {w.items.map((item, i) => (
            <div key={item.title} className={cn("flex justify-center", i === 0 && "lg:col-start-3 lg:row-start-1", i === 1 && "lg:col-start-1 lg:row-start-1", i === 2 && "lg:col-start-2 lg:row-start-2", spots[i])}>
              <div {...enter(seen, i, "translate-y-16 scale-75")}>
                <div className="animate-[hover-float_5s_ease-in-out_infinite]" style={{ animationDelay: `${i * -1.6}s` }}>
                  <Link href={item.href} aria-label={item.title} className="group relative block">
                    <Burst />
                    <Tilt className="rounded-[1.6rem]" max={16}>
                      <div className="relative w-[16rem] overflow-hidden rounded-[1.6rem] border border-cyan-200/50 bg-[linear-gradient(160deg,rgb(130_220_255/0.22),rgb(80_120_255/0.12))] p-3 shadow-[0_0_0_1px_rgb(255_255_255/0.06),0_0_40px_-6px_rgb(120_220_255/0.7)] backdrop-blur-md transition-shadow duration-500 group-hover:shadow-[0_0_0_2px_rgb(160_240_255/0.8),0_0_70px_0_rgb(120_220_255/0.9)] sm:w-[18rem]">
                        <div className="relative aspect-[16/10] overflow-hidden rounded-[1.1rem]">
                          <Art art={item.art} />
                          {/* scan line */}
                          <span aria-hidden className="absolute inset-x-0 top-0 h-1/3 bg-linear-to-b from-transparent via-cyan-100/40 to-transparent animate-[scan_3.2s_linear_infinite] motion-reduce:hidden" style={{ animationDelay: `${i * 0.9}s` }} />
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2 px-1">
                          <p className="font-display text-lg font-bold text-cream">{item.title}</p>
                          <span className="grid size-9 place-items-center rounded-full bg-cyan-300 text-navy shadow-[0_0_16px_rgb(120_220_255)] transition-transform duration-300 group-hover:rotate-[360deg] group-hover:scale-110">
                            <Glyph name="sparkle" size={16} />
                          </span>
                        </div>
                      </div>
                    </Tilt>
                  </Link>
                </div>
              </div>
            </div>
          ))}

          {/* Zizou hovering in the middle, rocket humming */}
          <div className={cn("relative flex justify-center lg:col-start-2 lg:row-start-1", seen ? "opacity-100" : "opacity-0", "transition-opacity duration-1000")}>
            <span aria-hidden className="absolute bottom-0 h-6 w-32 rounded-[50%] bg-cyan-300/40 blur-xl animate-pulse" />
            <Character id="zizou" decorative sizes="260px" className="relative !h-56 !w-auto animate-[hover-float_3s_ease-in-out_infinite] lg:!h-[20rem]" />
          </div>
        </div>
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
        <span key={i} aria-hidden className="absolute text-white/70 animate-twinkle" style={{ left: `${(i * 41) % 100}%`, top: `${(i * 29) % 100}%`, animationDelay: `${(i % 7) * 0.5}s` }}>
          <Sparkle size={6 + (i % 4) * 3} />
        </span>
      ))}
      <div ref={ref} className="container-page relative">
        <Title world={w} seen={seen} />

        <div className={cn("group/orbit relative mx-auto mb-8 mt-10 aspect-square w-[min(92vw,38rem)] transition-all duration-[1200ms] ease-[var(--ease-soft)]", seen ? "scale-100 opacity-100" : "scale-75 opacity-0")}>
          {/* rings */}
          <span aria-hidden className="absolute inset-[6%] rounded-full border-2 border-dashed border-white/20" />
          <span aria-hidden className="absolute inset-[22%] rounded-full border border-white/10" />
          {/* Noor */}
          <div className="absolute inset-[26%] flex items-end justify-center">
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
              <Character id="maha" decorative flip sizes="260px" className="!h-[21rem] !w-auto origin-bottom animate-[sway_5s_ease-in-out_infinite]" />
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
