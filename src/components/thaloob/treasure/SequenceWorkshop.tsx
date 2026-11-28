"use client";

import { useEffect, useMemo, useState } from "react";
import { levels, sequenceRounds, type SeqRound } from "@/data/treasure";
import { cn } from "@/lib/cn";
import { LevelShell, Nudge, useLevel } from "./LevelShell";
import { ART, Sprite, Twinkle, shuffle } from "./pieces";

/** Level 4: put the pictures in order on the vault slots to turn the gears. */
export function SequenceWorkshop() {
  const api = useLevel(4, sequenceRounds.length);
  return (
    <LevelShell level={levels[3]} api={api} prize={<Sprite src={ART.gear} alt="" className="tq-spin h-28 w-auto" />}>
      <Workshop key={api.round} r={sequenceRounds[api.round]} seed={api.round + 5} api={api} />
    </LevelShell>
  );
}

function Workshop({ r, seed, api }: { r: SeqRound; seed: number; api: ReturnType<typeof useLevel> }) {
  const order = useMemo(() => {
    let s = shuffle(r.steps.map((_, i) => i), seed);
    if (s.every((v, i) => v === i)) s = [...s].reverse();
    return s;
  }, [r, seed]);
  const [slots, setSlots] = useState<(number | null)[]>(() => r.steps.map(() => null));
  const [bad, setBad] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const placed = new Set(slots.filter((s): s is number => s !== null));

  useEffect(() => {
    if (!solved) return;
    const t = window.setTimeout(api.next, 2000);
    return () => window.clearTimeout(t);
  }, [solved, api.next]);

  const put = (step: number) => {
    if (solved) return;
    const at = slots.indexOf(null);
    if (at < 0) return;
    api.sfx("tap", at * 2);
    const next = [...slots];
    next[at] = step;
    setSlots(next);
    setBad([]);
    if (next.every((s) => s !== null)) {
      const wrong = next.map((s, i) => (s === i ? -1 : i)).filter((i) => i >= 0);
      if (!wrong.length) {
        setSolved(true);
        window.setTimeout(() => api.sfx("open"), 300);
      } else {
        api.sfx("oops");
        api.hint();
        setBad(wrong);
        // the right ones stay, the others slide back to the bench
        window.setTimeout(() => {
          setSlots((cur) => cur.map((s, i) => (wrong.includes(i) ? null : s)));
          setBad([]);
        }, 900);
      }
    }
  };
  const takeBack = (i: number) => {
    if (solved || slots[i] === null) return;
    api.sfx("tap");
    setSlots(slots.map((s, k) => (k === i ? null : s)));
  };

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center gap-5 px-3 pb-6 pt-[2vh] sm:gap-8">
      <Nudge text={solved ? "تدور التروس…" : r.prompt} />
      <div className={cn("tq-vault", solved && "is-solved")}>
        <span className="tq-gear tq-gear-a" aria-hidden><Sprite src={ART.gear} className="h-full w-full" /></span>
        <span className="tq-gear tq-gear-b" aria-hidden><Sprite src={ART.gear} className="h-full w-full" /></span>
        <ol className="tq-slots" aria-label="الخانات بالترتيب">
          {slots.map((s, i) => (
            <li key={i}>
              <button type="button" onClick={() => takeBack(i)} disabled={s === null || solved} className={cn("tq-slot", s !== null && "is-full", bad.includes(i) && "tq-shake is-bad", solved && "is-good")} aria-label={s === null ? `الخانة ${(i + 1).toLocaleString("ar-EG")} فارغة` : `${r.steps[s].label}، أعده`}>
                <span className="tq-slot-no">{(i + 1).toLocaleString("ar-EG")}</span>
                {s !== null ? (
                  <span className="tq-pop flex h-full flex-col items-center justify-center gap-1">
                    <Sprite src={r.steps[s].pic} className="h-[70%] w-auto" />
                    <span className="text-sm font-extrabold text-[#20264D] sm:text-base">{r.steps[s].label}</span>
                  </span>
                ) : null}
                {solved ? <Twinkle n={5} /> : null}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="tq-bench" role="group" aria-label="الصور">
        {order.map((step) => (
          <button key={step} type="button" onClick={() => put(step)} disabled={placed.has(step) || solved} className={cn("tq-card", placed.has(step) && "is-used")}>
            <Sprite src={r.steps[step].pic} className="h-[72%] w-auto" />
            <span className="text-sm font-extrabold text-[#20264D] sm:text-base">{r.steps[step].label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
