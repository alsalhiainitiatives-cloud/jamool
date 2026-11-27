"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Character } from "@/components/brand/Character";
import { Sparkle } from "@/components/brand/Decor";
import { Glyph } from "@/components/ui/Glyph";
import { characterById } from "@/data/characters";
import { worlds } from "@/data/worlds";
import { cn } from "@/lib/cn";
import { BookCover } from "./BookCover";
import { HeroVideo } from "./HeroVideo";

const DURATION = 7000;
const COUNT = worlds.length + 1; // the video slide, then one book per hero

const stars: [number, number, number, number][] = [
  [5, 14, 20, 0], [14, 46, 12, 1.1], [22, 8, 14, 2.3], [78, 26, 12, 1.7], [86, 9, 18, 2.9], [93, 44, 12, 0.3], [9, 74, 10, 1.4], [91, 72, 14, 0.9],
];

/**
 * The home hero: the five friends' clip first, then one luxury picture-book
 * cover per hero, each with a single line and a door into that hero's world.
 * Autoplays (pauses on hover, focus or a hidden tab), swipes, and uses the
 * heroes' faces as its dots.
 */
export function HeroSlider() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [calm, setCalm] = useState(false);
  const start = useRef<number | null>(null);
  const touch = useRef<number | null>(null);

  const go = useCallback((k: number) => setI(((k % COUNT) + COUNT) % COUNT), []);

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setCalm(m.matches);
    const vis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, []);

  useEffect(() => {
    if (paused || calm) return;
    const t = window.setTimeout(() => go(i + 1), i === 0 ? DURATION + 2000 : DURATION);
    return () => window.clearTimeout(t);
  }, [i, paused, calm, go]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="أبطال جمّول"
      className="stage-h relative isolate flex flex-col overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={(e) => {
        touch.current = e.clientX;
        start.current = e.clientY;
      }}
      onPointerUp={(e) => {
        if (touch.current === null) return;
        const dx = e.clientX - touch.current;
        const dy = Math.abs(e.clientY - (start.current ?? e.clientY));
        touch.current = null;
        if (Math.abs(dx) > 60 && Math.abs(dx) > dy) go(dx > 0 ? i + 1 : i - 1); // RTL: swipe right shows the next slide
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(i + 1);
        if (e.key === "ArrowRight") go(i - 1);
      }}
    >
      {/* soft colour wash of the current hero */}
      <div aria-hidden className="absolute inset-0 -z-10">
        {worlds.map((w, k) => (
          <div
            key={w.hero}
            className="absolute inset-0 transition-opacity duration-1000"
            style={{ opacity: i === k + 1 ? 1 : 0, background: `radial-gradient(70% 70% at 30% 55%, ${w.color}55 0%, transparent 70%)` }}
          />
        ))}
        {stars.map(([x, y, size, delay], k) => (
          <span key={k} className="absolute animate-twinkle text-cream/80" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${delay}s` }}>
            <Sparkle size={size} />
          </span>
        ))}
      </div>

      {/* slides */}
      <div className="relative flex-1">
        {/* 0: the friends' clip */}
        <Slide active={i === 0} label="جمّول وأصدقاؤه">
          <div className="flex h-full flex-col items-center justify-center pt-6 text-center">
            <h1 className="text-[2.6rem] font-extrabold leading-[1.1] sm:text-6xl lg:text-7xl">
              عالم صغير…{" "}
              <span className="relative inline-block whitespace-nowrap text-saffron">
                لمغامرات كبيرة!
                <svg aria-hidden viewBox="0 0 200 18" preserveAspectRatio="none" className="absolute -bottom-2 start-0 h-3 w-full text-coral">
                  <path d="M4 12C40 2 80 16 114 8s58-4 82 2" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <HeroVideo className="mt-2 w-[min(100vw,64rem,calc((var(--stage)-15rem)*1280/756))]" />
          </div>
        </Slide>

        {/* 1..5: one book per hero */}
        {worlds.map((w, k) => {
          const c = characterById[w.hero];
          const on = i === k + 1;
          return (
            <Slide key={w.hero} active={on} label={w.name}>
              <div className="container-page grid h-full items-center gap-4 pt-6 lg:grid-cols-[1fr_auto] lg:gap-16">
                <div className={cn("order-2 text-center transition-all delay-200 duration-700 lg:order-1 lg:text-start", on ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0")}>
                  <p className="font-display text-lg font-bold" style={{ color: w.light }}>
                    {c.kind}
                  </p>
                  <h2 className="text-5xl font-extrabold sm:text-6xl lg:text-8xl" style={{ textShadow: `0 6px 0 ${w.deep}` }}>
                    {w.name}
                  </h2>
                  <p className="mx-auto mt-4 max-w-md text-lg text-ink-soft sm:text-xl lg:mx-0">{w.tagline}</p>
                  <Link
                    href={w.href}
                    className="mt-6 inline-flex min-h-14 items-center gap-3 rounded-full pe-6 ps-2 font-display text-lg font-bold text-white shadow-[0_5px_0_rgb(0_0_0/0.25)] transition-transform hover:-translate-y-0.5 active:translate-y-1"
                    style={{ background: w.color }}
                  >
                    <span className="grid size-10 place-items-center rounded-full bg-white/25">
                      <Glyph name="forward" size={20} />
                    </span>
                    ادخل عالم {w.name}
                  </Link>
                </div>
                <div className="order-1 flex justify-center lg:order-2" style={{ perspective: "1600px" }}>
                  <div
                    className="w-[min(70vw,calc((var(--stage)-16rem)*0.75),26rem)] transition-all duration-[900ms] ease-[var(--ease-soft)]"
                    style={{ transform: on ? "rotateY(-8deg) rotateX(2deg)" : "rotateY(-60deg) translateX(-12%) scale(0.85)", opacity: on ? 1 : 0, transformStyle: "preserve-3d" }}
                  >
                    <BookCover world={w} kind={c.kind} priority={k === 0} className="w-full animate-[float_7s_ease-in-out_infinite]" />
                  </div>
                </div>
              </div>
            </Slide>
          );
        })}
      </div>

      {/* faces as dots, with a progress ring on the current one */}
      <nav aria-label="الشرائح" className="safe-b relative z-10 flex items-center justify-center gap-2 pb-2 sm:gap-3">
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
              className={cn("relative grid size-11 place-items-center overflow-hidden rounded-full ring-2 transition-all duration-300 sm:size-14", on ? "scale-110 ring-saffron" : "opacity-70 ring-white/30 hover:opacity-100")}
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

function Slide({ active, label, children }: { active: boolean; label: string; children: React.ReactNode }) {
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={label}
      aria-hidden={!active}
      inert={!active}
      className={cn("absolute inset-0 transition-opacity duration-700", active ? "z-10 opacity-100" : "pointer-events-none opacity-0")}
    >
      {children}
    </div>
  );
}
