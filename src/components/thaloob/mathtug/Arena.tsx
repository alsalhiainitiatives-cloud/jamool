"use client";

/* eslint-disable @next/next/no-img-element -- layered character sprites positioned every frame */
import { useEffect, useRef } from "react";
import type { Side } from "@/lib/math-tug/match";
import { cn } from "@/lib/cn";

export const ART = "/assets/thaloob/mathtug";
export type Pose = "ready" | "pull" | "win";

/** Each team: two kids, back one first. Hand height is where the fists are in the sprite (fraction of its height from the top). */
const KIDS: Record<Side, { id: string; x: number; hand: number }[]> = {
  blue: [
    { id: "blue-boy", x: 16, hand: 0.51 },
    { id: "blue-girl", x: 30, hand: 0.51 },
  ],
  red: [
    { id: "red-girl", x: 70, hand: 0.51 },
    { id: "red-boy", x: 84, hand: 0.51 },
  ],
};

/** Ground line and kid height, as % of the arena box. */
const GROUND = 90;
const KID_H = 50;
/** How far (in % of the width) the rope travels from the centre to a win. */
const RUN = 15;

type Props = {
  /** Authoritative rope position, −1 (blue wins) … +1 (red wins). */
  rope: number;
  /** Increments with every accepted pull so each one gets its own animation. */
  pull: { side: Side; seq: number } | null;
  poses: Record<Side, Pose>;
  winner: Side | "draw" | null;
  reduced: boolean;
};

/**
 * The tug-of-war stage. Gameplay state comes in as props; this component
 * only animates towards it. A light spring moves the rope (with a small
 * overshoot on each pull); kids, hands, rope ends and the centre ribbon are
 * all placed from that one number every frame, so they can never drift
 * apart. Frame updates write straight to the DOM, not through React.
 */
export function Arena({ rope, pull, poses, winner, reduced }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const target = useRef(rope);
  const state = useRef({ x: rope, v: 0, kick: 0, kickSide: 1 });
  target.current = rope;

  // a pull gives the rope a quick tug in its direction
  useEffect(() => {
    if (!pull || reduced) return;
    state.current.kick = 1;
    state.current.kickSide = pull.side === "blue" ? -1 : 1;
    const el = box.current;
    if (!el) return;
    el.dataset.pulling = pull.side;
    const t = window.setTimeout(() => {
      if (el.dataset.pulling === pull.side) delete el.dataset.pulling;
    }, 650);
    return () => window.clearTimeout(t);
  }, [pull, reduced]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = state.current;
      if (reduced) {
        s.x = target.current;
        s.v = 0;
      } else {
        // critically-damped-ish spring towards the authoritative position
        const k = 38, c = 11;
        const a = k * (target.current - s.x) - c * s.v;
        s.v += a * dt;
        s.x += s.v * dt;
        s.kick = Math.max(0, s.kick - dt * 3.2);
      }
      draw(s.x, s.kick * s.kickSide, now / 1000);
      raf = requestAnimationFrame(step);
    };
    const draw = (x: number, kick: number, t: number) => {
      const el = box.current;
      if (!el) return;
      const shift = x * RUN + kick * 0.6;
      el.style.setProperty("--shift", `${shift}`);
      // rope: from the back blue kid's hands to the back red kid's hands, then the tails drop to the ground
      const handY = GROUND - KID_H * (1 - KIDS.blue[0].hand);
      const lx = KIDS.blue[0].x + shift - 3, rx = KIDS.red[1].x + shift + 3;
      const sag = reduced ? 0.4 : 0.6 + Math.abs(kick) * -0.4 + Math.sin(t * 2.1) * 0.12;
      const path = `M ${lx - 6} ${GROUND + 1} C ${lx - 4} ${GROUND - 2}, ${lx - 3} ${handY + 2}, ${lx} ${handY} Q 50 ${handY + sag * 3}, ${rx} ${handY} C ${rx + 3} ${handY + 2}, ${rx + 4} ${GROUND - 2}, ${rx + 6} ${GROUND + 1}`;
      el.querySelectorAll<SVGPathElement>("[data-rope]").forEach((p) => p.setAttribute("d", path));
      const rib = el.querySelector<HTMLElement>("[data-ribbon]");
      if (rib) {
        rib.style.left = `${50 + shift}%`;
        rib.style.top = `${handY + sag * 1.5}%`;
        rib.style.setProperty("--swing", `${(-kick * 26 + Math.sin(t * 3) * 4).toFixed(1)}deg`);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <div ref={box} className={cn("mt-arena", winner && `won-${winner}`)} style={{ ["--ground" as string]: `${GROUND}%`, ["--kid-h" as string]: `${KID_H}%` }}>
      <img src={`${ART}/arena.webp`} alt="" className="mt-arena-bg" draggable={false} />
      {/* zone marks: crossing a line wins */}
      <span className="mt-line is-mid" style={{ left: "50%" }} aria-hidden />
      <span className="mt-line is-blue" style={{ left: `${50 - RUN}%` }} aria-hidden />
      <span className="mt-line is-red" style={{ left: `${50 + RUN}%` }} aria-hidden />

      {(["blue", "red"] as Side[]).map((side) =>
        KIDS[side].map((k, i) => (
          <span key={k.id} className={cn("mt-kid", `is-${side}`, `pose-${poses[side]}`)} style={{ left: `calc(${k.x}% + var(--shift) * 1%)`, ["--i" as string]: i } as React.CSSProperties}>
            <span className="mt-kid-body">
              <img src={`${ART}/${k.id}-${poses[side]}.webp`} alt="" draggable={false} />
            </span>
            <span className="mt-shadow" aria-hidden />
          </span>
        )),
      )}

      <svg className="mt-rope" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id="mt-rope-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E8C58A" />
            <stop offset="0.5" stopColor="#C8954E" />
            <stop offset="1" stopColor="#8E6229" />
          </linearGradient>
        </defs>
        <path data-rope className="mt-rope-shadow" />
        <path data-rope className="mt-rope-base" stroke="url(#mt-rope-g)" />
        <path data-rope className="mt-rope-twist" />
      </svg>

      <span data-ribbon className="mt-ribbon" aria-hidden>
        <svg viewBox="0 0 40 70">
          <path d="M20 2 C 30 2 34 10 30 18 L 36 64 L 20 54 L 4 64 L 10 18 C 6 10 10 2 20 2 Z" fill="#F7C84C" stroke="#9A6A12" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M20 8 L 25 26 L 20 46 L 15 26 Z" fill="#E8533A" />
          <circle cx="20" cy="10" r="5" fill="#FFF3C2" stroke="#9A6A12" strokeWidth="2" />
        </svg>
      </span>
    </div>
  );
}
