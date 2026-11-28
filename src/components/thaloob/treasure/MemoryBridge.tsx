"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { levels, memoryRounds, memoryStones } from "@/data/treasure";
import { cn } from "@/lib/cn";
import { LevelShell, Nudge, useLevel } from "./LevelShell";
import { ART, Sprite, THALOOB, Twinkle } from "./pieces";

/** The six painted stones in bg-bridge (x, y centre and width, % of the painting). */
const STONES: [number, number, number][] = [
  [25, 78, 15],
  [39, 70, 13],
  [51, 63, 12],
  [63, 58.5, 11],
  [74, 55, 10],
  [84, 51.5, 9.5],
];

function makeSeq(len: number, seed: number) {
  const out: number[] = [];
  let s = seed * 7919 + 17;
  while (out.length < len) {
    s = (s * 16807) % 2147483647;
    const n = s % memoryStones;
    if (n !== out[out.length - 1]) out.push(n);
  }
  return out;
}

/** Level 2: watch the stones light up, then step on them in the same order. */
export function MemoryBridge() {
  const api = useLevel(2, memoryRounds.length);
  return (
    <LevelShell level={levels[1]} api={api} prize={<Sprite src={ART.stoneLit} alt="" className="h-28 w-auto" />}>
      <Bridge key={api.round} len={memoryRounds[api.round]} seed={api.round + 3} api={api} />
    </LevelShell>
  );
}

function Bridge({ len, seed, api }: { len: number; seed: number; api: ReturnType<typeof useLevel> }) {
  const [seq] = useState(() => makeSeq(len, seed));
  const [phase, setPhase] = useState<"ready" | "show" | "repeat" | "oops" | "done">("ready");
  const [lit, setLit] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [at, setAt] = useState<number | null>(null); // the stone Thaloob stands on
  const timers = useRef<number[]>([]);

  const show = useCallback(() => {
    timers.current.forEach(clearTimeout);
    setPhase("show");
    setStep(0);
    setAt(null);
    seq.forEach((n, i) => {
      timers.current.push(window.setTimeout(() => { setLit(n); api.sfx("step", n * 2); }, 700 + i * 800));
      timers.current.push(window.setTimeout(() => setLit(null), 700 + i * 800 + 560));
    });
    timers.current.push(window.setTimeout(() => setPhase("repeat"), 700 + seq.length * 800));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seq]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const tap = (n: number) => {
    if (phase !== "repeat") return;
    setLit(n);
    window.setTimeout(() => setLit((l) => (l === n ? null : l)), 300);
    if (seq[step] === n) {
      api.sfx("step", n * 2);
      setAt(n);
      if (step + 1 === seq.length) {
        setPhase("done");
        window.setTimeout(() => api.sfx("good"), 250);
        window.setTimeout(api.next, 1700);
      } else setStep(step + 1);
    } else {
      api.sfx("oops");
      api.hint();
      setPhase("oops");
      window.setTimeout(show, 1300);
    }
  };

  const msg = {
    ready: `ستضيء ${len.toLocaleString("ar-EG")} حجارة. هل أنت مستعد؟`,
    show: "راقب جيدًا…",
    repeat: `دورك! المس الحجارة بالترتيب (${(step + 1).toLocaleString("ar-EG")} من ${len.toLocaleString("ar-EG")})`,
    oops: "لا بأس! لنشاهد مرة أخرى",
    done: "عبر ثعلوب بأمان!",
  }[phase];

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-3 pt-[3vh]">
      <Nudge text={msg} />
      {phase === "ready" ? (
        <button type="button" onClick={show} className="tq-cta" autoFocus>
          أرني الحجارة
        </button>
      ) : null}
      {/* wide screens: the painted stones themselves light up and are tapped */}
      <div className="tq-cover only-wide-q" aria-hidden={false}>
        <span className="tq-hero-at" style={{ left: at === null ? (phase === "done" ? "93%" : "11%") : `${STONES[at][0]}%`, top: at === null ? (phase === "done" ? "50%" : "80%") : `${STONES[at][1] - 1}%` }}>
          <Sprite src={THALOOB} alt="ثعلوب" className={cn("tq-hero h-full w-auto", at !== null && "tq-hop-s")} key={`${at}-${phase}`} />
        </span>
        {STONES.map(([x, y, w], n) => (
          <button key={n} type="button" onClick={() => tap(n)} disabled={phase !== "repeat"} aria-label={`الحجر ${(n + 1).toLocaleString("ar-EG")}`} className={cn("tq-pstone", lit === n && "is-lit", phase === "repeat" && "is-ready")} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%` }}>
            <Sprite src={ART.stoneLit} className="tq-stone-glow h-full w-full" />
          </button>
        ))}
        {phase === "done" ? <span className="absolute" style={{ left: "93%", top: "44%", width: "8%", height: "14%" }}><Twinkle /></span> : null}
      </div>
      {/* tall screens: a row of stones */}
      <div className="tq-bridge only-tall-q" role="group" aria-label="حجارة الجسر">
        <span className={cn("tq-bank tq-bank-start", at === null && phase !== "done" && "has-hero")}>{at === null && phase !== "done" ? <Sprite src={THALOOB} alt="ثعلوب" className="tq-hero h-full w-auto" /> : null}</span>
        {Array.from({ length: memoryStones }, (_, n) => (
          <button
            key={n}
            type="button"
            onClick={() => tap(n)}
            disabled={phase !== "repeat"}
            aria-label={`الحجر ${(n + 1).toLocaleString("ar-EG")}`}
            className={cn("tq-stone", lit === n && "is-lit", phase === "repeat" && "is-ready")}
            style={{ ["--k" as string]: n }}
          >
            <Sprite src={ART.stone} className="absolute inset-0 h-full w-full" />
            <Sprite src={ART.stoneLit} className="tq-stone-glow absolute inset-0 h-full w-full" />
            {at === n && phase !== "done" ? <Sprite src={THALOOB} alt="ثعلوب" className="tq-hero tq-hop absolute bottom-[40%] left-1/2 h-[190%] w-auto -translate-x-1/2" /> : null}
          </button>
        ))}
        <span className="tq-bank tq-bank-end">
          {phase === "done" ? (
            <>
              <Sprite src={THALOOB} alt="ثعلوب" className="tq-hero tq-hop h-full w-auto" />
              <Twinkle />
            </>
          ) : null}
        </span>
      </div>
    </div>
  );
}
