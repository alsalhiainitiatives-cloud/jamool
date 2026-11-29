"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Celebration } from "@/components/ui/Celebration";
import { WorldIcon as Glyph } from "@/components/ui/WorldIcon";
import { glyphArt } from "@/data/strokes";
import { cn } from "@/lib/cn";
import { CartoonGlyph, dotAt } from "./CartoonGlyph";

const ROAD = 66; // width of the guide road
const NEAR = 38; // how close the finger must stay to the road (viewBox units)
const LOOKAHEAD = 70; // how far along the road one move may advance

type Pt = { x: number; y: number };
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Teaches how a letter is written, stroke by stroke. A short demo shows the
 * hand moving along each stroke; then the child drags along the road from
 * the green start dot in the arrow's direction. The road fills with colour
 * as they go; leaving it pauses the stroke (no penalty) until they return.
 */
export function GuidedTrace({ glyph, onDone }: { glyph: string; onDone?: () => void }) {
  const art = glyphArt[glyph];
  const svg = useRef<SVGSVGElement>(null);
  const refs = useRef<(SVGPathElement | null)[]>([]);
  const [lengths, setLengths] = useState<number[]>([]);
  const [stroke, setStroke] = useState(0);
  const [progress, setProgress] = useState(0);
  const [tracing, setTracing] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [demo, setDemo] = useState<{ stroke: number; at: number } | null>(null);
  const [done, setDone] = useState(false);
  const strokes = art.strokes;

  useLayoutEffect(() => {
    setLengths(refs.current.map((p) => (p ? p.getTotalLength() : 0)));
  }, [glyph]);

  const pointAt = useCallback((i: number, s: number): Pt => {
    const p = refs.current[i];
    if (!p) return { x: 0, y: 0 };
    const q = p.getPointAtLength(Math.max(0, Math.min(s, p.getTotalLength())));
    return { x: q.x, y: q.y };
  }, []);

  /* Demo: a little hand runs along each stroke in order. */
  const playDemo = useCallback(() => {
    if (!lengths.length) return;
    let i = 0;
    let start = performance.now();
    let raf = 0;
    const per = (k: number) => (strokes[k].dot ? 450 : 1300);
    const tick = (t: number) => {
      const f = Math.min(1, (t - start) / per(i));
      setDemo({ stroke: i, at: f * lengths[i] });
      if (f >= 1) {
        i++;
        start = t + 250;
        if (i >= strokes.length) {
          window.setTimeout(() => setDemo(null), 500);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [lengths, strokes]);

  useEffect(() => {
    if (!lengths.length) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    return playDemo();
  }, [lengths, playDemo]);

  function toLocal(e: React.PointerEvent): Pt {
    const m = svg.current!.getScreenCTM()!.inverse();
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    return { x: p.x, y: p.y };
  }

  function finishStroke() {
    setTracing(false);
    if (stroke + 1 < strokes.length) {
      setStroke(stroke + 1);
      setProgress(0);
      setHint(null);
    } else {
      setProgress(lengths[stroke]);
      setDone(true);
      setHint(null);
      onDone?.();
    }
  }

  function down(e: React.PointerEvent<SVGSVGElement>) {
    if (done || demo || !lengths.length) return;
    const p = toLocal(e);
    if (strokes[stroke].dot) {
      if (dist(p, dotAt(strokes[stroke].d)) < NEAR + 10) finishStroke();
      else setHint("المس النقطة الخضراء");
      return;
    }
    if (dist(p, pointAt(stroke, progress)) < NEAR + 8) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setTracing(true);
      setHint(null);
    } else {
      setHint(progress === 0 ? "ابدأ من النقطة الخضراء" : "أكمل من حيث توقفت");
    }
  }

  function move(e: React.PointerEvent<SVGSVGElement>) {
    if (!tracing) return;
    const p = toLocal(e);
    const total = lengths[stroke];
    let best = progress;
    for (let s = progress; s <= Math.min(total, progress + LOOKAHEAD); s += 3) {
      if (dist(pointAt(stroke, s), p) < NEAR) best = s;
    }
    if (best > progress) setProgress(best);
    if (best >= total - 8) finishStroke();
    else if (dist(pointAt(stroke, best), p) > NEAR * 2.2) {
      setTracing(false);
      setHint("ابقَ على الطريق، وأكمل من حيث توقفت");
    }
  }

  if (!art) return null;
  const total = lengths[stroke] ?? 0;
  const startPt = lengths.length ? (strokes[stroke].dot ? dotAt(strokes[stroke].d) : pointAt(stroke, progress)) : null;
  const arrowS = Math.min(total, progress + 46);
  const a = lengths.length && !strokes[stroke].dot ? pointAt(stroke, arrowS) : null;
  const b = lengths.length && !strokes[stroke].dot ? pointAt(stroke, Math.min(total, arrowS + 4)) : null;
  const angle = a && b ? (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI : 0;
  const demoPt = demo && lengths.length ? (strokes[demo.stroke].dot ? dotAt(strokes[demo.stroke].d) : pointAt(demo.stroke, demo.at)) : null;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-full max-w-[24rem]">
        {done ? <Celebration /> : null}
        <svg
          ref={svg}
          viewBox="0 0 400 400"
          className="aspect-square w-full touch-none select-none rounded-[2.5rem] bg-[#FFF8EC] shadow-[inset_0_0_0_3px_#F3E6CB]"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={() => setTracing(false)}
          onPointerCancel={() => setTracing(false)}
          role="img"
          aria-label={`تتبّع كتابة ${glyph}`}
        >
          {/* measuring paths (invisible) */}
          {strokes.map((s, i) => (
            <path key={`m${i}`} ref={(el) => { refs.current[i] = el; }} d={s.d} fill="none" stroke="none" />
          ))}

          {done ? (
            <g className="animate-pop" style={{ transformOrigin: "200px 200px" }}>
              <CartoonGlyph glyph={glyph} />
            </g>
          ) : (
            <>
              {/* road */}
              {strokes.map((s, i) =>
                s.dot ? (
                  <circle key={`r${i}`} cx={dotAt(s.d).x} cy={dotAt(s.d).y} r={ROAD * 0.5} fill={i < stroke ? art.colors.base : "#ECE6FF"} />
                ) : (
                  <g key={`r${i}`}>
                    <path d={s.d} fill="none" stroke={i < stroke ? art.colors.base : "#ECE6FF"} strokeWidth={Math.max(30, ROAD * (s.w ?? 1))} strokeLinecap="round" strokeLinejoin="round" />
                    {i >= stroke ? <path d={s.d} fill="none" stroke="#C3B6F4" strokeWidth={4} strokeDasharray="2 14" strokeLinecap="round" /> : null}
                  </g>
                ),
              )}

              {/* ink of the current stroke */}
              {!strokes[stroke].dot && progress > 0 ? (
                <path d={strokes[stroke].d} fill="none" stroke={art.colors.base} strokeWidth={Math.max(24, ROAD * (strokes[stroke].w ?? 1) - 6)} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${progress} 2000`} />
              ) : null}

              {/* demo ink + hand */}
              {demo ? (
                <>
                  {strokes.map((s, i) =>
                    i < demo.stroke || (i === demo.stroke && s.dot) ? null : i === demo.stroke ? (
                      <path key={`d${i}`} d={s.d} fill="none" stroke="#5b4ae6" strokeOpacity="0.55" strokeWidth={ROAD - 18} strokeLinecap="round" strokeDasharray={`${demo.at} 2000`} />
                    ) : null,
                  )}
                  {demoPt ? (
                    <g transform={`translate(${demoPt.x} ${demoPt.y})`}>
                      <circle r="16" fill="#5b4ae6" />
                      <text y="44" textAnchor="middle" fontSize="44">👆</text>
                    </g>
                  ) : null}
                </>
              ) : null}

              {/* direction arrow + start dot */}
              {!demo && a ? (
                <g transform={`translate(${a.x} ${a.y}) rotate(${angle})`} opacity="0.9">
                  <path d="M -10 -11 L 10 0 L -10 11 Z" fill="#5b4ae6" />
                </g>
              ) : null}
              {!demo && startPt ? (
                <g transform={`translate(${startPt.x} ${startPt.y})`}>
                  <circle r="22" fill="#3fa34d" className={cn(!tracing && "motion-safe:animate-pulse")} />
                  <text y="8" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff" style={{ fontFamily: "var(--font-platform), sans-serif" }}>
                    {stroke + 1}
                  </text>
                </g>
              ) : null}
            </>
          )}
        </svg>
      </div>

      <p aria-live="polite" className={cn("min-h-8 text-center font-display text-xl font-bold", done ? "text-[#1f7a4a]" : hint ? "text-[#b6351c]" : "text-navy")}>
        {done
          ? "أحسنت! كتبتها بالطريقة الصحيحة ⭐"
          : hint ??
            (demo
              ? "شاهد كيف نكتبها…"
              : strokes[stroke].dot
                ? "والآن المس النقطة الخضراء"
                : `ضع إصبعك على النقطة ${stroke + 1} واتبع السهم`)}
      </p>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => {
            setStroke(0);
            setProgress(0);
            setDone(false);
            setHint(null);
            playDemo();
          }}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 font-display font-bold text-navy shadow-[0_4px_0_rgb(31_42_92/0.14)] ring-2 ring-navy/10 active:translate-y-[3px]"
        >
          <Glyph name="play" size={18} />
          شاهد مرة أخرى
        </button>
      </div>
    </div>
  );
}
