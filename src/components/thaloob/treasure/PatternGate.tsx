"use client";

import { useEffect, useMemo, useState } from "react";
import { levels, patternAt, patternRounds, type Gem, type PatternRound } from "@/data/treasure";
import { cn } from "@/lib/cn";
import { LevelShell, Nudge, useLevel, type LevelApi } from "./LevelShell";
import { ART, GemImg, Sprite, Twinkle, shuffle } from "./pieces";

/** Level 1: complete the repeating row of gems to open the ancient gate. */
export function PatternGate() {
  const api = useLevel(1, patternRounds.length);
  return (
    <LevelShell level={levels[0]} api={api} prize={<Sprite src={ART.key} alt="" className="h-28 w-auto" />}>
      <PatternBoard key={api.round} r={patternRounds[api.round]} api={api} seed={api.round + 1} onSolved={api.next} />
    </LevelShell>
  );
}

/**
 * The board is reused by the final chamber. Tapping a gem places it in the
 * next empty socket if it fits the rule; a wrong gem wiggles back, and after
 * two tries the repeating group glows as a hint.
 */
export function PatternBoard({ r, api, seed, onSolved, compact }: { r: PatternRound; api: LevelApi; seed: number; onSolved: () => void; compact?: boolean }) {
  const [filled, setFilled] = useState<Record<number, Gem>>({});
  const [wrong, setWrong] = useState<{ g: Gem; n: number } | null>(null);
  const [misses, setMisses] = useState(0);
  const [solved, setSolved] = useState(false);
  const choices = useMemo(() => shuffle(r.choices, seed), [r, seed]);
  const nextSlot = r.missing.find((i) => !filled[i]);
  const hint = misses >= 2;

  useEffect(() => {
    if (!solved) return;
    const t = window.setTimeout(onSolved, 1500);
    return () => window.clearTimeout(t);
  }, [solved, onSolved]);

  const pick = (g: Gem) => {
    if (nextSlot === undefined || solved) return;
    if (patternAt(r, nextSlot) === g) {
      const f = { ...filled, [nextSlot]: g };
      setFilled(f);
      setWrong(null);
      api.sfx("good", nextSlot);
      if (r.missing.every((i) => f[i])) {
        setSolved(true);
        window.setTimeout(() => api.sfx("open"), 400);
      }
    } else {
      setWrong({ g, n: Date.now() });
      setMisses((m) => {
        if (m + 1 === 2) api.hint();
        return m + 1;
      });
      api.sfx("oops");
    }
  };

  return (
    <div className={cn("relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-3", compact ? "gap-5" : "gap-8 pt-[11vh] sm:gap-12")}>
      <div className={cn("tq-gate-row", solved && "is-solved")} style={{ ["--n" as string]: r.length }}>
        {Array.from({ length: r.length }, (_, i) => {
          const missing = r.missing.includes(i);
          const g = missing ? filled[i] : patternAt(r, i);
          const isNext = i === nextSlot;
          return (
            <span key={i} className={cn("tq-socket", isNext && "is-next", hint && i < r.rule.length && "is-hint")} aria-label={g ? undefined : "مكان فارغ"}>
              {g ? (
                <span className={cn("absolute inset-[10%]", missing && "tq-pop")}>
                  <GemImg g={g} />
                  {missing ? <Twinkle n={6} /> : null}
                </span>
              ) : (
                <span className="tq-qmark" aria-hidden>
                  ؟
                </span>
              )}
            </span>
          );
        })}
      </div>
      {!solved ? <Nudge text={hint ? "انظر إلى الجواهر المضيئة: إنها تتكرر!" : "أيّ جوهرة تأتي بعد ذلك؟"} /> : <Nudge text="أحسنت! انظر كيف تتحرك البوابة" />}
      <div className="flex flex-wrap justify-center gap-3 sm:gap-5" role="group" aria-label="الجواهر">
        {choices.map((g) => (
          <button key={`${g}-${wrong?.g === g ? wrong.n : 0}`} type="button" onClick={() => pick(g)} disabled={solved} className={cn("tq-choice", wrong?.g === g && "tq-shake")}>
            <GemImg g={g} />
          </button>
        ))}
      </div>
    </div>
  );
}
