"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { WorldIcon as Glyph } from "@/components/ui/WorldIcon";
import type { PlanetLook } from "@/data/surahs";
import { cn } from "@/lib/cn";
import { Gem } from "./Hud";
import { Planet } from "./Planet";
import { SpaceBackdrop } from "./SpaceBackdrop";
import { BackPill } from "./SpaceStage";

export type BodyStatus = "gem" | "star" | "check" | "new";

export type OrbitBody = {
  key: string;
  href: string;
  /** Name pill under the planet (surahs). */
  label?: string;
  /** Big character painted on the planet (letters, numbers). */
  glyph?: string;
  look: PlanetLook;
  status: BodyStatus;
  ariaLabel: string;
};

export type OrbitSystem = { id: string; name: string; tagline: string; sun: PlanetLook; bodies: OrbitBody[] };

const ORBIT = 40; // orbit radius, % of the stage

/** Planet width (% of stage) so that n planets fit around one orbit. */
const sizeFor = (n: number) => (n <= 4 ? 23 : n <= 5 ? 20 : 16.5);
/** Evenly spread angles with a playful tilt (degrees, clockwise from east). */
const anglesFor = (n: number) => (n === 4 ? [-58, 22, 128, 208] : Array.from({ length: n }, (_, i) => -90 + (360 / n) * i + (i % 2 ? 8 : -4)));

/**
 * Solar systems strung on a thread of stars, like beads on a necklace.
 * Drag (or swipe) the necklace to bring the next system into view; the
 * system holding the child's next planet opens first. Very little text:
 * the planets, names and a glowing "next" ring do the talking.
 */
export function OrbitGalaxy({
  label,
  stats,
  systems,
  nextKey,
  cta,
  back,
  info,
}: {
  label: string;
  back?: { href: string; label: string };
  info?: ReactNode;
  title?: string;
  stats?: ReactNode;
  systems: OrbitSystem[];
  nextKey?: string | null;
  cta?: { href: string; text: string } | null;
  doneMessage?: string;
}) {
  const slides = useRef<(HTMLElement | null)[]>([]);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [grabbing, setGrabbing] = useState(false);

  const goTo = useCallback((i: number, smooth = true) => {
    const el = slides.current[i];
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ inline: "center", block: "nearest", behavior: smooth && !reduce ? "smooth" : "auto" });
  }, []);

  /* The bead nearest the middle of the screen is the active one. */
  useEffect(() => {
    const box = track.current;
    if (!box) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const r = box.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      let best = 0;
      let bestD = Infinity;
      slides.current.forEach((el, i) => {
        if (!el) return;
        const b = el.getBoundingClientRect();
        const d = Math.abs(b.left + b.width / 2 - cx);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      setActive(best);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    box.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      box.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || !nextKey) return;
    const i = systems.findIndex((s) => s.bodies.some((b) => b.key === nextKey));
    if (i <= 0) return;
    opened.current = true;
    goTo(i, false);
  }, [nextKey, systems, goTo]);

  /* Mouse drag-to-pull (touch already scrolls natively). */
  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || !track.current) return;
    drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false };
  }
  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    const box = track.current;
    if (!d || !box) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      setGrabbing(true);
      box.setPointerCapture(e.pointerId);
    }
    if (d.moved) box.scrollLeft = d.left - dx;
  }
  function onPointerUp() {
    const d = drag.current;
    drag.current = null;
    if (d?.moved && track.current) {
      setGrabbing(false);
      // settle on the bead closest to the centre
      const mid = track.current.getBoundingClientRect();
      const cx = mid.left + mid.width / 2;
      let best = 0;
      let bestD = Infinity;
      slides.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dd = Math.abs(r.left + r.width / 2 - cx);
        if (dd < bestD) {
          bestD = dd;
          best = i;
        }
      });
      window.setTimeout(() => goTo(best), 20);
    }
  }

  return (
    <section aria-label={label} className="stage-h relative isolate flex flex-col overflow-hidden bg-navy-deep">
      <SpaceBackdrop moon={false} />

      {/* top bar: back (start) and counters (end) */}
      <div className="safe-x relative z-10 flex items-center justify-between gap-3 pt-4 sm:pt-6">
        {back ? <BackPill {...back} /> : <span />}
        {stats ? <div className="flex gap-2">{stats}</div> : null}
      </div>

      {/* the necklace */}
      <div
        ref={track}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClickCapture={(e) => {
          if (grabbing) e.preventDefault();
        }}
        className={cn(
          "necklace relative flex flex-1 items-center overflow-x-auto overscroll-x-contain py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          grabbing ? "cursor-grabbing select-none snap-none" : "cursor-grab snap-x snap-mandatory",
        )}
      >
        <span aria-hidden className="w-[calc((100%-var(--slide))/2)] shrink-0" />
        {systems.map((sys, i) => (
          <article
            key={sys.id}
            ref={(el) => {
              slides.current[i] = el;
            }}
            data-index={i}
            aria-label={sys.name}
            className="relative w-[var(--slide)] shrink-0 snap-center"
          >
            <div className="relative">
              <Thread first={i === 0} last={i === systems.length - 1} />
              <div className={cn("relative transition-opacity duration-500", i === active ? "opacity-100" : "opacity-55")}>
                <SystemView sys={sys} nextKey={nextKey} />
              </div>
            </div>
          </article>
        ))}
        <span aria-hidden className="w-[calc((100%-var(--slide))/2)] shrink-0" />
      </div>

      {/* bottom: bead pager, play, info */}
      <div className="safe-x safe-b relative z-10 flex flex-col items-center gap-3">
        <div className="flex justify-center gap-2" aria-hidden>
          {systems.map((s, i) => (
            <button key={s.id} type="button" tabIndex={-1} onClick={() => goTo(i)} className={cn("h-2.5 rounded-full transition-all", i === active ? "w-7 bg-saffron" : "w-2.5 bg-white/30")} />
          ))}
        </div>
        {cta ? (
          <Link
            href={cta.href}
            className="inline-flex min-h-14 items-center gap-3 rounded-full bg-saffron pe-5 ps-2 font-display text-lg font-bold text-navy shadow-[0_5px_0_#d9942a] transition-transform hover:-translate-y-0.5 active:translate-y-[3px]"
          >
            <span className="grid size-11 place-items-center rounded-full bg-navy text-saffron">
              <Glyph name="play" size={20} />
            </span>
            {cta.text}
          </Link>
        ) : (
          <span className="text-5xl" role="img" aria-label="أنهيت كل الكواكب">🌟</span>
        )}
        {info ? <div className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] end-[max(1rem,env(safe-area-inset-left))]">{info}</div> : null}
      </div>
    </section>
  );
}

/* The system square is 86% of the slide, so its orbit ring (radius 40% of
   the square) ends 15.6% in from each slide edge. */
const RING_EDGE = 50 - 0.86 * ORBIT;

/**
 * The necklace between two systems: a dashed wave that leaves one orbit
 * ring and reaches the next only through the empty space between them,
 * never across a system. Each slide draws its own half; halves meet at the
 * slide edge at mid-height, so the thread is continuous.
 */
function Thread({ first, last }: { first: boolean; last: boolean }) {
  /* In RTL the first slide sits on the right, so it only needs its left half. */
  const right = first ? "" : `M 100 50 C ${100 - RING_EDGE * 0.35} 38, ${100 - RING_EDGE * 0.7} 40, ${100 - RING_EDGE} 50`;
  const left = last ? "" : `M ${RING_EDGE} 50 C ${RING_EDGE * 0.7} 60, ${RING_EDGE * 0.35} 62, 0 50`;
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full">
      {[right, left].filter(Boolean).map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke="#fff"
          strokeOpacity="0.75"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="7 8"
          vectorEffect="non-scaling-stroke"
          className="animate-[dashflow_1.6s_linear_infinite] motion-reduce:animate-none"
        />
      ))}
    </svg>
  );
}

function SystemView({ sys, nextKey }: { sys: OrbitSystem; nextKey?: string | null }) {
  const n = sys.bodies.length;
  const size = sizeFor(n);
  const angles = anglesFor(n);
  return (
    <div className="mx-auto w-[86%]">
      <div className="relative mx-auto aspect-square w-full">
        <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 size-full">
          <circle cx="50" cy="50" r={ORBIT} fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="0.35" />
          <circle cx="50" cy="50" r={ORBIT - 13} fill="none" stroke="#fff" strokeOpacity="0.1" strokeWidth="0.3" strokeDasharray="1 2" />
          <g className="origin-center animate-[spin_60s_linear_infinite] motion-reduce:animate-none">
            <circle cx={50 + ORBIT} cy="50" r="0.9" fill="#FFC43D" />
            <circle cx={50 - ORBIT} cy="50" r="0.6" fill="#fff" opacity="0.7" />
          </g>
        </svg>

        <div className="absolute left-1/2 top-1/2 w-[36%] -translate-x-1/2 -translate-y-1/2">
          <Planet look={sys.sun} glow className="w-full" />
          <p className="absolute inset-x-0 top-full -mt-[8%] text-center font-display text-sm font-bold text-cream sm:text-lg">{sys.name}</p>
        </div>

        {sys.bodies.map((b, i) => {
          const a = (angles[i] * Math.PI) / 180;
          const isNext = b.key === nextKey;
          return (
            <Link
              key={b.key}
              href={b.href}
              aria-label={b.ariaLabel + (isNext ? "، التالي في رحلتك" : "")}
              className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-full focus-visible:outline-offset-8"
              style={{ left: `${50 + ORBIT * Math.cos(a)}%`, top: `${50 + ORBIT * Math.sin(a)}%`, width: `${size}%` }}
            >
              <span className="@container relative block w-full transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:scale-110 group-active:scale-95">
                {isNext ? <span aria-hidden className="absolute inset-[12%] rounded-full ring-4 ring-saffron/80 motion-safe:animate-ping" /> : null}
                <Planet look={b.look} className="w-full" />
                {b.glyph ? (
                  <span aria-hidden className="absolute inset-0 grid place-items-center pb-[4%] font-display text-[34cqw] font-extrabold leading-none text-white [text-shadow:0_3px_0_rgb(0_0_0/0.25)]">
                    {b.glyph}
                  </span>
                ) : null}
                <StatusBadge status={b.status} />
              </span>
              {b.label ? (
                <span
                  className={cn(
                    "-mt-[14%] whitespace-nowrap rounded-full px-2.5 py-0.5 font-display text-xs font-bold shadow-sticker sm:px-3.5 sm:text-base",
                    isNext ? "bg-saffron text-navy" : "bg-white text-navy",
                  )}
                >
                  {b.label}
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: BodyStatus }) {
  if (status === "new") return null;
  const map = {
    gem: { el: <Gem size={16} />, bg: "bg-white" },
    star: { el: <Glyph name="star" size={15} className="text-saffron" />, bg: "bg-navy" },
    check: { el: <Glyph name="check" size={14} className="text-white" />, bg: "bg-teal" },
  }[status];
  return (
    <span aria-hidden className={cn("absolute end-[4%] top-[6%] grid size-6 place-items-center rounded-full shadow-sticker ring-2 ring-white sm:size-8", map.bg)}>
      {map.el}
    </span>
  );
}
