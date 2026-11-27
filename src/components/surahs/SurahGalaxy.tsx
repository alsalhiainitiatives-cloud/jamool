"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Glyph } from "@/components/ui/Glyph";
import { journey, planetLooks, solarSystems, surahBySlug, surahProgressId, toIndic, type SolarSystem } from "@/data/surahs";
import { cn } from "@/lib/cn";
import { useProgress } from "@/lib/progress";
import { Planet } from "./Planet";
import { SpaceBackdrop } from "./SpaceBackdrop";
import { Gem, StatChip } from "./Hud";

/* Where the four planets sit on each orbit (degrees, 0 = east, clockwise). */
const angles = [-58, 22, 128, 208];
const ORBIT = 40; // orbit radius, % of the stage

type Status = "memorised" | "repeated" | "read" | "new";

/**
 * The short-surahs map: three solar systems side by side. Each surah is a
 * planet on its system's orbit; tapping one lands on that surah.
 */
export function SurahGalaxy() {
  const p = useProgress();
  const statusOf = useCallback(
    (slug: string): Status =>
      p.has(surahProgressId.memorised(slug)) ? "memorised" : p.has(surahProgressId.repeat(slug)) ? "repeated" : p.has(surahProgressId.read(slug)) ? "read" : "new",
    [p],
  );
  const memorised = journey.filter((s) => statusOf(s.slug) === "memorised").length;
  const stars = ["tilawa:", "tardeed:", "hifz:"].reduce((n, pre) => n + p.ids.filter((id) => id.startsWith(pre)).reduce((a, id) => a + p.done[id], 0), 0);
  const nextUp = journey.find((s) => statusOf(s.slug) !== "memorised") ?? null;

  const track = useRef<HTMLDivElement>(null);
  const slides = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);

  const goTo = useCallback((i: number, smooth = true) => {
    const el = slides.current[i];
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ inline: "center", block: "nearest", behavior: smooth && !reduce ? "smooth" : "auto" });
  }, []);

  /* Follow the slide in view so the tabs and arrows stay in sync. */
  useEffect(() => {
    const box = track.current;
    if (!box) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { root: box, threshold: 0.6 },
    );
    slides.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  /* Open on the system holding the child's next surah. */
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || !nextUp || p.ids.length === 0) return;
    opened.current = true;
    const i = solarSystems.findIndex((s) => s.slugs.includes(nextUp.slug));
    if (i > 0) goTo(i, false);
  }, [nextUp, p.ids.length, goTo]);

  return (
    <section aria-label="خريطة قصار السور" className="relative overflow-hidden rounded-xl bg-navy-deep shadow-lift ring-4 ring-white/10 sm:rounded-2xl">
      <SpaceBackdrop />

      <div className="relative">
        {/* HUD */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-5 sm:px-8 sm:pt-7">
          <h2 className="font-display text-2xl font-bold text-cream sm:text-3xl">ردّد الآيات واحفظ معي</h2>
          <div className="flex items-center gap-2">
            <StatChip label="نجومك" value={stars} icon={<Glyph name="star" size={26} className="text-saffron drop-shadow-[0_2px_0_#c98a12]" />} />
            <StatChip label={`سور حفظتها من ${toIndic(journey.length)}`} value={memorised} icon={<Gem size={26} />} />
          </div>
        </div>

        {/* System tabs */}
        <div role="tablist" aria-label="المجرّات" className="mx-4 mt-5 flex w-fit max-w-[calc(100%-2rem)] gap-1 overflow-x-auto rounded-full bg-white/95 p-1.5 shadow-soft sm:mx-8">
          {solarSystems.map((sys, i) => (
            <button
              key={sys.id}
              role="tab"
              type="button"
              aria-selected={active === i}
              onClick={() => goTo(i)}
              className={cn(
                "min-h-10 shrink-0 rounded-full px-4 font-display text-sm font-bold transition-colors sm:px-5 sm:text-base",
                active === i ? "bg-[#5b4ae6] text-white shadow-[0_3px_0_#3a2caa]" : "text-navy hover:bg-navy/8",
              )}
            >
              {sys.name}
            </button>
          ))}
        </div>

        {/* Carousel of solar systems */}
        <div className="relative">
          <div
            ref={track}
            className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {solarSystems.map((sys, i) => (
              <article
                key={sys.id}
                ref={(el) => {
                  slides.current[i] = el;
                }}
                data-index={i}
                aria-label={sys.name}
                className="w-full shrink-0 snap-center px-2 pb-24 pt-2 sm:pb-36"
              >
                <SolarSystemView sys={sys} statusOf={statusOf} nextSlug={nextUp?.slug} />
              </article>
            ))}
          </div>

          <ArrowButton side="start" label="المجرّة السابقة" disabled={active === 0} onClick={() => goTo(active - 1)} />
          <ArrowButton side="end" label="المجرّة التالية" disabled={active === solarSystems.length - 1} onClick={() => goTo(active + 1)} />
        </div>

        {/* Continue */}
        <div className="absolute inset-x-0 bottom-4 flex flex-wrap items-center justify-center gap-3 px-4 sm:bottom-8">
          {nextUp ? (
            <Link
              href={`/surahs/${nextUp.slug}`}
              className="inline-flex min-h-14 items-center gap-3 rounded-full bg-saffron pe-3 ps-6 font-display text-lg font-bold text-navy shadow-[0_5px_0_#d9942a] transition-transform hover:-translate-y-0.5 active:translate-y-[3px]"
            >
              {p.ids.some((id) => /^(tilawa|tardeed|hifz):/.test(id)) ? "تابع رحلتك" : "ابدأ الرحلة"}: سورة {nextUp.name}
              <span className="grid size-9 place-items-center rounded-full bg-navy text-saffron">
                <Glyph name="forward" size={18} />
              </span>
            </Link>
          ) : (
            <p className="rounded-full bg-white/95 px-6 py-3 font-display text-lg font-bold text-navy">ما شاء الله! حفظت كل السور 🌟</p>
          )}
        </div>
      </div>
    </section>
  );
}

function SolarSystemView({ sys, statusOf, nextSlug }: { sys: SolarSystem; statusOf: (slug: string) => Status; nextSlug?: string }) {
  return (
    <div className="mx-auto w-full max-w-[36rem]">
      <p className="text-center text-sm text-[#c9c6f5] sm:text-base">{sys.tagline}</p>
      <div className="relative mx-auto aspect-square w-full">
        {/* Orbit */}
        <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 size-full">
          <circle cx="50" cy="50" r={ORBIT} fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="0.35" />
          <circle cx="50" cy="50" r={ORBIT - 13} fill="none" stroke="#fff" strokeOpacity="0.1" strokeWidth="0.3" strokeDasharray="1 2" />
          <g className="origin-center animate-[spin_60s_linear_infinite] motion-reduce:animate-none">
            <circle cx={50 + ORBIT} cy="50" r="0.9" fill="#FFC43D" />
            <circle cx={50 - ORBIT} cy="50" r="0.6" fill="#fff" opacity="0.7" />
          </g>
        </svg>

        {/* Sun */}
        <div className="absolute left-1/2 top-1/2 w-[38%] -translate-x-1/2 -translate-y-1/2">
          <Planet look={sys.sun} glow className="w-full" />
          <p className="absolute inset-x-0 top-full -mt-[8%] text-center font-display text-sm font-bold text-cream sm:text-lg">{sys.name}</p>
        </div>

        {/* Planets */}
        {sys.slugs.map((slug, i) => {
          const surah = surahBySlug(slug)!;
          const a = (angles[i] * Math.PI) / 180;
          const status = statusOf(slug);
          const isNext = slug === nextSlug;
          return (
            <Link
              key={slug}
              href={`/surahs/${slug}`}
              aria-label={`سورة ${surah.name}، ${toIndic(surah.ayahs.length)} آيات${status === "memorised" ? "، حفظتها" : isNext ? "، التالية في رحلتك" : ""}`}
              className="group absolute flex w-[23%] -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-full focus-visible:outline-offset-8"
              style={{ left: `${50 + ORBIT * Math.cos(a)}%`, top: `${50 + ORBIT * Math.sin(a)}%` }}
            >
              <span className="relative block w-full transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:scale-110 group-active:scale-95">
                {isNext ? (
                  <span aria-hidden className="absolute inset-[12%] rounded-full ring-4 ring-saffron/80 motion-safe:animate-ping" />
                ) : null}
                <Planet look={planetLooks[slug]} className={cn("w-full", status === "new" && !isNext && "opacity-90")} />
                <StatusBadge status={status} />
              </span>
              <span
                className={cn(
                  "-mt-[14%] whitespace-nowrap rounded-full px-2.5 py-0.5 font-display text-xs font-bold shadow-sticker sm:px-3.5 sm:text-base",
                  isNext ? "bg-saffron text-navy" : "bg-white text-navy",
                )}
              >
                {surah.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: Status }) {
  if (status === "new") return null;
  const map = {
    memorised: { el: <Gem size={16} />, bg: "bg-white" },
    repeated: { el: <Glyph name="star" size={15} className="text-saffron" />, bg: "bg-navy" },
    read: { el: <Glyph name="check" size={14} className="text-white" />, bg: "bg-teal" },
  }[status];
  return (
    <span aria-hidden className={cn("absolute end-[6%] top-[8%] grid size-7 place-items-center rounded-full shadow-sticker ring-2 ring-white sm:size-8", map.bg)}>
      {map.el}
    </span>
  );
}

function ArrowButton({ side, label, disabled, onClick }: { side: "start" | "end"; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "absolute top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-[#dff1ff] text-[#5b4ae6] shadow-[0_4px_0_#9cc3e6] transition-[transform,opacity] hover:scale-105 active:translate-y-[calc(-50%+3px)] disabled:pointer-events-none disabled:opacity-0 sm:grid sm:size-14",
        side === "start" ? "start-2 sm:start-5" : "end-2 sm:end-5",
      )}
    >
      <Glyph name={side === "start" ? "back" : "forward"} size={26} />
    </button>
  );
}
