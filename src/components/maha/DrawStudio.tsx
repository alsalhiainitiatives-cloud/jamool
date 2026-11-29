"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Character } from "@/components/brand/Character";
import { WorldControlIcon as Icon } from "@/components/ui/WorldControlIcon";
import { Celebration, RewardOverlay, RoundBtn, useReward, type RewardResult } from "@/components/jamool/Reward";
import { cn } from "@/lib/cn";
import { saveArtwork } from "@/lib/gallery";
import { Crayons } from "./Crayons";
import { MahaIcon } from "./MahaIcons";

const W = 1200;
const H = 900;
const sizes = [8, 18, 36];
const styles = [
  { id: "cartoon", label: "كرتون", pic: "🎨" },
  { id: "real", label: "واقعية", pic: "📷" },
  { id: "clay", label: "صلصال", pic: "🧸" },
] as const;

/**
 * Free drawing: a big white canvas, the same pencil box, three brush sizes,
 * an eraser, undo and a fresh page. Maha's magic wand sends the drawing to
 * the AI helper, which repaints it as a cartoon, a realistic picture or
 * clay, and the child can keep the result in their gallery.
 */
export function DrawStudio() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reward = useReward();
  const [color, setColor] = useState("#2F7BEA");
  const [size, setSize] = useState(1);
  const [erase, setErase] = useState(false);
  const [undo, setUndo] = useState<ImageData[]>([]);
  const [magic, setMagic] = useState<{ state: "pick" | "busy" | "done" | "error"; image?: string; style?: string } | null>(null);
  const [done, setDone] = useState<RewardResult | null>(null);
  const last = useRef<{ x: number; y: number } | null>(null);

  const ctx = () => canvas.current!.getContext("2d", { willReadFrequently: true })!;

  // arriving through the studio's magic wand opens Maha's magic straight away
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("magic") === "1") setMagic({ state: "pick" });
  }, []);

  useEffect(() => {
    const c = ctx();
    c.fillStyle = "#fff";
    c.fillRect(0, 0, W, H);
  }, []);

  const point = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  const stroke = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const c = ctx();
    c.strokeStyle = erase ? "#fff" : color;
    c.lineWidth = sizes[size] * (erase ? 1.6 : 1);
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(from.x, from.y);
    c.lineTo(to.x, to.y);
    c.stroke();
  };

  const png = () => canvas.current!.toDataURL("image/png");

  const runMagic = async (style: string) => {
    setMagic({ state: "busy", style });
    try {
      const res = await fetch("/api/maha/magic", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image: canvas.current!.toDataURL("image/jpeg", 0.85), style }) });
      const data = (await res.json()) as { image?: string };
      if (!res.ok || !data.image) throw new Error("no image");
      setMagic({ state: "done", image: data.image, style });
    } catch {
      setMagic({ state: "error", style });
    }
  };

  const keep = (image: string) => {
    saveArtwork({ kind: "draw", key: `draw:${Date.now()}`, png: image, at: Date.now() });
    setDone(reward(`art:draw:${new Date().toDateString()}`, 3));
  };

  return (
    <div className="relative min-h-[var(--stage)] overflow-hidden bg-[#EFE0C2] bg-[url(/assets/maha3d/scenes/studio-wide.webp)] bg-cover bg-center">
      <span aria-hidden className="absolute inset-0 bg-[#F6EBD5]/80 backdrop-blur-md" />
      <div className="relative mx-auto grid grid-cols-[minmax(0,1fr)] max-w-[112rem] items-center gap-4 px-3 py-4 sm:px-6 lg:min-h-[var(--stage)] lg:grid-cols-[5rem_minmax(0,1fr)_11rem] lg:gap-8">
        {/* tools */}
        <div className="flex flex-wrap justify-center gap-3 lg:flex-col">
          <RoundBtn label="مرسم مها" href="/art/studio">
            <Icon name="home" />
          </RoundBtn>
          <RoundBtn
            label="تراجع"
            onClick={() => {
              const prev = undo.at(-1);
              if (!prev) return;
              ctx().putImageData(prev, 0, 0);
              setUndo((u) => u.slice(0, -1));
            }}
          >
            <MahaIcon name="undo" size={36} />
          </RoundBtn>
          <RoundBtn label={erase ? "ارسم" : "ممحاة"} tone={erase ? "brand" : "light"} onClick={() => setErase(!erase)}>
            <MahaIcon name="eraser" size={36} />
          </RoundBtn>
          <RoundBtn
            label="صفحة جديدة"
            onClick={() => {
              setUndo((u) => [...u.slice(-15), ctx().getImageData(0, 0, W, H)]);
              const c = ctx();
              c.fillStyle = "#fff";
              c.fillRect(0, 0, W, H);
            }}
          >
            <Icon name="replay" />
          </RoundBtn>
          <RoundBtn label="احفظ في معرضي" onClick={() => keep(png())}>
            <MahaIcon name="save" size={36} />
          </RoundBtn>
          <button type="button" onClick={() => setMagic({ state: "pick" })} aria-label="عصا مها السحرية" title="عصا مها السحرية" className="grid size-20 place-items-center rounded-full border-[4px] border-[#26213f] bg-[linear-gradient(135deg,#FFD866,#FF9FB8,#8D6BE8)] shadow-[0_5px_0_#26213f] transition-all duration-300 ease-[var(--ease-bounce)] hover:-translate-y-1 hover:scale-105 active:translate-y-1 active:shadow-none">
            <span className="animate-[wiggle_1.8s_ease-in-out_infinite]">
              <MahaIcon name="magic" size={48} />
            </span>
          </button>
        </div>

        {/* the canvas */}
        <div className="mx-auto w-full max-w-[min(100%,calc((var(--stage)-8.5rem)*4/3))]">
          <canvas
            ref={canvas}
            width={W}
            height={H}
            aria-label="لوحة الرسم"
            className={cn("aspect-[4/3] w-full touch-none rounded-[1.75rem] border-[4px] border-[#26213f] bg-white shadow-[0_10px_0_#26213f,0_30px_60px_-20px_rgb(0_0_0/0.5)]", erase ? "cursor-cell" : "cursor-crosshair")}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setUndo((u) => [...u.slice(-15), ctx().getImageData(0, 0, W, H)]);
              const p = point(e);
              last.current = p;
              stroke(p, { x: p.x + 0.1, y: p.y + 0.1 });
            }}
            onPointerMove={(e) => {
              if (!last.current) return;
              const p = point(e);
              stroke(last.current, p);
              last.current = p;
            }}
            onPointerUp={() => (last.current = null)}
            onPointerCancel={() => (last.current = null)}
          />
          {/* brush sizes */}
          <div className="mt-4 flex items-center justify-center gap-3" role="radiogroup" aria-label="حجم الفرشاة">
            {sizes.map((s, k) => (
              <button key={s} type="button" role="radio" aria-checked={k === size} aria-label={["رفيع", "متوسط", "عريض"][k]} onClick={() => setSize(k)} className={cn("grid size-14 place-items-center rounded-full border-[3px] border-[#26213f] transition-all duration-200 ease-[var(--ease-bounce)]", k === size ? "-translate-y-0.5 scale-110 bg-[#FFD866] shadow-[0_4px_0_#26213f]" : "bg-white/85")}>
                <span className="rounded-full border-2 border-[#26213f]" style={{ width: 6 + k * 9, height: 6 + k * 9, background: erase ? "#fff" : color }} />
              </button>
            ))}
          </div>
        </div>

        <div className="lg:self-center">
          <Crayons
            value={color}
            onChange={(c) => {
              setColor(c);
              setErase(false);
            }}
          />
        </div>
      </div>

      {/* Maha's magic */}
      {magic ? (
        <RewardOverlay>
          <div className="relative animate-pop overflow-hidden rounded-[2.5rem] border-[5px] border-[#26213f] bg-[linear-gradient(180deg,#FFF3D1,#FFE2A6)] p-6 text-center shadow-[0_10px_0_#26213f]">
            <div className="flex items-end justify-center gap-3">
              <Character id="maha" decorative sizes="200px" className={cn("!h-36 !w-auto", magic.state === "busy" && "animate-[bob_0.8s_ease-in-out_infinite]")} />
              <span className="mb-6 animate-[wiggle_1.2s_ease-in-out_infinite]">
                <MahaIcon name="magic" size={64} />
              </span>
            </div>

            {magic.state === "pick" ? (
              <div className="mt-4 grid grid-cols-3 gap-3">
                {styles.map((s) => (
                  <button key={s.id} type="button" onClick={() => runMagic(s.id)} className="flex flex-col items-center gap-1 rounded-[1.5rem] border-[3px] border-[#26213f] bg-white p-3 shadow-[0_5px_0_#26213f] transition-all duration-300 ease-[var(--ease-bounce)] hover:-translate-y-1 active:translate-y-1 active:shadow-none">
                    <span className="text-5xl">{s.pic}</span>
                    <span className="text-lg font-extrabold text-[#2a1d0c]">{s.label}</span>
                  </button>
                ))}
              </div>
            ) : null}

            {magic.state === "busy" ? (
              <div className="mt-6 flex justify-center gap-2" aria-label="مها ترسم…">
                {[0, 1, 2].map((k) => (
                  <span key={k} className="size-5 rounded-full border-[3px] border-[#26213f] bg-[#FFC43D]" style={{ animation: `bob 0.9s ease-in-out ${k * 0.15}s infinite` }} />
                ))}
              </div>
            ) : null}

            {magic.state === "done" && magic.image ? (
              <div className="mt-4">
                <div className="relative mx-auto aspect-[4/3] w-full overflow-hidden rounded-[1.25rem] border-[4px] border-[#26213f] bg-white">
                  <Image src={magic.image} alt="رسمتك بعصا مها السحرية" fill unoptimized className="animate-[fadein_0.8s_ease] object-contain" />
                </div>
                <div className="mt-4 flex justify-center gap-4">
                  <RoundBtn label="جرّب سحرًا آخر" onClick={() => setMagic({ state: "pick" })} big>
                    <Icon name="replay" size={40} />
                  </RoundBtn>
                  <RoundBtn label="احفظها في معرضي" tone="brand" onClick={() => { keep(magic.image!); setMagic(null); }} big>
                    <MahaIcon name="save" size={44} />
                  </RoundBtn>
                </div>
              </div>
            ) : null}

            {magic.state === "error" ? (
              <p className="mt-4 rounded-[1.25rem] bg-white px-4 py-3 text-xl font-bold text-[#2a1d0c]">عصا مها تستريح الآن 😴 جرّب بعد قليل</p>
            ) : null}

            <div className="mt-5 flex justify-center">
              <RoundBtn label="إغلاق" onClick={() => setMagic(null)}>
                <Icon name="close" />
              </RoundBtn>
            </div>
          </div>
        </RewardOverlay>
      ) : null}

      {done ? (
        <RewardOverlay>
          <Celebration
            hero="maha"
            result={done}
            actions={
              <>
                <RoundBtn label="ارسم من جديد" onClick={() => setDone(null)} big>
                  <MahaIcon name="brush" size={44} />
                </RoundBtn>
                <RoundBtn label="مرسم مها" href="/art/studio" tone="brand" big>
                  <Icon name="home" size={40} />
                </RoundBtn>
              </>
            }
          />
        </RewardOverlay>
      ) : null}
    </div>
  );
}
