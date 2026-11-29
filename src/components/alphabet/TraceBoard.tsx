"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Celebration } from "@/components/ui/Celebration";
import { WorldIcon as Glyph } from "@/components/ui/WorldIcon";
import { cn } from "@/lib/cn";

const SIZE = 400; // internal canvas resolution (CSS-scaled)
/** Canvas can't read CSS variables, so resolve the Thmanyah family name at draw time. */
const font = () => {
  const fam = typeof document === "undefined" ? "" : getComputedStyle(document.documentElement).getPropertyValue("--font-platform").trim();
  return `${fam ? fam + ", " : ""}"Tajawal", sans-serif`;
};

type Verdict = { stars: number; coverage: number; spill: number } | null;

/** Lays the glyph out centred in the box (by its ink, not its advance), as large as fits. */
function layout(ctx: CanvasRenderingContext2D, glyph: string) {
  ctx.direction = "ltr";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `800 300px ${font()}`;
  const m = ctx.measureText(glyph);
  const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const k = Math.min((SIZE * 0.66) / w, (SIZE * 0.72) / h);
  return {
    px: 300 * k,
    x: SIZE / 2 - ((m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2) * k,
    y: SIZE / 2 + ((m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2) * k,
  };
}

function paintGlyph(ctx: CanvasRenderingContext2D, glyph: string, mode: "guide" | "core" | "tolerance") {
  ctx.save();
  const { px, x, y } = layout(ctx, glyph);
  ctx.font = `800 ${px}px ${font()}`;
  if (mode === "guide") {
    ctx.fillStyle = "#EEEAFB";
    ctx.fillText(glyph, x, y);
    ctx.setLineDash([9, 9]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#A99CE6";
    ctx.strokeText(glyph, x, y);
  } else {
    ctx.fillStyle = "#000";
    ctx.fillText(glyph, x, y);
    if (mode === "tolerance") {
      ctx.lineWidth = SIZE * 0.1;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#000";
      ctx.strokeText(glyph, x, y);
    }
  }
  ctx.restore();
}

/** Alpha mask of a canvas at a coarse resolution, for scoring. */
function mask(draw: (ctx: CanvasRenderingContext2D) => void, n = 100) {
  const c = document.createElement("canvas");
  c.width = c.height = SIZE;
  const ctx = c.getContext("2d")!;
  draw(ctx);
  const small = document.createElement("canvas");
  small.width = small.height = n;
  const sctx = small.getContext("2d")!;
  sctx.drawImage(c, 0, 0, n, n);
  const data = sctx.getImageData(0, 0, n, n).data;
  const out = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) out[i] = data[i * 4 + 3] > 60 ? 1 : 0;
  return out;
}

/**
 * Trace-the-letter pad. The letter is shown as a pale dashed shape; the
 * child draws over it with a finger or mouse, then taps «تحقّق». The score
 * is how much of the letter was covered and how little ink went outside.
 */
export function TraceBoard({ glyph, color = "#5b4ae6", onPass }: { glyph: string; color?: string; onPass?: (stars: number) => void }) {
  const guide = useRef<HTMLCanvasElement>(null);
  const ink = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [hasInk, setHasInk] = useState(false);
  const [verdict, setVerdict] = useState<Verdict>(null);
  const [ready, setReady] = useState(false);

  const paintGuide = useCallback(() => {
    const ctx = guide.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, SIZE, SIZE);
    // soft writing lines
    ctx.strokeStyle = "#F1E6CC";
    ctx.lineWidth = 2;
    for (const y of [SIZE * 0.3, SIZE * 0.7]) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(SIZE - 24, y);
      ctx.stroke();
    }
    paintGlyph(ctx, glyph, "guide");
  }, [glyph]);

  useEffect(() => {
    let alive = true;
    document.fonts.load(`800 100px ${font()}`, glyph).finally(() => {
      if (!alive) return;
      setReady(true);
      paintGuide();
    });
    return () => {
      alive = false;
    };
  }, [glyph, paintGuide]);

  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * SIZE, y: ((e.clientY - r.top) / r.height) * SIZE };
  }

  function stroke(from: { x: number; y: number }, to: { x: number; y: number }) {
    const ctx = ink.current?.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = color;
    ctx.lineWidth = SIZE * 0.075;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  }

  function clear() {
    ink.current?.getContext("2d")?.clearRect(0, 0, SIZE, SIZE);
    setHasInk(false);
    setVerdict(null);
  }

  function check() {
    const inkCanvas = ink.current;
    if (!inkCanvas) return;
    const core = mask((c) => paintGlyph(c, glyph, "core"));
    const tol = mask((c) => paintGlyph(c, glyph, "tolerance"));
    const drawn = mask((c) => c.drawImage(inkCanvas, 0, 0));
    let coreN = 0, covered = 0, inkN = 0, outside = 0;
    for (let i = 0; i < core.length; i++) {
      if (core[i]) {
        coreN++;
        if (drawn[i]) covered++;
      }
      if (drawn[i]) {
        inkN++;
        if (!tol[i]) outside++;
      }
    }
    const coverage = coreN ? covered / coreN : 0;
    const spill = inkN ? outside / inkN : 1;
    const pass = coverage >= 0.5 && spill <= 0.3;
    const stars = !pass ? 0 : coverage >= 0.75 && spill <= 0.15 ? 3 : coverage >= 0.62 ? 2 : 1;
    setVerdict({ stars, coverage, spill });
    if (pass) onPass?.(stars);
  }

  const passed = verdict && verdict.stars > 0;
  const tip = !verdict
    ? "مرّر إصبعك فوق الخط المنقّط، ولا تنسَ النقاط!"
    : passed
      ? ["", "جيد! حاول أن تملأ الحرف أكثر.", "رائع! رسم جميل.", "ممتاز! كأنك خطّاط!"][verdict.stars]
      : verdict.spill > 0.3
        ? "اقترب أكثر من الخط المنقّط، وحاول مرة أخرى."
        : "أكمل الرسم فوق الحرف كله، ثم تحقّق.";

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-full max-w-[26rem]">
        {passed ? <Celebration key={verdict.stars} /> : null}
        <div className={cn("relative aspect-square w-full overflow-hidden rounded-[2rem] bg-white shadow-[inset_0_0_0_3px_#efe6d2,0_10px_30px_-18px_rgb(31_42_92/0.4)]", !ready && "animate-pulse")}>
          <canvas ref={guide} width={SIZE} height={SIZE} aria-hidden className="absolute inset-0 size-full" />
          <canvas
            ref={ink}
            width={SIZE}
            height={SIZE}
            role="img"
            aria-label={`لوحة رسم الحرف ${glyph}`}
            className="absolute inset-0 size-full touch-none cursor-crosshair"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drawing.current = true;
              const p = point(e);
              last.current = p;
              stroke(p, { x: p.x + 0.1, y: p.y });
              setHasInk(true);
              if (verdict) setVerdict(null);
            }}
            onPointerMove={(e) => {
              if (!drawing.current || !last.current) return;
              const p = point(e);
              stroke(last.current, p);
              last.current = p;
            }}
            onPointerUp={() => {
              drawing.current = false;
              last.current = null;
            }}
            onPointerCancel={() => {
              drawing.current = false;
            }}
          />
        </div>
      </div>

      <p aria-live="polite" className={cn("min-h-8 text-center font-display text-xl font-bold", passed ? "text-[#1f7a4a]" : "text-navy")}>
        {passed ? "⭐".repeat(verdict.stars) + " " : null}
        {tip}
      </p>

      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="soft" size="lg" onClick={clear} disabled={!hasInk}>
          <Glyph name="eraser" size={20} />
          امسح
        </Button>
        <Button variant="accent" size="lg" onClick={check} disabled={!hasInk}>
          <Glyph name="check" size={20} />
          تحقّق
        </Button>
      </div>
    </div>
  );
}
