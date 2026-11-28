"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/* ------------------------------------------------------------------ */
/* In view: fires once when the element scrolls into the viewport.     */
/* ------------------------------------------------------------------ */

export function useInView<T extends HTMLElement>(margin = "-12%") {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: `0px 0px ${margin} 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, seen] as const;
}

/* ------------------------------------------------------------------ */
/* Tilt: a card leans toward the pointer in 3D, with a moving glint.   */
/* ------------------------------------------------------------------ */

export function Tilt({ children, className, max = 14, glint = true, style }: { children: ReactNode; className?: string; max?: number; glint?: boolean; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const raf = useRef(0);

  function move(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty("--rx", `${(0.5 - y) * max}deg`);
      el.style.setProperty("--ry", `${(x - 0.5) * max}deg`);
      el.style.setProperty("--gx", `${x * 100}%`);
      el.style.setProperty("--gy", `${y * 100}%`);
      el.style.setProperty("--go", "1");
    });
  }
  function leave() {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(raf.current);
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--go", "0");
  }

  return (
    <div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className={cn("tilt relative", className)}
      style={{ transform: "perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))", transformStyle: "preserve-3d", ...style }}
    >
      {children}
      {glint ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300"
          style={{ opacity: "var(--go,0)", background: "radial-gradient(circle at var(--gx,50%) var(--gy,50%), rgb(255 255 255 / 0.45), transparent 45%)", mixBlendMode: "soft-light" }}
        />
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Burst: a ring of little stars that pops when the parent is hovered. */
/* ------------------------------------------------------------------ */

const burstColors = ["#FFC43D", "#FFFFFF", "#FF8FA3", "#7FD6C9", "#A99CE6"];

export function Burst({ className, count = 10 }: { className?: string; count?: number }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute left-1/2 top-1/2 z-30 motion-reduce:hidden", className)}>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        const d = 70 + (i % 3) * 26;
        return (
          <span
            key={i}
            className="burst-dot absolute block"
            style={
              {
                "--dx": `${Math.cos(a) * d}px`,
                "--dy": `${Math.sin(a) * d}px`,
                color: burstColors[i % burstColors.length],
                transitionDelay: `${(i % 4) * 25}ms`,
              } as CSSProperties
            }
          >
            <svg width={i % 2 ? 12 : 16} height={i % 2 ? 12 : 16} viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1c.7 6.2 2.8 8.3 11 11-8.2 2.7-10.3 4.8-11 11-.7-6.2-2.8-8.3-11-11 8.2-2.7 10.3-4.8 11-11z" />
            </svg>
          </span>
        );
      })}
    </span>
  );
}

/** Staggered entrance for a child when its section is in view. */
export const enter = (seen: boolean, i: number, from = "translate-y-10") =>
  ({
    className: cn("transition-[opacity,transform] duration-[900ms] ease-[var(--ease-bounce)]", seen ? "translate-x-0 translate-y-0 scale-100 opacity-100" : cn("opacity-0", from)),
    style: { transitionDelay: `${i * 110}ms` },
  }) as const;
