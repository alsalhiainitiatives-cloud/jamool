"use client";

/* eslint-disable @next/next/no-img-element -- the approved animated scene files */
import { useEffect, useRef } from "react";
import type { Side } from "@/lib/math-tug/match";
import { cn } from "@/lib/cn";

export const ART = "/assets/thaloob/mathtug";
/** How far (in % of the scene width) the scene slides from the centre to a win. */
const RUN = 16;

type Props = {
  /** Authoritative rope position, −1 (blue wins) … +1 (red wins). */
  rope: number;
  /** "ready" before the whistle, "play" while pulling, "over" once someone has won. */
  stage: "ready" | "play" | "over";
  winner: Side | "draw" | null;
  reduced: boolean;
  children?: React.ReactNode;
};

/**
 * The tug-of-war stage, using only the three approved animations:
 * personss.gif while the teams pull, win_blue.gif / win_red.gif for the
 * finish (they play once and stay on the celebration). The scene slides
 * towards the team that is ahead, following a light spring on the
 * authoritative rope value; a tug meter under it shows the same number.
 */
export function Arena({ rope, stage, winner, reduced, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const target = useRef(rope);
  const st = useRef({ x: rope, v: 0 });
  target.current = rope;

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = st.current;
      if (reduced) s.x = target.current;
      else {
        const a = 38 * (target.current - s.x) - 10.5 * s.v;
        s.v += a * dt;
        s.x += s.v * dt;
      }
      box.current?.style.setProperty("--x", s.x.toFixed(4));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  const src = winner === "blue" ? `${ART}/win_blue.gif` : winner === "red" ? `${ART}/win_red.gif` : stage === "ready" || reduced ? `${ART}/ready.webp` : `${ART}/personss.gif`;

  return (
    <div ref={box} className={cn("mt-arena", winner && `won-${winner}`)} style={{ ["--run" as string]: RUN }}>
      <span className="mt-centerline" aria-hidden />
      <div className="mt-scene" aria-hidden>
        <img key={src} src={src} alt="" draggable={false} />
      </div>
      <div className="mt-meter" aria-hidden>
        <span className="mt-meter-blue" />
        <span className="mt-meter-red" />
        <span className="mt-meter-mid" />
        <span className="mt-meter-knot" />
      </div>
      {children}
    </div>
  );
}
