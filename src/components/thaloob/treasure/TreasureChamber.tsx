"use client";

import { useEffect, useRef, useState } from "react";
import { finalMemory, finalPattern, finalPieces, levels, type Gem } from "@/data/treasure";
import { cn } from "@/lib/cn";
import { LevelShell, Nudge, useLevel, type LevelApi } from "./LevelShell";
import { PatternBoard } from "./PatternGate";
import { ART, GemImg, Sprite, THALOOB, Twinkle, shuffle } from "./pieces";

/**
 * Level 6: the treasure door has three locks that use everything learned on
 * the way: finish a pattern, repeat the order the door's gems glow, and lay
 * the map pieces in order of the steps drawn on them. Then the chest opens.
 */
export function TreasureChamber() {
  const api = useLevel(6, 3);
  return (
    <LevelShell level={levels[5]} api={api} prize={<Sprite src={ART.chestOpen} alt="" className="tq-pop h-36 w-auto" />}>
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center gap-4 px-3 pb-6 pt-[1vh]">
        <Locks n={api.round} />
        {api.round === 0 ? <PatternBoard r={finalPattern} api={api} seed={21} onSolved={api.next} compact /> : null}
        {api.round === 1 ? <GlowLock api={api} /> : null}
        {api.round === 2 ? <PiecesLock api={api} /> : null}
      </div>
    </LevelShell>
  );
}

function Locks({ n }: { n: number }) {
  const names = ["قفل النمط", "قفل الذاكرة", "قفل الخريطة"];
  return (
    <ol className="flex gap-2 sm:gap-4" aria-label="أقفال الباب">
      {names.map((t, i) => (
        <li key={t} className={cn("tq-lock", i < n && "is-open", i === n && "is-now")}>
          <Sprite src={ART.key} className={cn("h-7 w-auto sm:h-9", i > n && "opacity-40 grayscale")} />
          <span className="text-sm font-extrabold sm:text-base">{t}</span>
        </li>
      ))}
    </ol>
  );
}

function GlowLock({ api }: { api: LevelApi }) {
  const gems = Array.from(new Set(finalMemory)) as Gem[];
  const [phase, setPhase] = useState<"ready" | "show" | "repeat" | "done">("ready");
  const [lit, setLit] = useState<Gem | null>(null);
  const [step, setStep] = useState(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const show = () => {
    setPhase("show");
    setStep(0);
    finalMemory.forEach((g, i) => {
      timers.current.push(window.setTimeout(() => { setLit(g); api.sfx("step", gems.indexOf(g) * 3); }, 600 + i * 850));
      timers.current.push(window.setTimeout(() => setLit(null), 600 + i * 850 + 600));
    });
    timers.current.push(window.setTimeout(() => setPhase("repeat"), 600 + finalMemory.length * 850));
  };
  const tap = (g: Gem) => {
    if (phase !== "repeat") return;
    setLit(g);
    window.setTimeout(() => setLit((l) => (l === g ? null : l)), 280);
    if (finalMemory[step] === g) {
      api.sfx("step", gems.indexOf(g) * 3);
      if (step + 1 === finalMemory.length) {
        setPhase("done");
        api.sfx("open");
        window.setTimeout(api.next, 1500);
      } else setStep(step + 1);
    } else {
      api.sfx("oops");
      api.hint();
      window.setTimeout(show, 900);
    }
  };

  return (
    <>
      <Nudge text={{ ready: "ستضيء جواهر الباب بالترتيب. راقبها!", show: "راقب…", repeat: `دورك! (${(step + 1).toLocaleString("ar-EG")} من ${finalMemory.length.toLocaleString("ar-EG")})`, done: "انفتح القفل الثاني!" }[phase]} />
      {phase === "ready" ? (
        <button type="button" onClick={show} className="tq-cta" autoFocus>
          أرني
        </button>
      ) : null}
      <div className="flex gap-4 sm:gap-8" role="group" aria-label="جواهر الباب">
        {gems.map((g) => (
          <button key={g} type="button" onClick={() => tap(g)} disabled={phase !== "repeat"} className={cn("tq-choice tq-big", lit === g && "is-lit")}>
            <GemImg g={g} />
          </button>
        ))}
      </div>
    </>
  );
}

/**
 * The last lock: the treasure map was torn into three strips. Pick a strip,
 * then tap where it belongs; the dotted path and the edges show the way.
 */
function PiecesLock({ api }: { api: LevelApi }) {
  const order = shuffle(finalPieces, 4);
  const [sel, setSel] = useState<number | null>(null);
  const [placed, setPlaced] = useState<number[]>([]);
  const [bad, setBad] = useState<number | null>(null);
  const done = placed.length === finalPieces.length;

  const drop = (slot: number) => {
    if (done || sel === null || placed.includes(slot)) return;
    if (sel === slot) {
      api.sfx("good", placed.length * 2);
      const p = [...placed, slot];
      setPlaced(p);
      setSel(null);
      if (p.length === finalPieces.length) window.setTimeout(api.next, 1700);
    } else {
      api.sfx("oops");
      api.hint();
      setBad(slot);
      window.setTimeout(() => setBad(null), 600);
    }
  };

  return (
    <>
      <Nudge text={done ? "اكتملت الخريطة! الكنز هنا" : sel === null ? "الخريطة ممزقة! اختر قطعة" : "أين مكان هذه القطعة؟ المس مكانها"} />
      <ol className={cn("tq-mapline", done && "is-done")} aria-label="الخريطة">
        {finalPieces.map((n) => (
          <li key={n}>
            <button type="button" onClick={() => drop(n)} disabled={done || sel === null || placed.includes(n)} className={cn("tq-mapslot", placed.includes(n) && "is-full", sel !== null && !placed.includes(n) && "is-target", bad === n && "tq-shake")} aria-label={placed.includes(n) ? "قطعة في مكانها" : "مكان فارغ في الخريطة"}>
              {placed.includes(n) ? <Strip n={n} className="tq-pop" /> : null}
            </button>
          </li>
        ))}
        {done ? <Twinkle n={10} /> : null}
      </ol>
      <div className="flex gap-3 sm:gap-6" role="group" aria-label="قطع الخريطة">
        {order.map((n) => (
          <button key={n} type="button" onClick={() => { api.sfx("tap"); setSel(n); }} disabled={placed.includes(n) || done} aria-pressed={sel === n} className={cn("tq-piece", placed.includes(n) && "is-used", sel === n && "is-sel")} aria-label={`قطعة الخريطة ${n.toLocaleString("ar-EG")}`}>
            <Strip n={n} />
          </button>
        ))}
      </div>
      {done ? <Sprite src={THALOOB} alt="ثعلوب" className="tq-hop h-28 w-auto" /> : null}
    </>
  );
}

/** One of three vertical strips of the treasure map art. */
function Strip({ n, className }: { n: number; className?: string }) {
  return <span className={cn("tq-strip", className)} style={{ backgroundImage: `url(${ART.map})`, backgroundPosition: `${(n - 1) * 50}% 50%` }} aria-hidden />;
}
