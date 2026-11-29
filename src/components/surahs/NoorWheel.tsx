"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { WorldIcon as Glyph } from "@/components/ui/WorldIcon";
import { noorGalaxies } from "@/data/noor";
import { cn } from "@/lib/cn";
import { Planet } from "./Planet";

const N = noorGalaxies.length;
const STEP = 360 / N;
const SPIN = "transform 1.25s cubic-bezier(0.18, 0.9, 0.22, 1.12)";

const wedgeColors = ["#FFC43D", "#8D6BE8", "#1E9E96", "#2F7BEA"];
const shortNames: Record<string, string> = { tardeed: "ترديد الآيات", tasmee: "تسميع الآيات", letters: "أحرف الهجاء", numbers: "الأعداد" };

/**
 * A prize wheel carrying Noor's four galaxies. Spin it with a finger or
 * the mouse (it keeps its momentum and clicks into place), or tap a galaxy
 * to spin it to the golden pointer. The galaxy under the pointer is the
 * one the big button opens.
 */
export function NoorWheel({ icons }: { icons: Record<string, ReactNode> }) {
  const disc = useRef<HTMLDivElement>(null);
  const [rot, setRot] = useState(-360); // starts one turn back, for the intro spin
  const [animate, setAnimate] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const drag = useRef<{ start: number; rot: number; last: number; t: number; v: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  const selected = (((Math.round(-rot / STEP) % N) + N) % N);
  const g = noorGalaxies[selected];

  /* Intro: one full spin into place. */
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setAnimate(false);
      setRot(0);
      return;
    }
    const t = window.setTimeout(() => spinTo(0), 250);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function spinTo(target: number) {
    setAnimate(true);
    setSpinning(true);
    setRot(target);
  }

  /** Bring galaxy k to the pointer, with a little extra turn for fun. */
  function bring(k: number) {
    let delta = (((-k * STEP - rot) % 360) + 360) % 360;
    if (delta > 180) delta -= 360;
    if (delta === 0) return;
    spinTo(rot + delta + (delta > 0 ? 360 : -360));
  }

  function angleOf(e: React.PointerEvent) {
    const r = disc.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  }

  function onDown(e: React.PointerEvent<HTMLDivElement>) {
    const a = angleOf(e);
    drag.current = { start: a, rot, last: rot, t: performance.now(), v: 0, moved: false };
  }
  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    let delta = angleOf(e) - d.start;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    if (!d.moved && Math.abs(delta) > 4) {
      d.moved = true;
      setAnimate(false);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!d.moved) return;
    const next = d.rot + delta;
    const now = performance.now();
    d.v = (next - d.last) / Math.max(1, now - d.t);
    d.last = next;
    d.t = now;
    setRot(next);
  }
  function onUp() {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    dragged.current = true;
    window.setTimeout(() => (dragged.current = false), 50);
    const flung = d.last + d.v * 420; // keep the momentum
    spinTo(Math.round(flung / STEP) * STEP);
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[min(86vw,calc(var(--stage)-20rem),40rem)] min-w-[16rem] md:w-[min(52vw,calc(var(--stage)-13rem),40rem)]">
        {/* golden pointer */}
        <div aria-hidden className="absolute left-1/2 top-[-4%] z-20 -translate-x-1/2 drop-shadow-[0_4px_0_rgb(0_0_0/0.25)]">
          <svg width="54" height="62" viewBox="0 0 54 62">
            <path d="M27 60 L6 18 A 22 22 0 1 1 48 18 Z" fill="#FFC43D" />
            <circle cx="27" cy="22" r="9" fill="#fff" opacity="0.9" />
          </svg>
        </div>

        {/* wheel */}
        <div
          ref={disc}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onTransitionEnd={(e) => e.target === e.currentTarget && setSpinning(false)}
          className="relative aspect-square w-full cursor-grab touch-none select-none rounded-full active:cursor-grabbing"
          style={{ transform: `rotate(${rot}deg)`, transition: animate ? SPIN : "none" }}
          role="listbox"
          aria-label="عجلة المجرّات"
          aria-activedescendant={`gal-${g.id}`}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") bring((selected + 1) % N);
            if (e.key === "ArrowRight") bring((selected - 1 + N) % N);
          }}
        >
          <svg aria-hidden viewBox="-100 -100 200 200" className="absolute inset-0 size-full">
            <circle r="99" fill="#2a2578" />
            {noorGalaxies.map((_, k) => {
              const a0 = ((k * STEP - STEP / 2 - 90) * Math.PI) / 180;
              const a1 = ((k * STEP + STEP / 2 - 90) * Math.PI) / 180;
              return (
                <path
                  key={k}
                  d={`M0 0 L ${92 * Math.cos(a0)} ${92 * Math.sin(a0)} A 92 92 0 0 1 ${92 * Math.cos(a1)} ${92 * Math.sin(a1)} Z`}
                  fill={wedgeColors[k]}
                  opacity={k === selected ? 0.38 : 0.16}
                  className="transition-opacity duration-500"
                />
              );
            })}
            {noorGalaxies.map((_, k) => {
              const a = ((k * STEP + STEP / 2 - 90) * Math.PI) / 180;
              return <line key={k} x1="0" y1="0" x2={92 * Math.cos(a)} y2={92 * Math.sin(a)} stroke="#fff" strokeOpacity="0.25" strokeWidth="1.2" />;
            })}
            <circle r="92" fill="none" stroke="#FFC43D" strokeWidth="5" />
            {/* rim lights: chase while spinning */}
            {Array.from({ length: 24 }, (_, k) => {
              const a = (k * 15 * Math.PI) / 180;
              return (
                <circle
                  key={k}
                  cx={96 * Math.cos(a)}
                  cy={96 * Math.sin(a)}
                  r="2.6"
                  fill={k % 2 ? "#FFF4DE" : "#FFC43D"}
                  className={spinning ? "animate-twinkle" : ""}
                  style={{ animationDelay: `${(k % 6) * 0.08}s`, animationDuration: "0.5s" }}
                />
              );
            })}
          </svg>

          {/* galaxies, kept upright while the wheel turns */}
          {noorGalaxies.map((gal, k) => {
            const a = ((k * STEP - 90) * Math.PI) / 180;
            const on = k === selected;
            return (
              <button
                key={gal.id}
                id={`gal-${gal.id}`}
                type="button"
                role="option"
                aria-selected={on}
                aria-label={shortNames[gal.id]}
                onClick={() => (dragged.current ? null : bring(k))}
                className="absolute w-[30%] -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${50 + 31 * Math.cos(a)}%`, top: `${50 + 31 * Math.sin(a)}%` }}
              >
                <span
                  className="@container relative block"
                  style={{ transform: `rotate(${-rot}deg) scale(${on ? 1.12 : 0.9})`, transition: animate ? `${SPIN}, scale 0.4s` : "none" }}
                >
                  <Planet look={gal.look} glow={on} className="w-full" />
                  <span aria-hidden className="absolute inset-0 grid place-items-center text-[22cqw] text-white [text-shadow:0_3px_0_rgb(0_0_0/0.25)]">
                    {icons[gal.id]}
                  </span>
                </span>
              </button>
            );
          })}

          {/* hub */}
          <div aria-hidden className="absolute left-1/2 top-1/2 grid size-[16%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-saffron shadow-[0_4px_0_#d9942a,inset_0_-4px_0_#e0a52e]">
            <Glyph name="sparkle" size={22} className="text-white" />
          </div>
        </div>
      </div>

      {/* the chosen galaxy */}
      <div key={g.id} className="mt-[2.5svh] flex animate-pop flex-col items-center gap-3">
        <p className="font-display text-3xl font-extrabold text-cream drop-shadow-[0_3px_0_rgb(0_0_0/0.25)] sm:text-4xl">{shortNames[g.id]}</p>
        <Link
          href={g.href}
          aria-label={`انطلق إلى ${shortNames[g.id]}`}
          className={cn(
            "grid size-20 place-items-center rounded-full bg-saffron text-navy shadow-[0_6px_0_#d9942a] transition-transform hover:scale-105 active:translate-y-1",
            !spinning && "motion-safe:animate-[breathe_1.8s_ease-in-out_infinite]",
          )}
        >
          <Glyph name="play" size={34} />
        </Link>
      </div>
    </div>
  );
}
