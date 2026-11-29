"use client";

import { useEffect, useMemo, useState } from "react";
import { WorldControlIcon as Icon } from "@/components/ui/WorldControlIcon";
import { levels, shadowRounds, type ShadowRound } from "@/data/treasure";
import { cn } from "@/lib/cn";
import { LevelShell, Nudge, useLevel } from "./LevelShell";
import { ART, Sprite, Twinkle, shuffle } from "./pieces";

/** Level 5: match each object to its shadow; in the last round, turn it to fit. */
export function ShadowMystery() {
  const api = useLevel(5, shadowRounds.length);
  return (
    <LevelShell level={levels[4]} api={api} prize={<Sprite src={ART.map} alt="" className="h-32 w-auto" />}>
      <Shadows key={api.round} r={shadowRounds[api.round]} seed={api.round + 11} api={api} />
    </LevelShell>
  );
}

function Shadows({ r, seed, api }: { r: ShadowRound; seed: number; api: ReturnType<typeof useLevel> }) {
  const wall = useMemo(() => shuffle(r.items, seed), [r, seed]);
  const tray = useMemo(() => shuffle(r.items, seed + 3), [r, seed]);
  // the shadow's turn (in quarter turns); objects start upright
  const turns = useMemo(() => Object.fromEntries(r.items.map((it, i) => [it.id, r.rotate ? [1, 2, 3][(i + seed) % 3] : 0])), [r, seed]);
  const [rot, setRot] = useState<Record<string, number>>({});
  const [sel, setSel] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [bad, setBad] = useState<{ id: string; n: number } | null>(null);
  const solved = done.length === r.items.length;

  useEffect(() => {
    if (!solved) return;
    api.sfx("open");
    const t = window.setTimeout(api.next, 1800);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved]);

  const choose = (id: string) => {
    if (done.includes(id)) return;
    api.sfx("tap");
    setSel(id);
  };
  const turn = () => {
    if (!sel) return;
    api.sfx("tap", 4);
    setRot((r0) => ({ ...r0, [sel]: ((r0[sel] ?? 0) + 1) % 4 }));
  };
  const drop = (id: string) => {
    if (!sel || done.includes(id)) return;
    if (sel === id && (rot[sel] ?? 0) === turns[id]) {
      api.sfx("good", done.length * 2);
      setDone([...done, id]);
      setSel(null);
    } else {
      api.sfx("oops");
      api.hint();
      setBad({ id, n: Date.now() });
    }
  };

  const selected = r.items.find((it) => it.id === sel);
  const msg = solved
    ? "أضاءت القاعة!"
    : !sel
      ? "اختر شيئًا من الأسفل"
      : r.rotate && (rot[sel] ?? 0) !== turns[sel]
        ? `أدِر ${selected?.label} حتى يشبه ظله، ثم المس الظل`
        : `أين ظل ${selected?.label}؟ المسه على الجدار`;

  return (
    <div className={cn("relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center gap-5 px-3 pb-6 pt-[2vh] sm:gap-7", solved && "tq-lights-on")}>
      <Nudge text={msg} />
      <div className="tq-wall" role="group" aria-label="الظلال على الجدار">
        {wall.map((it) => {
          const ok = done.includes(it.id);
          return (
            <button key={`${it.id}-${bad?.id === it.id ? bad.n : 0}`} type="button" onClick={() => drop(it.id)} disabled={!sel || ok} aria-label={ok ? it.label : "ظل"} className={cn("tq-shadow", ok && "is-done", bad?.id === it.id && "tq-shake", sel && !ok && "is-target")}>
              <Sprite src={it.pic} className="tq-shadow-img h-full w-full" style={{ transform: `rotate(${turns[it.id] * 90}deg)` }} />
              {ok ? <Twinkle n={6} /> : null}
            </button>
          );
        })}
      </div>
      <div className="flex items-end gap-4">
        <div className="tq-tray" role="group" aria-label="الأشياء">
          {tray.map((it) => (
            <button key={it.id} type="button" onClick={() => choose(it.id)} disabled={done.includes(it.id)} aria-pressed={sel === it.id} aria-label={it.label} className={cn("tq-thing", sel === it.id && "is-sel", done.includes(it.id) && "is-used")}>
              <Sprite src={it.pic} className="h-full w-full transition-transform duration-300" style={{ transform: `rotate(${(rot[it.id] ?? 0) * 90}deg)` }} />
            </button>
          ))}
        </div>
        {r.rotate ? (
          <button type="button" onClick={turn} disabled={!sel} className="tq-soft flex items-center gap-2" aria-label="أدِر الشيء المختار">
            <Icon name="replay" size={26} />
            أدِر
          </button>
        ) : null}
      </div>
    </div>
  );
}
