"use client";

/* eslint-disable @next/next/no-img-element -- three fixed scene frames */
import { useEffect, useRef, useState } from "react";
import type { Side } from "@/lib/math-tug/match";
import { cn } from "@/lib/cn";

export const ART = "/assets/thaloob/mathtug";
export type Pose = "ready" | "pull" | "win";

/** How far (in % of the stage width) the whole team scene slides from the centre to a win. */
const RUN = 14;

type Props = {
  /** Authoritative rope position, −1 (blue wins) … +1 (red wins). */
  rope: number;
  /** Changes with every accepted pull so each one gets its own animation. */
  pull: { side: Side; seq: number } | null;
  poses: Record<Side, Pose>;
  winner: Side | "draw" | null;
  reduced: boolean;
};

/**
 * The tug-of-war stage, drawn with the three approved scene frames only:
 * the even pull, blue pulling and red pulling. The whole scene slides
 * towards the side that is ahead (a spring follows the authoritative rope
 * value), the pulling team's frame shows for a moment after each correct
 * answer, and the winner's frame stays at the end. Frame updates write to
 * the DOM directly, not through React.
 */
export function Arena({ rope, pull, winner, reduced }: Props) {
  const scene = useRef<HTMLDivElement>(null);
  const target = useRef(rope);
  const st = useRef({ x: rope, v: 0 });
  target.current = rope;
  const [frame, setFrame] = useState<"idle" | "win-blue" | "win-red">("idle");

  // a correct answer shows that team's pulling frame for a moment
  useEffect(() => {
    if (!pull) return;
    setFrame(pull.side === "blue" ? "win-blue" : "win-red");
    const t = window.setTimeout(() => setFrame("idle"), 700);
    return () => window.clearTimeout(t);
  }, [pull]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = st.current;
      if (reduced) s.x = target.current;
      else {
        const a = 40 * (target.current - s.x) - 11 * s.v;
        s.v += a * dt;
        s.x += s.v * dt;
      }
      scene.current?.style.setProperty("--shift", `${(s.x * RUN).toFixed(3)}%`);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  const shown = winner === "blue" ? "win-blue" : winner === "red" ? "win-red" : frame;

  return (
    <div className={cn("mt-arena", winner && `won-${winner}`)} aria-hidden>
      <div className="mt-court">
        <span className="mt-zone is-blue" />
        <span className="mt-zone is-red" />
        <span className="mt-line is-blue" style={{ left: `${50 - RUN}%` }} />
        <span className="mt-line is-mid" />
        <span className="mt-line is-red" style={{ left: `${50 + RUN}%` }} />
      </div>
      <div ref={scene} className="mt-scene">
        {(["idle", "win-blue", "win-red"] as const).map((f) => (
          <img key={f} src={`${ART}/${f}.webp`} alt="" draggable={false} className={cn("mt-frame", shown === f && "is-on")} />
        ))}
      </div>
    </div>
  );
}
