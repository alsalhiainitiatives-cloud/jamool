"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import type { Stage } from "@/data/garden";
import { cn } from "@/lib/cn";
import { Crumbs } from "./Ambience";
import { At } from "./Scene";

const BED: [number, number] = [52, 86];

/** Positions are authored for the wide layout (bed bottom at 88%, plant 64% tall) and mapped to the current one. */
type Fit = { base: number; scale: number };
const WIDE: Fit = { base: 88, scale: 1 };
const fx = (f: Fit, x: number) => 52 + (x - 52) * f.scale;
const fy = (f: Fit, y: number) => f.base - (88 - y) * f.scale;
const fh = (f: Fit, h: string) => `${parseFloat(h) * f.scale}%`;

/**
 * The gardening moment that follows each finished activity, played on the
 * bed itself: dig and plant with the trowel, water with the can, pull the
 * weeds and dry leaves, and pick the fruit into the basket. Every step is a
 * tap (no drag needed); motion is skipped when the device asks for less.
 */
export function GardenMoment({ stage, harvestSrc, onDone, fit = WIDE }: { stage: Stage; harvestSrc: string; onDone: () => void; fit?: Fit }) {
  if (stage === "plant") return <ToolTap fit={fit} tool="/assets/maha3d/items/trowel.webp" label="اغرس البذرة" at={[70, 62]} h="17%" act="dig" extra="seed" onDone={onDone} />;
  if (stage === "water") return <ToolTap fit={fit} tool="/assets/maha3d/items/can.webp" label="اسقِ النبتة" at={[72, 58]} h="20%" act="pour" extra="drops" onDone={onDone} />;
  if (stage === "nurture") return <Weeds fit={fit} onDone={onDone} />;
  return <Harvest fit={fit} src={harvestSrc} onDone={onDone} />;
}

function TapHint({ label }: { label: string }) {
  return (
    <span className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full bg-[#FFF8EA] px-3 py-1 text-base font-extrabold text-[#20302C] shadow-md">
      {label}
    </span>
  );
}

function ToolTap({ fit, tool, label, at, h, act, extra, onDone }: { fit: Fit; tool: string; label: string; at: [number, number]; h: string; act: "dig" | "pour"; extra: "seed" | "drops"; onDone: () => void }) {
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (!go) return;
    const t = window.setTimeout(onDone, matchMedia("(prefers-reduced-motion: reduce)").matches ? 200 : 2100);
    return () => window.clearTimeout(t);
  }, [go, onDone]);

  return (
    <>
      <At x={fx(fit, go ? BED[0] + 6 : at[0])} y={fy(fit, go ? BED[1] - 6 : at[1])} h={fh(fit, h)} className="z-20 transition-[left,bottom] duration-500 ease-[var(--ease-soft)]">
        <button
          type="button"
          onClick={() => setGo(true)}
          disabled={go}
          aria-label={label}
          className={cn("relative h-full outline-none focus-visible:ring-4 focus-visible:ring-[#FFF2D9] rounded-3xl", !go && "animate-[hint_1.6s_ease-in-out_infinite]")}
          data-motion
        >
          {!go ? <TapHint label={label} /> : null}
          <Image src={tool} alt="" width={600} height={560} sizes="220px" className="h-full w-auto drop-shadow-[0_10px_8px_rgb(60_40_10/0.3)]" style={go ? { animation: `${act} 1.9s ease-in-out both`, transformOrigin: "30% 80%" } : undefined} data-motion />
        </button>
      </At>
      {go && extra === "seed" ? (
        <>
          {/* soil flies up at each dig, then the seed drops in */}
          <At x={fx(fit, BED[0])} y={fy(fit, BED[1] - 4)} h={fh(fit, "10%")} w={fh(fit, "10%")} className="z-20">
            <Crumbs delay={0.45} />
            <Crumbs delay={0.95} n={6} spread={6} />
          </At>
          <At x={fx(fit, BED[0])} y={fy(fit, BED[1] - 6)} h={fh(fit, "5%")} className="z-10">
            <Image src="/assets/maha3d/items/seeds.webp" alt="" width={300} height={360} sizes="60px" className="h-full w-auto" style={{ animation: "seed-drop 1.2s 0.7s ease-in both" }} data-motion />
          </At>
        </>
      ) : null}
      {go && extra === "drops" ? (
        <>
          {[0, 1, 2, 3, 4, 5, 6].map((k) => (
            <At key={k} x={fx(fit, BED[0] - 7 + k * 2.3)} y={fy(fit, BED[1] - 30)} h={fh(fit, "3.4%")} className="z-10">
              <Image src="/assets/maha3d/fx/drop.webp" alt="" width={144} height={200} sizes="30px" className="h-full w-auto" style={{ ["--fall" as string]: "17cqh", animation: `drop-fall 0.8s ${0.45 + (k % 3) * 0.22}s cubic-bezier(.5,0,1,1) 2 both` }} data-motion />
            </At>
          ))}
          {/* splash rings on the soil */}
          {[0, 1, 2].map((k) => (
            <At key={`r${k}`} x={fx(fit, BED[0] - 3 + k * 3)} y={fy(fit, BED[1] - 9)} className="z-10">
              <span className="fx-ring" style={{ ["--delay" as string]: `${0.9 + k * 0.35}s` } as CSSProperties} />
            </At>
          ))}
        </>
      ) : null}
    </>
  );
}

const weeds: { src: string; at: [number, number]; h: string; flip?: boolean }[] = [
  { src: "/assets/maha3d/items/weed.webp", at: [37, 90], h: "11%" },
  { src: "/assets/maha3d/items/weed.webp", at: [67, 91], h: "10%", flip: true },
  { src: "/assets/maha3d/items/leaf.webp", at: [45, 80], h: "6%" },
  { src: "/assets/maha3d/items/leaf.webp", at: [61, 79], h: "5.5%", flip: true },
];

function Weeds({ fit, onDone }: { fit: Fit; onDone: () => void }) {
  const [gone, setGone] = useState<number[]>([]);
  useEffect(() => {
    if (gone.length === weeds.length) {
      const t = window.setTimeout(onDone, 500);
      return () => window.clearTimeout(t);
    }
  }, [gone, onDone]);
  return (
    <>
      <At x={fx(fit, 76)} y={fy(fit, 64)} h={fh(fit, "13%")} className="z-10 pointer-events-none">
        <Image src="/assets/maha3d/items/gloves.webp" alt="" width={600} height={500} sizes="200px" className="h-full w-auto drop-shadow-md" />
      </At>
      {weeds.map((w, k) => (
        <At key={k} x={fx(fit, w.at[0])} y={fy(fit, w.at[1])} h={fh(fit, w.h)} className="z-20">
          <button
            type="button"
            aria-label={k < 2 ? "اقتلع العشبة الضارة" : "أزل الورقة اليابسة"}
            disabled={gone.includes(k)}
            onClick={() => setGone((g) => [...g, k])}
            className={cn("relative h-full rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-[#FFF2D9]", !gone.includes(k) && "animate-[hint_1.8s_ease-in-out_infinite]")}
            style={gone.includes(k) ? { animation: "pluck 0.6s ease-in both" } : { animationDelay: `${k * 0.25}s` }}
            data-motion
          >
            {k === 0 && gone.length === 0 ? <TapHint label="نظّف الحوض" /> : null}
            <Image src={w.src} alt="" width={500} height={600} sizes="120px" className={cn("h-full w-auto", w.flip && "-scale-x-100")} />
          </button>
        </At>
      ))}
    </>
  );
}

const fruit: [number, number][] = [
  [46, 42],
  [58, 48],
  [52, 32],
];

function Harvest({ fit, src, onDone }: { fit: Fit; src: string; onDone: () => void }) {
  const [picked, setPicked] = useState<number[]>([]);
  useEffect(() => {
    if (picked.length === fruit.length) {
      const t = window.setTimeout(onDone, 800);
      return () => window.clearTimeout(t);
    }
  }, [picked, onDone]);
  return (
    <>
      <At x={fx(fit, 74)} y={fy(fit, 92)} h={fh(fit, "17%")} className="z-10 pointer-events-none">
        <Image key={`b${picked.length}`} src="/assets/maha3d/items/basket.webp" alt="" width={620} height={590} sizes="240px" className={cn("h-full w-auto drop-shadow-[0_10px_8px_rgb(60_40_10/0.3)]", picked.length > 0 && "anim-basket")} style={picked.length ? { animationDelay: "0.55s" } : undefined} />
        {picked.length ? (
          <Image src={src} alt="" width={600} height={600} sizes="120px" className="absolute bottom-[45%] left-1/2 h-[45%] w-auto -translate-x-1/2 anim-grow" key={picked.length} />
        ) : null}
      </At>
      {fruit.map(([x, y], k) => (
        <At key={k} x={fx(fit, x)} y={fy(fit, y)} h={fh(fit, "8.5%")} className="z-20">
          <button
            type="button"
            aria-label="اقطف الثمرة"
            disabled={picked.includes(k)}
            onClick={() => setPicked((p) => [...p, k])}
            className={cn("relative h-full rounded-full bg-[#FFF2D9]/40 p-1 outline-none ring-2 ring-[#FFF2D9]/70 backdrop-blur-[1px] focus-visible:ring-4", !picked.includes(k) && "animate-[hint_1.6s_ease-in-out_infinite]")}
            style={picked.includes(k) ? { ["--tx" as string]: `${fx(fit, 74) - fx(fit, x)}cqw`, ["--ty" as string]: `${fy(fit, 86) - fy(fit, y)}cqh`, animation: "to-basket-arc 0.75s cubic-bezier(.4,0,.6,1) both" } : { animationDelay: `${k * 0.3}s` }}
            data-motion
          >
            {k === 0 && picked.length === 0 ? <TapHint label="اقطف" /> : null}
            <Image src={src} alt="" width={600} height={600} sizes="120px" className="h-full w-auto" />
          </button>
        </At>
      ))}
    </>
  );
}
