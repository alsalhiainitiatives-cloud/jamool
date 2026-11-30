"use client";

import Image from "next/image";
import { useMemo, useState, type ReactNode } from "react";
import { Character } from "@/components/brand/Character";
import { sequences } from "@/data/garden";
import type { GardenValue } from "@/data/maha";
import { cn } from "@/lib/cn";
import { PrimaryAction, SoftRound } from "./Scene";

/** A calm sheet over the garden that holds one learning activity. */
export function ActivitySheet({ title, onClose, children, color }: { title: string; onClose: () => void; children: ReactNode; color: string }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#20302C]/45 p-3 backdrop-blur-[3px]" role="dialog" aria-modal="true" aria-label={title}>
      <div className="relative w-[min(46rem,100%)] animate-[soft-in_0.45s_var(--ease-soft)_both] rounded-[2rem] border border-[#e1d6ee] bg-[#fbf8fd] p-5 shadow-[0_30px_60px_-20px_rgb(32_48_44/0.6)] sm:p-8">
        <span aria-hidden className="absolute inset-x-8 top-0 h-1.5 rounded-b-full" style={{ background: color }} />
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-extrabold text-[#20302C] sm:text-3xl">{title}</h2>
          <SoftRound label="إغلاق" onClick={onClose} className="!size-12 shrink-0">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </SoftRound>
        </div>
        {children}
      </div>
    </div>
  );
}

/**
 * "Water the value": put the pictures in the right order. Tap the step that
 * comes next; a wrong pick just wobbles and stays, so there is no failure.
 */
export function SequenceActivity({ v, onDone, onClose }: { v: GardenValue; onDone: () => void; onClose: () => void }) {
  const seq = sequences[v.id];
  const shuffled = useMemo(() => {
    const order = seq.steps.map((_, k) => k);
    // a fixed, always-scrambled order (never the answer itself)
    return [order[2], order[0], order[3], order[1]];
  }, [seq]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [wobble, setWobble] = useState<number | null>(null);
  const done = placed.length === seq.steps.length;

  const pick = (k: number) => {
    if (placed.includes(k) || done) return;
    if (k === placed.length) {
      setPlaced((p) => [...p, k]);
    } else {
      setWobble(k);
      window.setTimeout(() => setWobble(null), 500);
    }
  };

  return (
    <ActivitySheet title={seq.prompt} onClose={onClose} color={v.color}>
      {/* the slots, in reading order */}
      <ol className="grid grid-cols-4 gap-2 sm:gap-3" aria-label="الترتيب">
        {seq.steps.map((_, slot) => {
          const k = placed[slot];
          return (
            <li key={slot} className={cn("flex aspect-[4/5] flex-col items-center justify-center rounded-[1.2rem] border-2 border-dashed p-2 text-center transition-colors", k !== undefined ? "border-transparent" : "border-[#20302C]/15")} style={k !== undefined ? { background: v.light } : undefined}>
              {k !== undefined ? (
                <span className="flex animate-[soft-in_0.35s_both] flex-col items-center gap-1">
                  <Image src={seq.steps[k].pic} alt="" width={360} height={360} sizes="120px" className="h-12 w-full object-contain sm:h-20" />
                  <span className="text-xs font-extrabold text-[#20302C] sm:text-base">{seq.steps[k].label}</span>
                </span>
              ) : (
                <span className="text-2xl font-extrabold text-[#20302C]/25">{(slot + 1).toLocaleString("ar-EG")}</span>
              )}
            </li>
          );
        })}
      </ol>

      {done ? (
        <div className="mt-6 flex flex-col items-center gap-4 text-center">
          <p className="text-2xl font-extrabold text-[#176D65]">أحسنت الترتيب! هيا نسقي النبتة.</p>
          <PrimaryAction onClick={onDone}>إلى الحديقة</PrimaryAction>
        </div>
      ) : (
        <>
          <p className="mt-5 text-center text-lg font-bold text-[#20302C]/70">ما الذي يأتي {placed.length === 0 ? "أولًا" : "بعد ذلك"}؟</p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {shuffled.map((k) =>
              placed.includes(k) ? (
                <span key={k} className="aspect-[4/5] rounded-[1.2rem] bg-[#20302C]/5" aria-hidden />
              ) : (
                <button
                  key={k}
                  type="button"
                  onClick={() => pick(k)}
                  className={cn("flex aspect-[4/5] flex-col items-center justify-center gap-1 rounded-[1.2rem] bg-white p-2 shadow-[0_4px_0_rgb(32_48_44/0.12)] transition-transform duration-200 hover:-translate-y-1 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#176D65]/40", wobble === k && "animate-[shake_0.5s_ease-in-out]")}
                >
                  <Image src={seq.steps[k].pic} alt="" width={360} height={360} sizes="140px" className="h-20 w-auto object-contain sm:h-24" />
                  <span className="text-base font-extrabold text-[#20302C] sm:text-lg">{seq.steps[k].label}</span>
                </button>
              ),
            )}
          </div>
          {wobble !== null ? <p className="mt-3 text-center text-base font-bold text-[#A8641B]">فكّر مرة أخرى، أيّها يأتي الآن؟</p> : null}
        </>
      )}
    </ActivitySheet>
  );
}

/**
 * "Harvest the value": a small real-life challenge at home. The child (or a
 * grown-up with them) confirms it; a colouring page is offered as a keepsake.
 */
export function ChallengeActivity({ v, onDone, onClose }: { v: GardenValue; onDone: () => void; onClose: () => void }) {
  return (
    <ActivitySheet title="تحدّي البيت" onClose={onClose} color={v.color}>
      <div className="grid items-center gap-5 sm:grid-cols-[auto_1fr]">
        <Character id="maha" decorative sizes="200px" className="mx-auto !h-40 !w-auto sm:!h-52" />
        <div>
          <p className="text-lg font-bold text-[#20302C]/70">جرّب قيمة {v.name} في بيتك اليوم:</p>
          <p className="mt-2 rounded-[1.2rem] px-5 py-4 text-2xl font-extrabold leading-relaxed text-[#20302C] sm:text-3xl" style={{ background: v.light }}>
            {v.daily}
          </p>
          <p className="mt-3 text-base text-[#20302C]/60">عندما تفعلها، عد إلى هنا واضغط «فعلتها!». يمكن لأحد والديك أن يساعدك.</p>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <PrimaryAction onClick={onDone}>فعلتها!</PrimaryAction>
        <a href={`/values/${v.id}/color`} className="inline-flex min-h-14 items-center gap-2 rounded-full bg-white px-6 text-lg font-extrabold text-[#20302C] shadow-[0_4px_0_rgb(32_48_44/0.12)]">
          <Image src="/assets/maha3d/items/pencils.webp" alt="" width={360} height={336} className="h-8 w-auto" />
          لوّن تذكارًا
        </a>
      </div>
    </ActivitySheet>
  );
}
