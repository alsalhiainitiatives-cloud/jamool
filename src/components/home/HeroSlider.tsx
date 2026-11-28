"use client";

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
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--px", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
        e.currentTarget.style.setProperty("--py", (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
      }}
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
      <nav aria-label="صفحات الكتاب" className="safe-b absolute inset-x-0 bottom-5 z-30 flex items-center justify-center gap-2 sm:gap-3">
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
      <h1 className="sr-only">جمّول: عالم صغير لمغامرات كبيرة</h1>
      <HeroVideo className="w-[min(100vw,78rem,calc((var(--stage)-8rem)*1280/756))]" />
    </div>
  );
}

/* Small shapes that float around each hero, in the hero's palette. */
const motifs: [number, number, number, "circle" | "ring" | "pill" | "star", number][] = [
  [10, 18, 22, "ring", 0], [86, 14, 14, "circle", 0.6], [92, 62, 26, "pill", 1.2], [6, 70, 16, "star", 1.8],
  [72, 84, 12, "circle", 2.4], [24, 88, 18, "ring", 3], [50, 8, 10, "star", 0.9], [80, 40, 10, "circle", 1.5],
];

/**
 * A calm, editorial hero page: a deep colour field, two soft discs of
 * light and a thin orbit ring behind the hero, a handful of quiet shapes
 * that drift with the pointer, and the door into the hero's world.
 * No busy scenery: the hero is the picture.
 */
function ScenePage({ world, on, priority }: { world: World; title?: string; on: boolean; priority?: boolean }) {
  return (
    <div className="hero-par absolute inset-0 overflow-hidden" style={{ background: `radial-gradient(90% 80% at 50% 45%, ${world.color} 0%, ${world.page} 68%)` }}>
      {/* soft discs + orbit */}
      <span aria-hidden className={cn("absolute left-1/2 top-[48%] aspect-square w-[min(118vw,calc(var(--stage)*1.05))] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-[1400ms] ease-[var(--ease-soft)]", on ? "scale-100 opacity-100" : "scale-75 opacity-0")} style={{ background: `radial-gradient(circle, ${world.light}33 0%, ${world.light}14 45%, transparent 70%)` }} />
      <span aria-hidden className={cn("absolute left-1/2 top-[50%] aspect-square w-[min(80vw,calc(var(--stage)*0.7))] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all delay-100 duration-[1200ms] ease-[var(--ease-soft)]", on ? "scale-100 opacity-100" : "scale-50 opacity-0")} style={{ background: world.light, opacity: on ? 0.22 : 0 }} />
      <span aria-hidden className={cn("absolute left-1/2 top-[50%] aspect-square w-[min(96vw,calc(var(--stage)*0.88))] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-white/25 transition-opacity duration-1000 motion-safe:animate-[spin_90s_linear_infinite]", on ? "opacity-100" : "opacity-0")} />

      {/* quiet floating shapes (parallax via --px/--py) */}
      {motifs.map(([x, y, size, kind, delay], k) => (
        <span
          key={k}
          aria-hidden
          className={cn("absolute transition-opacity duration-1000", on ? "opacity-100" : "opacity-0")}
          style={{ left: `${x}%`, top: `${y}%`, transform: `translate(calc(var(--px,0) * ${(k % 3) + 1} * 10px), calc(var(--py,0) * ${(k % 3) + 1} * 10px))`, transitionDelay: `${300 + k * 60}ms` }}
        >
          <span className="block animate-[hover-float_6s_ease-in-out_infinite]" style={{ animationDelay: `${delay}s` }}>
            {kind === "circle" ? <span className="block rounded-full" style={{ width: size, height: size, background: world.light }} /> : null}
            {kind === "ring" ? <span className="block rounded-full border-[3px]" style={{ width: size * 2, height: size * 2, borderColor: `${world.light}aa` }} /> : null}
            {kind === "pill" ? <span className="block rotate-[30deg] rounded-full" style={{ width: size * 2.2, height: size, background: `${world.light}cc` }} /> : null}
            {kind === "star" ? (
              <svg width={size * 1.8} height={size * 1.8} viewBox="0 0 24 24" fill="#FFF4DE">
                <path d="M12 1c.7 6.2 2.8 8.3 11 11-8.2 2.7-10.3 4.8-11 11-.7-6.2-2.8-8.3-11-11 8.2-2.7 10.3-4.8 11-11z" />
              </svg>
            ) : null}
          </span>
        </span>
      ))}

      {/* the hero, large and centred */}
      <div
        className={cn("absolute bottom-[12%] left-1/2 h-[66%] -translate-x-1/2 transition-all delay-150 duration-[900ms] ease-[var(--ease-bounce)] sm:h-[74%]", on ? "translate-y-0 scale-100 opacity-100" : "translate-y-12 scale-90 opacity-0")}
      >
        <span aria-hidden className="absolute -bottom-3 left-1/2 h-8 w-[70%] -translate-x-1/2 rounded-[50%] bg-black/25 blur-xl" />
        <Character id={world.hero} decorative priority={priority} sizes="620px" className="relative !h-full !w-auto drop-shadow-[0_24px_24px_rgb(0_0_0/0.25)]" />
      </div>

      {/* the door */}
      <div className={cn("absolute inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] flex justify-center transition-all delay-500 duration-700", on ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0")}>
        <Link
          href={world.href}
          className="group inline-flex min-h-14 items-center gap-3 rounded-full bg-white pe-7 ps-2 font-display text-lg font-bold shadow-[0_10px_30px_-10px_rgb(0_0_0/0.45)] transition-transform hover:-translate-y-0.5 active:translate-y-1"
          style={{ color: world.deep }}
        >
          <span className="grid size-10 place-items-center rounded-full text-white transition-transform group-hover:-translate-x-0.5" style={{ background: world.color }}>
            <Glyph name="forward" size={20} />
          </span>
          ادخل عالم {world.name}
        </Link>
      </div>
    </div>
  );
}
