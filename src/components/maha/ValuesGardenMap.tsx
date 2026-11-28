"use client";

import Link from "next/link";
import { Character } from "@/components/brand/Character";
import { Icon } from "@/components/jamool/icons";
import { RoundBtn } from "@/components/jamool/Reward";
import { gardenValues } from "@/data/maha";
import { cn } from "@/lib/cn";
import { GardenPlant, useGrowth, ValueBadge } from "./Garden";

/** Where each plot sits across the path, as a fraction of the width. */
const lanes = [0.5, 0.78, 0.28, 0.72, 0.24, 0.6];

/**
 * The Values Garden: a winding stepping-stone path through six garden
 * beds, one for each value. Each bed's plant grows with every activity the
 * child finishes there (story, game, colouring) until it blooms. Maha waits
 * at the garden gate.
 */
export function ValuesGardenMap() {
  const growth = useGrowth();
  const total = gardenValues.reduce((n, v) => n + growth(v).stage, 0);
  const max = gardenValues.length * 3;
  const ROW = 220;
  const H = ROW * gardenValues.length + 120;
  const path = gardenValues
    .map((_, k) => `${(lanes[k] * 1000).toFixed(0)} ${(k * ROW + 150).toFixed(0)}`)
    .reduce((d, pt, k) => {
      if (k === 0) return `M500 40 L${pt}`;
      const [x0, y0] = [lanes[k - 1] * 1000, (k - 1) * ROW + 150];
      const [x1, y1] = [lanes[k] * 1000, k * ROW + 150];
      return `${d} C ${x0} ${y0 + ROW / 2}, ${x1} ${y1 - ROW / 2}, ${x1} ${y1}`;
    }, "");

  return (
    <div className="relative min-h-[var(--stage)] overflow-hidden bg-[linear-gradient(180deg,#BDEBFF_0%,#DDF6E6_220px,#A9E07F_520px,#86CF63_100%)] pb-16">
      {/* soft clouds and hills, very few */}
      <span aria-hidden className="absolute -left-20 top-24 h-40 w-[60%] rounded-full bg-[#9AD873]/70 blur-2xl" />
      <span aria-hidden className="absolute -right-20 top-[38rem] h-48 w-[60%] rounded-full bg-[#7CC95A]/60 blur-2xl" />

      <div className="relative mx-auto max-w-4xl px-4 pt-5">
        <div className="flex items-center justify-between">
          <RoundBtn label="عالم مها" href="/art">
            <Icon name="home" />
          </RoundBtn>
          {/* the garden's growth */}
          <div className="flex items-center gap-2 rounded-full border-[3px] border-[#26213f] bg-white px-3 py-1.5 shadow-[0_4px_0_#26213f]" aria-label={`نمت الحديقة ${total} من ${max}`}>
            <span className="relative h-4 w-40 overflow-hidden rounded-full bg-[#E3E0EC] sm:w-56">
              <span className="absolute inset-y-0 right-0 rounded-full bg-[linear-gradient(90deg,#5DAA3A,#9BD67A)] transition-[width] duration-700" style={{ width: `${(total / max) * 100}%` }} />
            </span>
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden>
              <path d="M12 22 V12" stroke="#26213f" strokeWidth="4" strokeLinecap="round" />
              <path d="M12 22 V12" stroke="#5DAA3A" strokeWidth="2" strokeLinecap="round" />
              <path d="M12 13 C 11 7 6 5 2 6 C 3 11 7 13 12 13 Z M12 11 C 13 6 17 3 22 4 C 21 9 17 11 12 11 Z" fill="#7CC95A" stroke="#26213f" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* the gate */}
        <div className="relative mt-4 flex items-end justify-center gap-3">
          <Character id="maha" decorative priority sizes="220px" className="!h-36 !w-auto animate-[bob_2.4s_ease-in-out_infinite] sm:!h-44" />
          <div className="relative mb-8 rounded-[1.5rem] border-[3px] border-[#26213f] bg-white px-5 py-3 shadow-[0_4px_0_#26213f]">
            <p className="text-2xl font-extrabold text-[#2a1d0c] sm:text-3xl">حديقة القيم</p>
            <span aria-hidden className="absolute -right-2 bottom-4 size-4 rotate-45 border-b-[3px] border-r-[3px] border-[#26213f] bg-white" />
          </div>
        </div>

        {/* the path and the beds */}
        <div className="relative mx-auto mt-2 w-full max-w-[44rem]" style={{ height: `${H}px` }}>
          <svg viewBox={`0 0 1000 ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
            <path d={path} fill="none" stroke="#E9D3A3" strokeWidth="70" strokeLinecap="round" />
            <path d={path} fill="none" stroke="#F7E6C1" strokeWidth="52" strokeLinecap="round" />
            <path d={path} fill="none" stroke="#E2C78E" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 34" />
          </svg>
          {gardenValues.map((v, k) => {
            const g = growth(v);
            const left = lanes[k] * 100;
            return (
              <Link
                key={v.id}
                href={`/values/${v.id}`}
                className="group absolute flex w-44 -translate-x-1/2 flex-col items-center sm:w-52"
                style={{ left: `${left}%`, top: `${k * ROW + 10}px` }}
              >
                <span className="relative transition-transform duration-300 ease-[var(--ease-bounce)] group-hover:-translate-y-2 group-hover:scale-105">
                  <GardenPlant stage={g.stage} color={v.color} className="h-32 w-32 sm:h-36 sm:w-36" />
                  <span className="absolute -top-3 -right-10 sm:-right-12">
                    <ValueBadge v={v} size="sm" />
                  </span>
                </span>
                <span className="-mt-1 rounded-full border-[3px] border-[#26213f] px-4 py-1 text-lg font-extrabold text-white shadow-[0_4px_0_#26213f] sm:text-xl" style={{ background: v.color }}>
                  {v.name}
                </span>
                {/* three drops: one per activity */}
                <span className="mt-1.5 flex gap-1">
                  {g.steps.map((on, i) => (
                    <svg key={i} viewBox="0 0 20 24" width="18" height="22" aria-hidden className={cn(on ? "" : "opacity-35 grayscale")}>
                      <path d="M10 2 C 14 9 18 13 18 17 a8 8 0 0 1 -16 0 C 2 13 6 9 10 2 Z" fill="#7FD3FF" stroke="#26213f" strokeWidth="2.4" strokeLinejoin="round" />
                    </svg>
                  ))}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
