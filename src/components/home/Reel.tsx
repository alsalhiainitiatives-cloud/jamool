"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { Character } from "@/components/brand/Character";
import { Glyph } from "@/components/ui/Glyph";
import type { CharacterId } from "@/lib/brand-assets";
import { cn } from "@/lib/cn";

export type ReelStop = { label: string; face?: CharacterId; color: string };

/**
 * The home page as a reel of cards. Each section sticks in place while the
 * next one slides up over it; the one underneath sinks back (smaller,
 * dimmer, rounded corners) like a card being covered by the next. A column
 * of faces at the side shows where you are and jumps to any section.
 * Sections taller than the screen are pinned by their bottom edge so all of
 * their content is still seen. Reduced motion: plain scrolling.
 */
export function Reel({ stops, children }: { stops: ReelStop[]; children: ReactNode }) {
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const inners = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [calm, setCalm] = useState(false);
  const items = Children.toArray(children);

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setCalm(m.matches);
    if (m.matches) return;

    let raf = 0;
    const header = () => (window.innerWidth >= 1024 ? 80 : 72);

    /* Pin each panel so it never hides its own bottom: top = min(header, viewport - height). */
    const pin = () => {
      const vh = window.innerHeight;
      panels.current.forEach((p) => {
        if (!p) return;
        p.style.top = `${Math.min(header(), vh - p.offsetHeight)}px`;
      });
    };

    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      let current = 0;
      panels.current.forEach((p, i) => {
        const inner = inners.current[i];
        const next = panels.current[i + 1];
        if (!p || !inner) return;
        const top = p.getBoundingClientRect().top;
        if (top < vh * 0.55) current = i;
        // how far the next card has covered this one (0..1)
        let c = 0;
        if (next) {
          const nt = next.getBoundingClientRect().top;
          c = Math.min(1, Math.max(0, 1 - (nt - header()) / (vh - header())));
        }
        inner.style.setProperty("--c", c.toFixed(3));
      });
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onResize = () => {
      pin();
      onScroll();
    };

    pin();
    frame();
    const ro = new ResizeObserver(onResize);
    panels.current.forEach((p) => p && ro.observe(p));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [items.length]);

  const jump = (i: number) => {
    const p = panels.current[i];
    if (!p) return;
    const y = i === 0 ? 0 : p.offsetTop - (window.innerWidth >= 1024 ? 80 : 72) + 2;
    window.scrollTo({ top: y, behavior: calm ? "auto" : "smooth" });
  };

  return (
    <div className="relative">
      {items.map((child, i) => (
        <div
          key={i}
          ref={(el) => {
            panels.current[i] = el;
          }}
          className={cn(!calm && "sticky")}
          style={{ zIndex: i + 1 }}
        >
          <div
            ref={(el) => {
              inners.current[i] = el;
            }}
            className={cn("reel-card relative overflow-hidden bg-[var(--page)] transition-colors duration-1000", i > 0 && "reel-edge")}
          >
            {child}
            {/* the shade that falls on a card as the next one covers it */}
            <span aria-hidden className="pointer-events-none absolute inset-0 z-40 bg-black" style={{ opacity: "calc(var(--c, 0) * 0.45)" }} />
          </div>
        </div>
      ))}

      {/* the face rail */}
      <nav aria-label="أقسام الصفحة" className="pointer-events-none fixed end-3 top-1/2 z-50 hidden -translate-y-1/2 lg:block">
        <ol className="pointer-events-auto flex flex-col items-center gap-2 rounded-full bg-black/20 p-1.5 backdrop-blur-md">
          {stops.map((s, i) => {
            const on = i === active;
            return (
              <li key={s.label}>
                <button
                  type="button"
                  onClick={() => jump(i)}
                  aria-label={s.label}
                  aria-current={on ? "true" : undefined}
                  className={cn(
                    "group relative grid place-items-center overflow-hidden rounded-full ring-2 transition-all duration-500 ease-[var(--ease-bounce)]",
                    on ? "size-12 ring-white" : "size-8 opacity-70 ring-white/30 hover:size-10 hover:opacity-100",
                  )}
                  style={{ background: s.color }}
                >
                  {s.face ? <Character id={s.face} decorative sizes="48px" className="!h-[135%] !w-auto translate-y-[20%]" /> : <Glyph name="sparkle" size={16} className="text-white" />}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
