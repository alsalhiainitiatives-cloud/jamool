"use client";

import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Character } from "@/components/brand/Character";
import { Sparkle } from "@/components/brand/Decor";
import { Planet } from "@/components/surahs/Planet";
import { WorldIcon } from "@/components/ui/WorldIcon";
import { noorGalaxyById } from "@/data/noor";
import { pictureStories } from "@/data/stories";
import { worldByHero, type World, type WorldItem } from "@/data/worlds";
import { cn } from "@/lib/cn";
import { Burst, enter, useInView } from "./fx";
import { SceneTile } from "./SceneTile";
import "./Worlds.css";
import "./ThaloobStage.css";

/* ================================================================== */
/* Shared bits                                                         */
/* ================================================================== */

function Art({
  art,
  className,
}: {
  art: WorldItem["art"];
  className?: string;
}) {
  if (art.kind === "scene") return <SceneTile {...art} className={className} />;
  const g = noorGalaxyById[art.galaxy];
  return <Planet look={g.look} glow className={className} />;
}

/** A short title: the hero's face in a coin, and a few words. */
function Title({
  world,
  seen,
  align = "center",
}: {
  world: World;
  seen: boolean;
  align?: "center" | "start";
}) {
  return (
    <div
      className={cn(
        "relative z-10 flex items-center gap-3",
        align === "center" ? "justify-center" : "justify-start",
      )}
    >
      <span
        className={cn(
          "grid size-14 shrink-0 place-items-center overflow-hidden rounded-full ring-4 ring-white/80 transition-all duration-700 ease-[var(--ease-bounce)] sm:size-16",
          seen ? "scale-100 rotate-0" : "scale-0 -rotate-90",
        )}
        style={{ background: world.color }}
      >
        <Character
          id={world.hero}
          decorative
          sizes="64px"
          className="!h-[135%] !w-auto translate-y-[20%]"
        />
      </span>
      <h2
        className={cn(
          "text-[clamp(2rem,4.6vw,3.6rem)] font-bold leading-tight text-navy-deep transition-all delay-150 duration-700",
          seen ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0",
        )}
      >
        {world.title}
      </h2>
    </div>
  );
}

function Shell({
  world,
  children,
  className,
}: {
  world: World;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-label={`عالم ${world.name}`}
      className={cn("relative overflow-hidden py-16 sm:py-24", className)}
    >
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
                <Link
                  href={entry.href}
                  aria-label={entry.title}
                  className={cn(
                    "jamool-shelf-book",
                    !entry.photo && "jamool-shelf-library",
                  )}
                  style={{ "--book-color": entry.color } as CSSProperties}
                >
                  <span className="jamool-shelf-preview" aria-hidden="true">
                    <span className="jamool-shelf-preview-caption">
                      {entry.photo ? "عن الحكاية" : "مكتبة جمّول"}
                    </span>
                    <strong>{entry.title}</strong>
                    <span className="jamool-shelf-excerpt">
                      {entry.excerpt}
                    </span>
                    <span className="jamool-shelf-cta">
                      {entry.photo ? "اقرأ القصة" : "ادخل العالم"}{" "}
                      <WorldIcon name="forward" size={15} />
                    </span>
                  </span>
                  <span className="jamool-shelf-hinge" aria-hidden="true">
                    <span className="jamool-shelf-front">
                      {entry.photo ? (
                        <Image
                          src={entry.photo}
                          fill
                          alt=""
                          sizes="(max-width: 500px) 45vw, (max-width: 820px) 30vw, 190px"
                        />
                      ) : (
                        <span className="jamool-library-art">
                          {pictureStories.slice(0, 3).map((story) => (
                            <span key={story.slug}>
                              <Image
                                src={story.cover.image.src}
                                alt=""
                                fill
                                sizes="75px"
                              />
                            </span>
                          ))}
                        </span>
                      )}
                      <span className="jamool-shelf-cover-title">
                        <strong>{entry.title}</strong>
                        {!entry.photo && (
                          <small>
                            تصفّح المكتبة <WorldIcon name="forward" size={13} />
                          </small>
                        )}
                      </span>
                    </span>
                    <span className="jamool-shelf-endpaper">
                      <WorldIcon name="sparkle" size={20} />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Character
            id="jamool"
            decorative
            sizes="220px"
            className="jamool-books-guide"
          />
        </div>
      </div>
    </Shell>
  );
}

const thaloobTrain = [
  {
    title: "عالم ثعلوب",
    caption: "المحطة الرئيسية",
    excerpt: "اركب قطار ثعلوب وتنقّل بين محطاته.",
    href: "/thaloob",
    img: "/assets/thaloob/train/engine-open.webp",
    w: 1180,
    h: 694,
    tone: "#F0563A",
    engine: true,
  },
  {
    title: "عالم الألعاب",
    caption: "العربة الأولى",
    excerpt: "ألغاز ومغامرات وتحديات حساب ممتعة.",
    href: "/games",
    img: "/assets/thaloob/train/car-games.webp",
    w: 756,
    h: 492,
    tone: "#1FA9AD",
    engine: false,
  },
  {
    title: "المسابقات الإبداعية",
    caption: "العربة الثانية",
    excerpt: "ارسم واكتب وأبدع، وشارك موهبتك.",
    href: "/competitions/creative",
    img: "/assets/thaloob/train/car-creative.webp",
    w: 738,
    h: 516,
    tone: "#E85A70",
    engine: false,
  },
  {
    title: "المسابقات الثقافية",
    caption: "العربة الثالثة",
    excerpt: "تحدَّ معرفتك بوطنك وثقافتك.",
    href: "/competitions#culture",
    img: "/assets/thaloob/train/car-culture.webp",
    w: 736,
    h: 525,
    tone: "#7A52D6",
    engine: false,
  },
];

/**
 * Thaloob's corner of the home page, in the same spirit as Jamool's shelf
 * and Maha's photos: his toy train standing on a short piece of track, with
 * Thaloob at the controls. Every carriage is the door to its own world.
 */
export function ThaloobCards() {
  const world = worldByHero.thaloob;
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <Shell world={world}>
      <div
        ref={ref}
        className={cn("container-page relative", seen && "th-seen")}
      >
        <Title world={world} seen={seen} />
        <div className="th-layout">
          <div className="th-scroll">
            <div className="th-yard">
              <ul className="th-train" aria-label="قطار ثعلوب: محطات عالمه">
                {thaloobTrain.map((u, k) => (
                  <li
                    key={u.href}
                    className={cn("th-unit", u.engine && "is-engine")}
                    style={
                      {
                        "--tone": u.tone,
                        "--k": k,
                        "--ar": u.w / u.h,
                      } as CSSProperties
                    }
                  >
                    <Link
                      href={u.href}
                      className="th-link"
                      aria-label={`${u.title}: ${u.excerpt}`}
                    >
                      <span className="th-preview" aria-hidden="true" dir="rtl">
                        <span className="th-preview-caption">{u.caption}</span>
                        <strong>{u.title}</strong>
                        <span className="th-preview-excerpt">{u.excerpt}</span>
                        <span className="th-preview-cta">
                          ادخل العالم <WorldIcon name="forward" size={15} />
                        </span>
                      </span>
                      <span className="th-body">
                        {u.engine ? (
                          <span className="th-cab" aria-hidden="true">
                            {/* eslint-disable-next-line @next/next/no-img-element -- the approved character art */}
                            <img
                              src="/assets/characters/thaloob.webp"
                              alt=""
                              className="th-driver"
                              loading="lazy"
                            />
                          </span>
                        ) : null}
                        {/* eslint-disable-next-line @next/next/no-img-element -- train art at fixed proportions */}
                        <img
                          src={u.img}
                          alt=""
                          className="th-img"
                          loading="lazy"
                          draggable={false}
                        />
                      </span>
                      <span className="th-label" dir="rtl">
                        <strong>{u.title}</strong>
                        <span className="th-chip">
                          <WorldIcon name="forward" size={14} />
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {/* eslint-disable-next-line @next/next/no-img-element -- the track the train stands on */}
              <img
                src="/assets/thaloob/train/track.webp"
                alt=""
                className="th-rails"
                loading="lazy"
                aria-hidden="true"
              />
            </div>
          </div>
          <Character
            id="thaloob"
            decorative
            sizes="240px"
            className="th-guide"
          />
        </div>
      </div>
    </Shell>
  );
}

/* ================================================================== */
/* 4. Noor presents the rotating galaxies from beside their orbit.      */
/* ================================================================== */

export function NoorOrbit() {
  const w = worldByHero.noor;
  const [ref, seen] = useInView<HTMLDivElement>();
  const n = w.items.length;
  return (
    <Shell world={w}>
      {Array.from({ length: 22 }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className="absolute text-[#6141ad]/35 animate-twinkle"
          style={{
            left: `${(i * 41) % 100}%`,
            top: `${(i * 29) % 100}%`,
            animationDelay: `${(i % 7) * 0.5}s`,
          }}
        >
          <Sparkle size={6 + (i % 4) * 3} />
        </span>
      ))}
      <div id="noor-galaxies" ref={ref} className="container-page relative">
        <Title world={w} seen={seen} />

        <div className="mx-auto mb-8 mt-10 grid max-w-[64rem] grid-cols-[clamp(3.4rem,18vw,15rem)_minmax(0,1fr)] items-center gap-[clamp(.5rem,2vw,2rem)]">
          <div className="noor-orbit-guide relative isolate motion-safe:animate-float">
            <span
              aria-hidden
              className="absolute inset-[-12%] -z-10 rounded-full bg-[radial-gradient(circle,rgb(255_231_163/0.45),transparent_65%)] animate-sun"
            />
            <Character
              id="noor"
              decorative
              flip
              sizes="(min-width: 1334px) 240px, 18vw"
              className="!h-auto !w-full"
            />
          </div>

          <div className="min-w-0 px-[clamp(1.75rem,4vw,3rem)]">
            <div
              className={cn(
                "group/orbit noor-orbit-track relative mx-auto aspect-square w-full max-w-[min(38rem,max(17rem,calc(var(--stage)-11rem)))] transition-all duration-[1200ms] ease-[var(--ease-soft)]",
                seen ? "scale-100 opacity-100" : "scale-75 opacity-0",
              )}
            >
              {/* rings */}
              <span
                aria-hidden
                className="absolute inset-[6%] rounded-full border-2 border-dashed border-[#6141ad]/30"
              />
              <span
                aria-hidden
                className="absolute inset-[22%] rounded-full border border-[#6141ad]/20"
              />
              {/* the orbiting galaxies */}
              <div className="absolute inset-0 animate-[orbit_48s_linear_infinite] group-hover/orbit:[animation-play-state:paused] group-focus-within/orbit:[animation-play-state:paused] motion-reduce:animate-none">
                {w.items.map((item, i) => {
                  const a = (i / n) * Math.PI * 2 - Math.PI / 2;
                  return (
                    <div
                      key={item.title}
                      className="absolute w-[24%] min-w-11 -translate-x-1/2 -translate-y-1/2"
                      style={{
                        left: `${50 + 44 * Math.cos(a)}%`,
                        top: `${50 + 44 * Math.sin(a)}%`,
                      }}
                    >
                      <div className="animate-[counter-orbit_48s_linear_infinite] group-hover/orbit:[animation-play-state:paused] group-focus-within/orbit:[animation-play-state:paused] motion-reduce:animate-none">
                        <Link
                          href={item.href}
                          aria-label={item.title}
                          className="group relative block"
                        >
                          <Burst />
                          <span className="block transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:scale-125 group-hover:rotate-12">
                            <Art art={item.art} className="w-full" />
                          </span>
                          <span className="absolute left-1/2 top-[92%] w-max -translate-x-1/2 rounded-full bg-white px-2 py-1 font-display text-[clamp(.72rem,3.3vw,.8125rem)] font-bold text-navy shadow-soft transition-transform duration-300 group-hover:scale-110 sm:px-3 sm:text-base">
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
      {[
        ["#FFC43D", 8, 20, 90],
        ["#F0563A", 88, 14, 70],
        ["#8D6BE8", 80, 78, 110],
        ["#2F7BEA", 12, 82, 80],
      ].map(([c, x, y, s], i) => (
        <span
          key={i}
          aria-hidden
          className="absolute rounded-full opacity-25 blur-2xl"
          style={{
            background: c as string,
            left: `${x}%`,
            top: `${y}%`,
            width: s as number,
            height: s as number,
          }}
        />
      ))}
      <div ref={ref} className="container-page relative">
        <Title world={w} seen={seen} />

        <div className="relative mx-auto mt-10 max-w-6xl">
          {/* the string */}
          <svg
            aria-hidden
            viewBox="0 0 1000 80"
            preserveAspectRatio="none"
            className="absolute inset-x-0 top-0 h-16 w-full"
          >
            <path
              d="M0 10 Q 500 90 1000 10"
              fill="none"
              stroke="#FFF4DE"
              strokeWidth="3"
              strokeDasharray={seen ? "0" : "1200"}
              strokeDashoffset={seen ? 0 : 1200}
              style={{ transition: "stroke-dashoffset 1.4s ease" }}
            />
          </svg>

          <div className="flex items-start gap-6 lg:gap-10">
            <ul className="flex flex-1 items-start justify-center gap-3 overflow-x-auto pb-6 pt-4 [scrollbar-width:none] sm:gap-6 [&::-webkit-scrollbar]:hidden">
              {w.items.map((item, i) => {
                const sag =
                  Math.sin(((i + 0.5) / w.items.length) * Math.PI) * 44;
                return (
                  <li
                    key={item.title}
                    className="shrink-0"
                    style={{ marginTop: sag }}
                  >
                    <div {...enter(seen, i, "-translate-y-24")}>
                      <Link
                        href={item.href}
                        aria-label={item.title}
                        className="group relative block"
                      >
                        <div
                          className="origin-top animate-[sway_5s_ease-in-out_infinite] group-hover:animate-[swing_1.1s_ease-in-out] motion-reduce:animate-none"
                          style={{ animationDelay: `${i * -1.2}s` }}
                        >
                          {/* peg */}
                          <span
                            aria-hidden
                            className="relative z-10 mx-auto block h-7 w-3.5 rounded-sm shadow-sm"
                            style={{ background: frames[i % frames.length] }}
                          >
                            <span className="absolute inset-x-1 top-1 h-1 rounded bg-white/50" />
                          </span>
                          <Burst />
                          {/* the painting */}
                          <div
                            className="-mt-3 w-[9.5rem] rotate-[var(--t)] bg-white p-2 pb-8 shadow-[0_18px_28px_-12px_rgb(0_0_0/0.6)] transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:scale-110 sm:w-[12rem]"
                            style={
                              {
                                ["--t" as string]: `${i % 2 ? 2 : -2}deg`,
                              } as CSSProperties
                            }
                          >
                            <div className="relative aspect-square overflow-hidden">
                              <Art art={item.art} />
                            </div>
                            <p className="absolute inset-x-0 bottom-1.5 text-center font-display text-sm font-bold text-navy sm:text-base">
                              {item.title}
                            </p>
                          </div>
                        </div>
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Maha at her easel */}
            <div
              className={cn(
                "relative mt-10 hidden shrink-0 transition-all duration-1000 ease-[var(--ease-bounce)] lg:block",
                seen
                  ? "translate-x-0 opacity-100"
                  : "-translate-x-20 opacity-0",
              )}
            >
              <Character
                id="maha"
                decorative
                flip
                sizes="260px"
                className="!h-[28rem] !w-auto origin-bottom animate-[sway_5s_ease-in-out_infinite]"
              />
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
