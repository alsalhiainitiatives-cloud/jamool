"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { Character } from "@/components/brand/Character";
import { Glyph } from "@/components/ui/Glyph";
import type { CharacterId } from "@/lib/brand-assets";
import { cn } from "@/lib/cn";

export type ReelStop = { label: string; face?: CharacterId; color: string };

/**
 * The home page as a reel, the way short-video apps move: every section
 * fills the screen, one swipe or scroll snaps to the next, and the arriving
 * section zooms up into focus while the leaving one recedes (CSS
 * scroll-driven animation; browsers without it simply snap). A rail of
 * hero faces shows where you are and jumps anywhere.
 */
export function Reel({ stops, children }: { stops: ReelStop[]; children: ReactNode }) {
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const items = Children.toArray(children);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { threshold: 0.55 },
    );
    slides.current.forEach((s) => s && io.observe(s));
    return () => io.disconnect();
  }, [items.length]);

  /* Mouse and keyboard: one wheel tick or key press = one section.
     Sections taller than the screen scroll through first. Touch keeps
     the native snapping from CSS. */
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine) {
      // touch: native snapping, turned on only after images and fonts settle
      const on = () => document.documentElement.classList.add("reel-snap");
      if (document.readyState === "complete") window.setTimeout(on, 300);
      else window.addEventListener("load", () => window.setTimeout(on, 300), { once: true });
      return () => document.documentElement.classList.remove("reel-snap");
    }
    let lock = 0;
    const head = () => (window.innerWidth >= 1024 ? 80 : 72);
    const tops = () => slides.current.map((s) => (s ? s.getBoundingClientRect().top + window.scrollY - head() : 0));
    const go = (dir: 1 | -1) => {
      const now = performance.now();
      if (now < lock) return true;
      const y = window.scrollY;
      const vh = window.innerHeight - head();
      const ts = tops();
      // index of the slide currently filling the screen
      let i = 0;
      ts.forEach((t, k) => {
        if (t <= y + 4) i = k;
      });
      const el = slides.current[i];
      if (!el) return false;
      const bottom = ts[i] + el.offsetHeight;
      // still inside a tall slide: scroll through it a screen at a time
      if (dir === 1 && bottom - (y + vh) > 140) {
        window.scrollTo({ top: Math.min(bottom - vh, y + vh * 0.85), behavior: reduce ? "auto" : "smooth" });
        lock = now + 650;
        return true;
      }
      if (dir === -1 && y - ts[i] > 140) {
        window.scrollTo({ top: Math.max(ts[i], y - vh * 0.85), behavior: reduce ? "auto" : "smooth" });
        lock = now + 650;
        return true;
      }
      const target = i + dir;
      if (target < 0) return true;
      if (target >= ts.length) return false; // let the footer scroll normally
      window.scrollTo({ top: ts[target], behavior: reduce ? "auto" : "smooth" });
      lock = now + 900;
      return true;
    };
    const lastSlideBottom = () => {
      const last = slides.current[slides.current.length - 1];
      return last ? last.getBoundingClientRect().bottom : 0;
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 4 || e.ctrlKey) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      // below the reel (footer): scroll normally until we come back up into it
      if (lastSlideBottom() < window.innerHeight - 4 && dir === 1) return;
      if (lastSlideBottom() < window.innerHeight * 0.5 && dir === -1) return;
      if (go(dir)) e.preventDefault();
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.defaultPrevented || t.closest("input, textarea, select, [contenteditable], dialog[open]")) return;
      if (e.key === " " && t.closest("button, a[href], summary, video, audio")) return;
      const map: Record<string, 1 | -1> = { ArrowDown: 1, PageDown: 1, " ": 1, ArrowUp: -1, PageUp: -1 };
      const dir = map[e.key];
      if (!dir) return;
      if (lastSlideBottom() < window.innerHeight - 4 && dir === 1) return;
      if (go(dir)) e.preventDefault();
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const jump = (i: number) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    slides.current[i]?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className="reel-home">
      {items.map((child, i) => (
        <div
          key={i}
          data-i={i}
          ref={(el) => {
            slides.current[i] = el;
          }}
          className="reel-slide"
        >
          {child}
        </div>
      ))}

      <nav aria-label="أقسام الصفحة" className="fixed end-3 top-1/2 z-50 hidden -translate-y-1/2 lg:block">
        <ol className="flex flex-col items-center gap-2 rounded-full bg-black/15 p-1.5 backdrop-blur-md">
          {stops.map((s, i) => {
            const on = i === active;
            return (
              <li key={s.label} className="relative">
                <button
                  type="button"
                  onClick={() => jump(i)}
                  aria-label={s.label}
                  aria-current={on ? "true" : undefined}
                  className={cn(
                    "peer grid place-items-center overflow-hidden rounded-full ring-2 transition-all duration-500 ease-[var(--ease-bounce)]",
                    on ? "size-11 ring-white" : "size-7 opacity-60 ring-white/25 hover:size-9 hover:opacity-100",
                  )}
                  style={{ background: s.color }}
                >
                  {s.face ? <Character id={s.face} decorative sizes="44px" className="!h-[135%] !w-auto translate-y-[20%]" /> : <Glyph name="sparkle" size={14} className="text-white" />}
                </button>
                <span className="pointer-events-none absolute end-full top-1/2 me-3 -translate-y-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1 text-sm font-bold text-navy opacity-0 shadow-soft transition-opacity peer-hover:opacity-100">
                  {s.label}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
