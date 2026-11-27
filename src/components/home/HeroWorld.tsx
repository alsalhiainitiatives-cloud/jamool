"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Character } from "@/components/brand/Character";
import { Sparkle } from "@/components/brand/Decor";
import { StoryCover } from "@/components/features/StoryCover";
import { Planet } from "@/components/surahs/Planet";
import { Glyph } from "@/components/ui/Glyph";
import { noorGalaxyById } from "@/data/noor";
import { storyBySlug } from "@/data/stories";
import type { World, WorldItem } from "@/data/worlds";
import { cn } from "@/lib/cn";

const icons: Record<World["icon"], React.ReactNode> = {
  book: <path d="M4 5.5C6.5 4 9.5 4 12 5.5V19c-2.5-1.5-5.5-1.5-8 0zM20 5.5C17.5 4 14.5 4 12 5.5V19c2.5-1.5 5.5-1.5 8 0z" />,
  puzzle: <path d="M10 4h4v3a2 2 0 1 0 0 4v-1h4v4h-3a2 2 0 1 0-4 0v3H7v-4H4v-4h3a2 2 0 1 1 3 0z" />,
  spark: <path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z" />,
  moon: <path d="M15 4a8 8 0 1 0 5 13A7 7 0 0 1 15 4z" />,
  brush: <path d="M19 4c-3.5 1.5-7.5 5.5-9 8.5l2.5 2.5c3-1.5 7-5.5 8.5-9zM9 14c-2.5 0-3.5 1.5-3.5 3.5 0 1-.5 1.5-1.5 2 3 .5 6.5-.5 6.5-3.5" />,
};

/**
 * One hero's world on the home page, in as few words as possible: a title
 * bubble, a row of things to open (the middle one large), a wooden rail
 * with the hero's face marking where you are, and the hero standing beside.
 */
export function HeroWorld({ world, flip, tone }: { world: World; flip?: boolean; tone: "page" | "deep" }) {
  const track = useRef<HTMLUListElement>(null);
  const cards = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(Math.min(1, world.items.length - 1));
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [grabbing, setGrabbing] = useState(false);

  const goTo = useCallback((k: number, smooth = true) => {
    const el = cards.current[k];
    const box = track.current;
    if (!el || !box) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const r = el.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    box.scrollBy({ left: r.left + r.width / 2 - (b.left + b.width / 2), behavior: smooth && !reduce ? "smooth" : "auto" });
  }, []);

  /* Start on the second item so there is something on both sides. */
  useEffect(() => {
    goTo(Math.min(1, world.items.length - 1), false);
  }, [goTo, world.items.length]);

  useEffect(() => {
    const box = track.current;
    if (!box) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const b = box.getBoundingClientRect();
      const cx = b.left + b.width / 2;
      let best = 0;
      let bestD = Infinity;
      cards.current.forEach((el, k) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - cx);
        if (d < bestD) {
          bestD = d;
          best = k;
        }
      });
      setActive(best);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    box.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      box.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  const n = world.items.length;
  const railAt = n > 1 ? 1 - active / (n - 1) : 0.5; // RTL: first item sits on the right

  return (
    <section aria-label={world.name} className="relative overflow-hidden py-14 transition-[background-color] duration-1000 sm:py-20" style={{ background: tone === "deep" ? "color-mix(in oklab, var(--page), #000 22%)" : "var(--page)" }}>
      <Sparkle size={18} className="absolute start-[8%] top-[16%] animate-twinkle text-cream/70" />
      <Sparkle size={12} className="absolute end-[30%] top-[10%] animate-twinkle text-saffron [animation-delay:1.2s]" />

      <div className="container-page relative">
        {/* title bubble */}
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-3">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl text-white shadow-[0_5px_0_rgb(0_0_0/0.2)]" style={{ background: world.color }}>
              <svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                {icons[world.icon]}
              </svg>
            </span>
            <h2 className="relative rounded-[1.6rem] bg-white px-6 py-2 text-3xl font-extrabold text-navy shadow-soft sm:px-10 sm:text-5xl">
              {world.title}
              <span aria-hidden className="absolute -bottom-2 start-12 size-5 rotate-45 bg-white" />
            </h2>
          </div>
          <p className="mt-5 text-lg text-ink-soft">{world.sub}</p>
        </div>

        <div className={cn("mt-8 grid items-end gap-6 lg:mt-10", flip ? "lg:grid-cols-[16rem_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1fr)_16rem]")}>
          {/* hero beside the row */}
          <div className={cn("relative hidden justify-center lg:flex", flip ? "lg:order-first" : "lg:order-last")}>
            <span aria-hidden className="absolute bottom-[4%] aspect-square w-[118%] rounded-full" style={{ background: `radial-gradient(circle, ${world.color}66 0%, ${world.color}10 60%, transparent 70%)` }} />
            <Character id={world.hero} decorative flip={flip} sizes="260px" className="relative !h-[22rem] !w-auto animate-float" />
          </div>

          <div className="min-w-0">
            {/* the row of things to open */}
            <ul
              ref={track}
              onPointerDown={(e) => {
                if (e.pointerType === "mouse" && track.current) drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false };
              }}
              onPointerMove={(e) => {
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
              }}
              onPointerUp={() => {
                const d = drag.current;
                drag.current = null;
                if (d?.moved) {
                  setGrabbing(false);
                  window.setTimeout(() => goTo(active), 20);
                }
              }}
              onClickCapture={(e) => grabbing && e.preventDefault()}
              className={cn(
                "flex items-end gap-4 overflow-x-auto px-[calc(50%-8.5rem)] pb-4 pt-2 [scrollbar-width:none] sm:gap-6 [&::-webkit-scrollbar]:hidden",
                grabbing ? "cursor-grabbing select-none snap-none" : "cursor-grab snap-x snap-mandatory",
              )}
            >
              {world.items.map((item, k) => (
                <li
                  key={item.title}
                  ref={(el) => {
                    cards.current[k] = el;
                  }}
                  className="shrink-0 snap-center"
                >
                  <Card item={item} world={world} on={k === active} onFocus={() => goTo(k)} />
                </li>
              ))}
            </ul>

            {/* wooden rail with the hero's face */}
            <div className="relative mx-auto mt-4 h-10 max-w-3xl">
              <span aria-hidden className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 rounded-full bg-[linear-gradient(#a8743f,#7a4f25)] shadow-[0_3px_0_rgb(0_0_0/0.25)]" />
              <span aria-hidden className="absolute inset-x-4 top-1/2 h-0 -translate-y-1/2 border-t-2 border-dashed border-[#f6d7a8]/60" />
              {world.items.map((it, k) => (
                <button
                  key={it.title}
                  type="button"
                  aria-label={it.title}
                  onClick={() => goTo(k)}
                  className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f6d7a8] ring-2 ring-[#7a4f25]"
                  style={{ left: `${n > 1 ? 4 + (1 - k / (n - 1)) * 92 : 50}%` }}
                />
              ))}
              <span
                aria-hidden
                className="absolute top-1/2 grid size-12 -translate-x-1/2 -translate-y-[62%] place-items-center overflow-hidden rounded-full ring-4 ring-white transition-[left] duration-500 ease-[var(--ease-bounce)]"
                style={{ left: `${4 + railAt * 92}%`, background: world.color }}
              >
                <Character id={world.hero} decorative sizes="48px" className="!h-[135%] !w-auto translate-y-[20%]" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Card({ item, world, on, onFocus }: { item: WorldItem; world: World; on: boolean; onFocus: () => void }) {
  return (
    <Link
      href={item.href}
      onFocus={onFocus}
      aria-label={item.title}
      className={cn(
        "group block origin-bottom overflow-hidden rounded-t-[999px] rounded-b-[1.6rem] bg-[color-mix(in_oklab,var(--page),#fff_10%)] shadow-[0_18px_30px_-16px_rgb(0_0_0/0.55)] ring-1 ring-white/10 transition-[transform,opacity,width] duration-500 ease-[var(--ease-soft)]",
        on ? "w-[17rem] sm:w-[19rem]" : "w-[13rem] opacity-80 sm:w-[14.5rem]",
      )}
    >
      <div className="relative aspect-[1/0.95] overflow-hidden rounded-t-[999px]">
        <Art art={item.art} />
      </div>
      <div className="flex flex-col items-center gap-1.5 px-4 pb-5 pt-3 text-center">
        <span className="rounded-full bg-white/90 px-3 py-0.5 text-xs font-bold text-navy">{item.tag}</span>
        <p className={cn("font-display font-extrabold text-cream", on ? "text-2xl" : "text-xl")}>{item.title}</p>
        {on ? (
          <span className="mt-1 inline-flex items-center gap-2 rounded-full bg-saffron px-5 py-2 font-display font-bold text-navy shadow-[0_4px_0_#d9942a]">
            <Glyph name="play" size={16} />
            افتح
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 font-display text-sm font-bold" style={{ color: world.light }}>
            افتح
            <Glyph name="forward" size={14} />
          </span>
        )}
      </div>
    </Link>
  );
}

function Art({ art }: { art: WorldItem["art"] }) {
  if (art.kind === "story") {
    const story = storyBySlug(art.slug);
    return story ? <StoryCover story={story} className="size-full" /> : null;
  }
  if (art.kind === "paint") {
    return (
      <div className="grid size-full place-items-center p-[12%]" style={{ background: art.bg }}>
        <Image src={`/assets/alphabet/${art.slug}.webp`} alt="" width={640} height={640} sizes="300px" className="h-full w-auto transition-transform duration-500 group-hover:scale-110" />
      </div>
    );
  }
  const g = noorGalaxyById[art.galaxy];
  return (
    <div className="grid size-full place-items-center bg-[radial-gradient(circle_at_50%_40%,#3b2fa8,#151340)]">
      <Planet look={g.look} glow className="w-[62%] transition-transform duration-700 group-hover:rotate-12" />
    </div>
  );
}
