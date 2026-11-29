"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { WorldControlIcon as Icon } from "@/components/ui/WorldControlIcon";
import { RoundBtn, useReward, type RewardResult } from "@/components/jamool/Reward";
import { levelKey, levels, type Level, type LevelId } from "@/data/treasure";
import { badges } from "@/data/badges";
import { play, type Sfx } from "@/lib/game-sound";
import { treasure, useTreasure } from "@/lib/treasure-progress";
import { cn } from "@/lib/cn";

export const MAP = "/games/treasure";

/**
 * Round state for one level: resumes where the child left off, advances
 * round by round, and on the last round records the level once (stars by
 * how many rounds were solved without a hint) and unlocks the next one.
 */
export function useLevel(id: LevelId, total: number) {
  const t = useTreasure();
  const reward = useReward();
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<RewardResult | null>(null);
  const [helped, setHelped] = useState(0);
  const [ready, setReady] = useState(false);

  // resume (read once on mount, after hydration)
  useEffect(() => {
    const saved = t.round[id] ?? 0;
    setRound(saved > 0 && saved < total ? saved : 0);
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sfx = (s: Sfx, pitch = 0) => play(s, t.sound, pitch);

  const next = () => {
    if (round + 1 < total) {
      treasure.saveRound(id, round + 1);
      setRound(round + 1);
      return;
    }
    const stars = helped === 0 ? 3 : helped <= 2 ? 2 : 1;
    setResult(reward(levelKey(id), stars));
    treasure.finish(id);
    sfx("win");
  };

  const replay = () => {
    treasure.saveRound(id, 0);
    setRound(0);
    setHelped(0);
    setResult(null);
  };

  return { round, total, next, result, replay, sfx, sound: t.sound, ready, hint: () => setHelped((h) => h + 1) };
}

export type LevelApi = ReturnType<typeof useLevel>;

/**
 * The frame every level shares: painted scene, a quiet top bar (map, title,
 * round dots, sound, pause), the short tutorial before play, the pause
 * sheet, and the reward when the level is complete.
 */
export function LevelShell({ level, api, children, prize }: { level: Level; api: LevelApi; children: ReactNode; prize: ReactNode }) {
  const t = useTreasure();
  const [tutorial, setTutorial] = useState(true);
  const [paused, setPaused] = useState(false);
  const nextLevel = levels.find((l) => l.id === level.id + 1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !api.result) setPaused((p) => !p);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [api.result]);

  return (
    <div className="tq-stage relative isolate flex h-[calc(100svh-4.5rem)] min-h-[36rem] flex-col overflow-hidden bg-[#141936]" style={level.focus ? ({ ["--f0" as string]: level.focus[0], ["--f1" as string]: level.focus[1] } as CSSProperties) : undefined}>
      {level.focus ? (
        <div className="tq-backdrop -z-20" aria-hidden>
          <Image src={level.bg} alt="" fill sizes="50vw" className="object-cover" />
        </div>
      ) : null}
      <div className={cn("tq-cover -z-10", level.focus && "tq-focus")} aria-hidden>
        <Image src={level.bg} alt="" fill priority sizes="100vw" className="object-cover" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgb(14_18_48/0.45),transparent_22%,transparent_70%,rgb(14_18_48/0.35))]" />

      {/* top bar */}
      <div className="relative z-20 flex items-center justify-between gap-3 p-3 sm:p-5">
        <RoundBtn label="الخريطة" href={MAP} tone="dark">
          <Icon name="home" size={28} />
        </RoundBtn>
        <div className="flex min-w-0 flex-col items-center rounded-[1.4rem] bg-[#141936]/70 px-5 py-2 text-center text-[#FFF3DC] backdrop-blur-sm">
          <h1 className="truncate font-display text-xl font-extrabold sm:text-2xl">{level.title}</h1>
          <ol className="mt-1 flex gap-1.5" aria-label={`الجولة ${Math.min(api.round + 1, api.total)} من ${api.total}`}>
            {Array.from({ length: api.total }, (_, k) => (
              <li key={k} className={cn("h-2 rounded-full transition-all duration-500", k < api.round || api.result ? "w-5 bg-[#F7C84C]" : k === api.round ? "w-7 bg-[#5FE0E0]" : "w-2 bg-white/30")} />
            ))}
          </ol>
        </div>
        <div className="flex gap-2">
          <RoundBtn label={t.sound ? "إيقاف الصوت" : "تشغيل الصوت"} onClick={() => treasure.setSound(!t.sound)} tone="dark">
            <Icon name={t.sound ? "speaker" : "mute"} size={26} />
          </RoundBtn>
          <RoundBtn label="إيقاف مؤقت" onClick={() => setPaused(true)} tone="dark">
            <Icon name="pause" size={26} />
          </RoundBtn>
        </div>
      </div>

      {/* the level itself */}
      <div className={cn("min-h-0 flex-1 overflow-y-auto", (tutorial || paused || api.result) && "pointer-events-none")} aria-hidden={tutorial || paused || !!api.result}>
        {api.ready ? children : null}
      </div>

      {tutorial && !api.result ? (
        <Sheet>
          <div className="flex items-end gap-4">
            <Image src="/assets/characters/thaloob.webp" alt="" width={681} height={960} sizes="140px" className="h-32 w-auto shrink-0 sm:h-40" />
            <div className="text-start">
              <p className="font-display text-sm font-bold text-[#42B9BA]">{level.skill}</p>
              <h2 className="font-display text-3xl font-extrabold text-[#20264D]">{level.title}</h2>
              <p className="mt-2 text-lg font-bold leading-relaxed text-[#20264D]/80">{level.tutorial}</p>
            </div>
          </div>
          <button type="button" autoFocus onClick={() => { setTutorial(false); api.sfx("tap"); }} className="tq-cta mt-5">
            هيا نبدأ
            <Icon name="play" size={26} />
          </button>
        </Sheet>
      ) : null}

      {paused ? (
        <Sheet>
          <h2 className="font-display text-3xl font-extrabold text-[#20264D]">استراحة قصيرة</h2>
          <p className="mt-1 text-lg font-bold text-[#20264D]/70">لعبتك محفوظة، عُد متى شئت.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button type="button" autoFocus onClick={() => setPaused(false)} className="tq-cta">
              أكمل اللعب
              <Icon name="play" size={26} />
            </button>
            <RoundBtn label="ابدأ المستوى من جديد" onClick={() => { api.replay(); setPaused(false); }} big>
              <Icon name="replay" size={30} />
            </RoundBtn>
            <RoundBtn label="الخريطة" href={MAP} big>
              <Icon name="home" size={30} />
            </RoundBtn>
          </div>
        </Sheet>
      ) : null}

      {api.result ? (
        <Sheet wide>
          <div className="tq-prize">{prize}</div>
          <h2 className="font-display text-3xl font-extrabold text-[#20264D] sm:text-4xl">{level.reward}</h2>
          <div className="mt-2 flex justify-center gap-1" aria-label={`${api.result.stars} من ٣ نجوم`}>
            {[0, 1, 2].map((k) => (
              <span key={k} className={cn("tq-star", k < api.result!.stars ? "is-on" : "opacity-25 grayscale")} style={{ animationDelay: `${0.5 + k * 0.25}s` }}>
                <Icon name="star" size={40} />
              </span>
            ))}
          </div>
          {api.result.points ? <p className="mt-1 font-display text-lg font-extrabold text-[#C0761F]">+{api.result.points.toLocaleString("ar-EG")} نقطة</p> : null}
          {api.result.unlocked.length ? (
            <p className="mt-2 rounded-full bg-[#FFF3DC] px-4 py-1.5 text-lg font-extrabold text-[#20264D]">وسام جديد: {api.result.unlocked.map((b) => badges.find((x) => x.id === b.id)?.name).join("، ")}</p>
          ) : null}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {nextLevel ? (
              <a href={`${MAP}/${nextLevel.id}`} className="tq-cta">
                {nextLevel.title}
                <Icon name="next" size={26} />
              </a>
            ) : (
              <a href={MAP} className="tq-cta">
                إلى الخريطة
                <Icon name="next" size={26} />
              </a>
            )}
            <RoundBtn label="العب مرة أخرى" onClick={api.replay} big>
              <Icon name="replay" size={30} />
            </RoundBtn>
            <RoundBtn label="الخريطة" href={MAP} big>
              <Icon name="home" size={30} />
            </RoundBtn>
          </div>
        </Sheet>
      ) : null}
    </div>
  );
}

function Sheet({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="absolute inset-0 z-40 grid place-items-center bg-[#0E1230]/45 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true">
      <div className={cn("tq-sheet flex flex-col items-center rounded-[2rem] bg-[#FFF8EA] p-6 text-center shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)] sm:p-8", wide ? "w-[min(34rem,94vw)]" : "w-[min(30rem,94vw)]")}>{children}</div>
    </div>
  );
}

/** A big friendly tap hint over the element the child should try next. */
export function Nudge({ text }: { text: string }) {
  return <p className="tq-nudge mx-auto w-fit rounded-full bg-[#141936]/80 px-5 py-2 text-center font-display text-lg font-extrabold text-[#FFF3DC] backdrop-blur-sm sm:text-xl">{text}</p>;
}
