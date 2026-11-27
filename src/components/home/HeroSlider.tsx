"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Character } from "@/components/brand/Character";
import { Sparkle } from "@/components/brand/Decor";
import { Glyph } from "@/components/ui/Glyph";
import { worlds, type World } from "@/data/worlds";
import { cn } from "@/lib/cn";
import { HeroVideo } from "./HeroVideo";

const DURATION = 7000;
const COUNT = worlds.length + 1; // the friends' clip, then one page per hero
const HOME_PAGE = "#322F9E";

const titles: Record<string, string> = {
  jamool: "جمّول وعالم الحكايات",
  thaloob: "ثعلوب وتحدّي الألغاز",
  zizou: "زيزو وقصص الخيال",
  noor: "نور ومجرّات المعرفة",
  maha: "مها وحديقة الألوان",
};

/* Night scenes take light titles; daylight scenes take the hero's deep colour. */
const darkScene: Record<string, boolean> = { zizou: true, noor: true };

const stars: [number, number, number, number][] = [
  [4, 12, 18, 0], [12, 70, 12, 1.1], [94, 18, 16, 2.3], [90, 78, 12, 1.7], [50, 6, 10, 2.9],
];

/**
 * The home hero is a luxury board book. Each page is a full illustrated
 * scene with its hero standing in it and a picture-book title; turning the
 * page (autoplay, swipe, arrows or the faces below) flips it over the
 * spine on the right, the way Arabic books open. The whole home page takes
 * on the colour of the hero on show.
 */
export function HeroSlider() {
  const [i, setI] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [calm, setCalm] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const go = useCallback(
    (k: number) => {
      const next = ((k % COUNT) + COUNT) % COUNT;
      if (next === i) return;
      setLeaving(i);
      setI(next);
    },
    [i],
  );

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setCalm(m.matches);
    const vis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, []);

  /* The whole page wears the colour of the hero on show. */
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--page", i === 0 ? HOME_PAGE : worlds[i - 1].page);
  }, [i]);
  useEffect(() => () => void document.documentElement.style.removeProperty("--page"), []);

  useEffect(() => {
    if (leaving === null) return;
    const t = window.setTimeout(() => setLeaving(null), 1100);
    return () => window.clearTimeout(t);
  }, [leaving]);

  useEffect(() => {
    if (paused || calm) return;
    const t = window.setTimeout(() => go(i + 1), i === 0 ? DURATION + 2000 : DURATION);
    return () => window.clearTimeout(t);
  }, [i, paused, calm, go]);


  return (
    <section
      aria-roledescription="carousel"
      aria-label="كتاب أبطال جمّول"
      className="stage-h relative isolate flex flex-col items-center justify-end overflow-hidden pb-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={(e) => (touch.current = { x: e.clientX, y: e.clientY })}
      onPointerUp={(e) => {
        const t = touch.current;
        touch.current = null;
        if (!t) return;
        const dx = e.clientX - t.x;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - t.y)) go(dx > 0 ? i + 1 : i - 1);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(i + 1);
        if (e.key === "ArrowRight") go(i - 1);
      }}
    >
      {/* the cover: the whole hero, edge to edge */}
      <div className="absolute inset-0" style={{ perspective: "2400px" }}>
        <Page index={0} active={i} leaving={leaving} label="جمّول وأصدقاؤه">
          <VideoPage />
        </Page>
        {worlds.map((w, k) => (
          <Page key={w.hero} index={k + 1} active={i} leaving={leaving} label={w.name}>
            <ScenePage world={w} title={titles[w.hero]} on={i === k + 1} priority={k === 0} />
          </Page>
        ))}
      </div>
      {/* the cover melts into the page below */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-28 bg-linear-to-t from-[var(--page)] to-transparent transition-colors duration-1000" />

      {/* faces as page markers */}
      <nav aria-label="صفحات الكتاب" className="safe-b relative z-30 flex items-center justify-center gap-2 sm:gap-3">
        {Array.from({ length: COUNT }, (_, k) => {
          const w = worlds[k - 1];
          const on = i === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => go(k)}
              aria-label={k === 0 ? "الفيديو" : w.name}
              aria-current={on ? "true" : undefined}
              className={cn("relative grid size-11 place-items-center overflow-hidden rounded-full ring-2 transition-all duration-300 sm:size-14", on ? "scale-110 ring-white" : "opacity-75 ring-white/30 hover:opacity-100")}
              style={{ background: w ? w.color : "#2a2578" }}
            >
              {w ? <Character id={w.hero} decorative sizes="56px" className="!h-[130%] !w-auto translate-y-[18%]" /> : <Glyph name="play" size={20} className="text-cream" />}
              {on && !paused && !calm ? (
                <svg aria-hidden viewBox="0 0 40 40" className="absolute inset-0 size-full -rotate-90">
                  <circle key={i} cx="20" cy="20" r="18.5" fill="none" stroke="#FFC43D" strokeWidth="3" pathLength={100} strokeDasharray="100" className="animate-[ring_var(--d)_linear_forwards]" style={{ ["--d" as string]: `${i === 0 ? DURATION + 2000 : DURATION}ms` }} />
                </svg>
              ) : null}
            </button>
          );
        })}
      </nav>
    </section>
  );
}

/** A page of the book. The page being left turns over the spine on the right. */
function Page({ index, active, leaving, label, children }: { index: number; active: number; leaving: number | null; label: string; children: React.ReactNode }) {
  const on = index === active;
  const turning = index === leaving;
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={label}
      aria-hidden={!on}
      inert={!on}
      className={cn(
        "absolute inset-0 origin-right [backface-visibility:hidden]",
        on && "z-10",
        turning && "z-20 animate-[pageturn_1.05s_cubic-bezier(0.45,0.05,0.25,1)_forwards]",
        !on && !turning && "invisible",
      )}
    >
      {children}
      {turning ? <span aria-hidden className="absolute inset-0 animate-[pageshade_1.05s_ease-in_forwards] bg-black/0" /> : null}
    </div>
  );
}

function VideoPage() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--page)] pb-16 transition-colors duration-1000">
      {stars.map(([x, y, size, delay], k) => (
        <span key={k} aria-hidden className="absolute animate-twinkle text-cream/70" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${delay}s` }}>
          <Sparkle size={size} />
        </span>
      ))}
      <h1 className="cover-title relative z-10 px-4 text-center text-[clamp(2.2rem,6vw,5.4rem)] text-cream">
        عالم صغير… <span className="text-saffron">لمغامرات كبيرة!</span>
      </h1>
      <HeroVideo className="-mt-2 w-[min(100vw,70rem,calc((var(--stage)-14rem)*1280/756))]" />
    </div>
  );
}

function ScenePage({ world, title, on, priority }: { world: World; title: string; on: boolean; priority?: boolean }) {
  return (
    <div className="absolute inset-0">
      <Image src={`/assets/scenes/${world.hero}.webp`} alt="" fill priority={priority} sizes="(min-width: 640px) 80rem, 90vw" className={cn("object-cover object-[30%_50%] transition-transform duration-[7000ms] ease-linear", on ? "scale-105" : "scale-100")} />
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[45%] bg-linear-to-t from-black/45 to-transparent" />

      {/* title, the way picture books set it */}
      <div className={cn("absolute inset-x-0 top-[6%] px-[6%] text-center transition-all delay-300 duration-700", on ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0")}>
        <p className="cover-kicker mx-auto w-fit text-[clamp(1rem,1.8vw,1.5rem)]" style={{ color: darkScene[world.hero] ? "#FFE7A3" : world.deep }}>
          حكايات جمّول
        </p>
        <h2 className="cover-title text-[clamp(2.4rem,6.4vw,6.2rem)]" style={{ color: darkScene[world.hero] ? "#FFFFFF" : world.deep }}>
          {title}
        </h2>
      </div>

      {/* the hero in the scene */}
      <div className={cn("absolute bottom-[7%] left-[4%] h-[58%] transition-all delay-150 duration-700 ease-[var(--ease-bounce)] sm:left-[8%] sm:h-[70%]", on ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0")}>
        <Character id={world.hero} decorative priority={priority} sizes="520px" className="!h-full !w-auto drop-shadow-[0_18px_18px_rgb(0_0_0/0.35)]" />
      </div>

      {/* a line and a door */}
      <div className={cn("absolute bottom-[14%] right-[7%] flex max-w-[min(28rem,50%)] flex-col items-end gap-3 text-end transition-all delay-500 duration-700 max-sm:inset-x-[6%] max-sm:max-w-none max-sm:items-center max-sm:text-center", on ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0")}>
        <p className="hidden rounded-2xl bg-white/90 px-4 py-2 text-base font-bold leading-relaxed text-navy shadow-soft sm:block sm:text-lg">{world.tagline}</p>
        <Link
          href={world.href}
          className="inline-flex min-h-14 items-center gap-3 rounded-full pe-6 ps-2 font-display text-lg font-bold text-white shadow-[0_5px_0_rgb(0_0_0/0.3)] transition-transform hover:-translate-y-0.5 active:translate-y-1"
          style={{ background: world.color }}
        >
          <span className="grid size-10 place-items-center rounded-full bg-white/25">
            <Glyph name="forward" size={20} />
          </span>
          ادخل عالم {world.name}
        </Link>
      </div>
    </div>
  );
}
