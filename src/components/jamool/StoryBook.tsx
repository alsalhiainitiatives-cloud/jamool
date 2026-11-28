"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Character } from "@/components/brand/Character";
import { lookup, storyGames, type WordInfo } from "@/data/story-extras";
import type { Story } from "@/data/stories";
import { worldByHero } from "@/data/worlds";
import { cn } from "@/lib/cn";
import { Icon } from "./icons";
import { RoundBtn, useReward, type RewardResult } from "./Reward";
import { Social } from "./Social";
import { StoryGame } from "./StoryGame";
import { StoryScene } from "./StoryScene";
import { say, useArabicVoice } from "./voice";

/* ------------------------------------------------------------ helpers */

const TURN_MS = 900;

function useWide() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

/** Words per line grow smaller as readers grow older. */
const ageType: Record<Story["age"], number> = { "3-5": 6.4, "6-8": 5.1, "9-12": 4.3 };

/* --------------------------------------------------------- the book */

type Face = ReactNode;

/**
 * A luxurious picture book. On wide screens it opens as a two-page spread
 * (picture on the right, words on the left) and pages turn in 3D around
 * the spine; on phones it is a single page that turns the same way.
 * Every word can be tapped for its meaning, the story can read itself
 * aloud word by word, and at the end there is a game and a reward.
 */
export function StoryBook({ story }: { story: Story }) {
  const world = worldByHero[story.hero];
  const wide = useWide();
  const voice = useArabicVoice();
  const reward = useReward();
  const [opened, setOpened] = useState(false);
  const [at, setAt] = useState(0);
  const [turn, setTurn] = useState<{ dir: 1 | -1; go: boolean } | null>(null);
  const [reading, setReading] = useState(false);
  const [spoken, setSpoken] = useState<number | null>(null);
  const [scale, setScale] = useState(1);
  const [word, setWord] = useState<{ text: string; info?: WordInfo } | null>(null);
  const [game, setGame] = useState(false);
  const [readReward, setReadReward] = useState<RewardResult | null>(null);
  const shell = useRef<HTMLDivElement>(null);
  const pages = story.pages;
  const fs = ageType[story.age] * scale;

  /* faces ------------------------------------------------------------ */
  const textFace = (k: number) => (
    <TextPage text={pages[k]} n={k + 1} size={fs} color={world.deep} spokenAt={reading && k === currentTextPage() ? spoken : null} onWord={(t, info) => setWord({ text: t, info })} />
  );
  const titleFace = (
    <Paper>
      <div className="flex h-full flex-col items-center justify-center gap-[3cqw] p-[8cqw] text-center">
        <span className="text-[3.6cqw] font-bold" style={{ color: world.deep }}>
          حكاية من عالم جمّول
        </span>
        <h1 className="text-[9cqw] font-extrabold leading-tight text-[#2a1d0c]">{story.title}</h1>
        <span aria-hidden className="h-[0.6cqw] w-[24cqw] rounded-full" style={{ background: world.color }} />
        <div className="h-[46cqh]">
          <Character id={story.hero} decorative sizes="360px" className="!h-full !w-auto" />
        </div>
      </div>
    </Paper>
  );
  const introFace = (
    <Paper>
      <div className="flex h-full flex-col items-center justify-center gap-[4cqw] p-[9cqw] text-center">
        <p className="text-[5.4cqw] font-bold leading-relaxed text-[#2a1d0c]">{story.summary}</p>
        <div className="flex gap-[3cqw] text-[3.8cqw] font-bold text-[#6b5536]">
          <span className="rounded-full bg-[#F4EEE3] px-[3cqw] py-[1cqw]">{story.pages.length.toLocaleString("ar-EG")} صفحات</span>
          <span className="rounded-full bg-[#F4EEE3] px-[3cqw] py-[1cqw]">{story.minutes.toLocaleString("ar-EG")} دقائق</span>
        </div>
        <span className="text-[9cqw]" aria-hidden>
          📖
        </span>
      </div>
    </Paper>
  );
  const endRight = (
    <div className="@container relative size-full overflow-hidden" style={{ background: `radial-gradient(90% 80% at 50% 45%, ${world.light} 0%, ${world.color} 100%)` }}>
      <div className="flex h-full flex-col items-center justify-center gap-[3cqw] p-[8cqw] text-center">
        <p className="text-[12cqw] font-extrabold text-white [text-shadow:0_1cqw_0_rgb(0_0_0/0.15)]">النهاية</p>
        <div className="h-[42cqh]">
          <Character id={story.hero} decorative sizes="360px" className="!h-full !w-auto animate-[bob_1.6s_ease-in-out_infinite]" />
        </div>
        <p className="rounded-[3cqw] bg-white/90 px-[5cqw] py-[3cqw] text-[4.6cqw] font-extrabold leading-relaxed text-[#2a1d0c]">💛 {story.lesson}</p>
      </div>
    </div>
  );
  const endLeft = (
    <Paper>
      <div className="flex h-full flex-col items-center justify-center gap-[5cqw] p-[8cqw] text-center">
        {readReward?.points ? (
          <p className="animate-pop text-[6cqw] font-extrabold text-[#E0562A]">
            <span className="inline-flex items-center gap-[1.5cqw]" dir="ltr">
              +{readReward.points.toLocaleString("ar-EG")} <Icon name="star" size={28} className="text-[#FFC43D]" />
            </span>
          </p>
        ) : null}
        <button
          type="button"
          onClick={() => setGame(true)}
          className="group flex flex-col items-center gap-[2cqw]"
          aria-label={storyGames[story.slug]?.title ?? "هيا نلعب"}
        >
          <span className="grid size-[30cqw] place-items-center rounded-full bg-[#F5A63A] text-white shadow-[0_2cqw_0_#B8650E] transition-transform duration-300 ease-[var(--ease-bounce)] group-hover:scale-105 group-active:translate-y-[1cqw]">
            <span className="animate-[wiggle_1.6s_ease-in-out_infinite]">
              <Icon name="game" size={96} />
            </span>
          </span>
          <span className="text-[6cqw] font-extrabold text-[#2a1d0c]">{storyGames[story.slug]?.title ?? "هيا نلعب"}</span>
        </button>
        <button type="button" onClick={() => flipTo(0)} aria-label="من البداية" className="grid size-[13cqw] place-items-center rounded-full bg-[#F4EEE3] text-[#6b5536] transition-transform hover:scale-110">
          <Icon name="replay" size={30} />
        </button>
      </div>
    </Paper>
  );

  // Wide: spreads of [right, left]. Narrow: single pages.
  const spreads: [Face, Face][] = useMemo(
    () => [[titleFace, introFace], ...pages.map((_, k) => [<StoryScene key={k} story={story} text={pages[k]} index={k} />, textFace(k)] as [Face, Face]), [endRight, endLeft]],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [story, fs, reading, spoken, readReward, world, at],
  );
  const singles: Face[] = useMemo(
    () => [
      titleFace,
      ...pages.map((_, k) => (
        <div key={k} className="flex size-full flex-col bg-[#FFFBF2]">
          <div className="h-[55%] [container-type:size]">
            <StoryScene story={story} text={pages[k]} index={k} />
          </div>
          <div className="min-h-0 flex-1">{textFace(k)}</div>
        </div>
      )),
      endRight,
      endLeft,
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [story, fs, reading, spoken, readReward, world, at],
  );
  const count = wide ? spreads.length : singles.length;
  const last = count - 1;

  function currentTextPage() {
    return wide ? at - 1 : at - 1;
  }

  /* turning ---------------------------------------------------------- */
  const flip = useCallback(
    (dir: 1 | -1) => {
      if (turn) return;
      const to = at + dir;
      if (to < 0 || to > last) return;
      setWord(null);
      setTurn({ dir, go: false });
      requestAnimationFrame(() => requestAnimationFrame(() => setTurn({ dir, go: true })));
      window.setTimeout(() => {
        setAt(to);
        setTurn(null);
      }, TURN_MS);
    },
    [at, last, turn],
  );
  const flipTo = (k: number) => {
    setAt(Math.max(0, Math.min(k, last)));
    setReading(false);
  };

  // keep position sane when switching layouts
  useEffect(() => setAt((a) => Math.min(a, last)), [last]);

  // reward the first time the end is reached
  useEffect(() => {
    if (at === last && opened && !readReward) setReadReward(reward(`story:${story.slug}`, 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, last, opened]);

  // read aloud: page by page, highlighting each word, turning by itself
  useEffect(() => {
    const k = currentTextPage();
    if (!reading || turn || !voice) return;
    if (k < 0 || k >= pages.length) {
      if (k < 0) flip(1);
      else setReading(false);
      return;
    }
    setSpoken(0);
    const u = say(voice, pages[k], { onWord: (i) => setSpoken(i), onEnd: () => window.setTimeout(() => flip(1), 500) });
    return () => {
      if (u) u.onend = null;
      speechSynthesis.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reading, at, turn, voice]);

  // keyboard: left = forward in an Arabic book
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!opened || game) return;
      if (e.key === "ArrowLeft") flip(1);
      if (e.key === "ArrowRight") flip(-1);
      if (e.key === "Escape") setWord(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flip, opened, game]);

  const swipe = useRef<number | null>(null);

  /* render ----------------------------------------------------------- */
  return (
    <div ref={shell} className="relative flex min-h-[calc(100svh-5rem)] flex-col overflow-hidden" style={{ background: `radial-gradient(70% 60% at 50% 40%, ${world.color} 0%, ${world.page} 60%, color-mix(in oklab, ${world.page} 70%, #120a02) 100%)` }}>
      {/* toolbar: icons only */}
      <div className="safe-x relative z-30 flex items-center justify-between gap-3 px-4 pt-4 sm:px-8">
        <RoundBtn label="عالم جمّول" href="/stories">
          <Icon name="home" />
        </RoundBtn>
        <div className={cn("flex items-center gap-2 transition-opacity sm:gap-3", opened ? "opacity-100" : "pointer-events-none opacity-0")}>
          <RoundBtn label="تصغير الخط" onClick={() => setScale((s) => Math.max(0.8, +(s - 0.1).toFixed(2)))}>
            <Icon name="textDown" />
          </RoundBtn>
          <RoundBtn label="تكبير الخط" onClick={() => setScale((s) => Math.min(1.4, +(s + 0.1).toFixed(2)))}>
            <Icon name="textUp" />
          </RoundBtn>
          <RoundBtn label={reading ? "أوقف القراءة" : "اقرأ لي"} tone={reading ? "brand" : "light"} onClick={() => (voice ? setReading(!reading) : setWord({ text: "🔇" }))}>
            <Icon name={reading ? "pause" : "speaker"} />
          </RoundBtn>
          <RoundBtn label="ملء الشاشة" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : shell.current?.requestFullscreen())}>
            <Icon name="full" />
          </RoundBtn>
        </div>
      </div>

      {/* the book */}
      <div className="relative flex flex-1 items-center justify-center px-3 py-4 sm:px-8">
        {!opened ? (
          <ClosedBook story={story} onOpen={() => setOpened(true)} />
        ) : (
          <div
            className={cn("relative animate-pop", wide ? "aspect-[3/2] w-[min(92vw,calc((100svh-17.5rem)*1.5),88rem)]" : "aspect-[3/4.4] w-[min(94vw,calc((100svh-15rem)*0.68))]")}
            style={{ perspective: "2600px" }}
            onPointerDown={(e) => (swipe.current = e.clientX)}
            onPointerUp={(e) => {
              if (swipe.current === null) return;
              const dx = e.clientX - swipe.current;
              swipe.current = null;
              if (Math.abs(dx) > 50) flip(dx > 0 ? 1 : -1);
            }}
          >
            {/* hard cover edges and page block */}
            <span aria-hidden className="absolute -inset-[1.4%] rounded-[1.6%] shadow-[0_40px_70px_-25px_rgb(0_0_0/0.7)]" style={{ background: world.deep }} />
            <span aria-hidden className="absolute -bottom-[1%] inset-x-[0.6%] h-[2%] rounded-b-[1%] bg-[repeating-linear-gradient(180deg,#efe6d4_0_2px,#d8ccb3_2px_3px)]" />

            {wide ? <Spread spreads={spreads} at={at} turn={turn} /> : <Single pages={singles} at={at} turn={turn} />}

            {/* corner hints */}
            {at < last ? <span aria-hidden className="pointer-events-none absolute bottom-0 left-0 size-[7%] rounded-tr-[40%] bg-[linear-gradient(45deg,transparent_45%,rgb(0_0_0/0.12)_50%,#fffaf0_55%)] opacity-80" /> : null}
          </div>
        )}
      </div>

      {/* page arrows + progress */}
      {opened ? (
        <div className="safe-b relative z-30 flex items-center justify-center gap-4 px-4 pb-5">
          <RoundBtn label="الصفحة السابقة" onClick={() => flip(-1)} big>
            <Icon name="prev" size={30} />
          </RoundBtn>
          <div className="flex items-center gap-1.5" aria-label={`صفحة ${at + 1} من ${count}`}>
            {Array.from({ length: count }, (_, k) => (
              <button key={k} type="button" aria-label={`اذهب إلى ${k + 1}`} onClick={() => flipTo(k)} className={cn("h-2.5 rounded-full transition-all duration-300", k === at ? "w-8 bg-white" : "w-2.5 bg-white/40 hover:bg-white/70")} />
            ))}
          </div>
          <RoundBtn label="الصفحة التالية" onClick={() => flip(1)} tone="brand" big>
            <Icon name="next" size={30} />
          </RoundBtn>
        </div>
      ) : null}

      {/* likes and stickers under the book */}
      {opened ? (
        <div className="relative z-20 mx-auto w-[min(56rem,94vw)] pb-10">
          <Social id={`story:${story.slug}`} dark />
        </div>
      ) : null}

      {word ? <WordCard word={word} color={world.color} voice={voice} onClose={() => setWord(null)} /> : null}
      {game ? <StoryGame story={story} voice={voice} onClose={() => setGame(false)} /> : null}
    </div>
  );
}

/* --------------------------------------------------------- spreads */

function Spread({ spreads, at, turn }: { spreads: [Face, Face][]; at: number; turn: { dir: 1 | -1; go: boolean } | null }) {
  const cur = spreads[at];
  const nxt = turn ? spreads[at + turn.dir] : null;
  // Under the moving leaf: the side it uncovers shows the new spread.
  const right = turn?.dir === -1 && nxt ? nxt[0] : cur[0];
  const left = turn?.dir === 1 && nxt ? nxt[1] : cur[1];
  return (
    <div className="absolute inset-0 [transform-style:preserve-3d]">
      <Half side="right">{right}</Half>
      <Half side="left">{left}</Half>
      {/* spine shadow */}
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-[8%] -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgb(0_0_0/0.18)_45%,rgb(0_0_0/0.28)_50%,rgb(0_0_0/0.18)_55%,transparent)]" />
      {turn && nxt ? (
        <Leaf
          side={turn.dir === 1 ? "left" : "right"}
          angle={turn.go ? (turn.dir === 1 ? 180 : -180) : 0}
          front={turn.dir === 1 ? cur[1] : cur[0]}
          back={turn.dir === 1 ? nxt[0] : nxt[1]}
        />
      ) : null}
    </div>
  );
}

function Half({ side, children }: { side: "left" | "right"; children: ReactNode }) {
  return (
    <div className={cn("absolute inset-y-0 w-1/2 overflow-hidden bg-[#FFFBF2] [container-type:size]", side === "right" ? "right-0 rounded-l-[1%]" : "left-0 rounded-r-[1%]")}>
      <div className="@container size-full">{children}</div>
    </div>
  );
}

function Leaf({ side, angle, front, back }: { side: "left" | "right"; angle: number; front: ReactNode; back: ReactNode }) {
  return (
    <div
      className={cn("absolute inset-y-0 z-20 w-1/2 [transform-style:preserve-3d]", side === "left" ? "left-0 origin-right" : "right-0 origin-left")}
      style={{ transform: `rotateY(${angle}deg)`, transition: `transform ${TURN_MS}ms cubic-bezier(0.45, 0.05, 0.3, 1)` }}
    >
      <div className="absolute inset-0 overflow-hidden bg-[#FFFBF2] [backface-visibility:hidden] [container-type:size]">
        <div className="@container size-full">{front}</div>
        <span aria-hidden className="absolute inset-0 animate-[leafshade_0.9s_ease-in-out] bg-black opacity-0" />
      </div>
      <div className="absolute inset-0 overflow-hidden bg-[#FFFBF2] [backface-visibility:hidden] [container-type:size] [transform:rotateY(180deg)]">
        <div className="@container size-full">{back}</div>
        <span aria-hidden className="absolute inset-0 animate-[leafshade_0.9s_ease-in-out] bg-black opacity-0" />
      </div>
    </div>
  );
}

function Single({ pages, at, turn }: { pages: Face[]; at: number; turn: { dir: 1 | -1; go: boolean } | null }) {
  const nxt = turn ? pages[at + turn.dir] : null;
  // forward: the current page lifts away over the right edge; back: the previous page swings back in
  const under = turn?.dir === 1 && nxt ? nxt : pages[at];
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[1.5%] [transform-style:preserve-3d]">
      <div className="absolute inset-0 bg-[#FFFBF2] [container-type:size]">
        <div className="@container size-full">{under}</div>
      </div>
      {turn && nxt ? (
        <div
          className="absolute inset-0 z-20 origin-right [transform-style:preserve-3d]"
          style={{
            transform: `rotateY(${turn.dir === 1 ? (turn.go ? 120 : 0) : turn.go ? 0 : 120}deg)`,
            opacity: turn.dir === 1 ? (turn.go ? 0 : 1) : turn.go ? 1 : 0,
            transition: `transform ${TURN_MS}ms cubic-bezier(0.45,0.05,0.3,1), opacity ${TURN_MS}ms ease-in`,
          }}
        >
          <div className="absolute inset-0 overflow-hidden bg-[#FFFBF2] shadow-[-20px_0_40px_rgb(0_0_0/0.25)] [backface-visibility:hidden] [container-type:size]">
            <div className="@container size-full">{turn.dir === 1 ? pages[at] : nxt}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------ pages */

function Paper({ children }: { children: ReactNode }) {
  return <div className="relative size-full bg-[radial-gradient(120%_100%_at_50%_0%,#FFFDF7_0%,#FBF3E2_100%)]">{children}</div>;
}

function TextPage({ text, n, size, color, spokenAt, onWord }: { text: string; n: number; size: number; color: string; spokenAt: number | null; onWord: (t: string, info?: WordInfo) => void }) {
  const tokens = useMemo(() => {
    const out: { w: string; start: number }[] = [];
    let i = 0;
    for (const w of text.split(/(\s+)/)) {
      out.push({ w, start: i });
      i += w.length;
    }
    return out;
  }, [text]);
  return (
    <Paper>
      <div className="flex h-full flex-col justify-center px-[9cqw] py-[8cqw]">
        <p className="text-right font-bold leading-[1.9] text-[#2a1d0c]" style={{ fontSize: `${size}cqw` }}>
          {tokens.map((t, k) => {
            if (/^\s+$/.test(t.w)) return t.w;
            const info = lookup(t.w);
            const now = spokenAt !== null && spokenAt >= t.start && spokenAt < t.start + t.w.length + 1;
            return (
              <button
                key={k}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onWord(t.w.replace(/[«»"،.:!؟…]/g, ""), info);
                }}
                className={cn("rounded-[0.6cqw] px-[0.3cqw] transition-colors duration-150 hover:bg-[#FFE7BD]", info && "underline decoration-[0.5cqw] decoration-dotted underline-offset-[1.4cqw]", now && "bg-[#FFD866]")}
                style={info ? { textDecorationColor: color } : undefined}
              >
                {t.w}
              </button>
            );
          })}
        </p>
      </div>
      <span className="absolute bottom-[4cqw] left-1/2 -translate-x-1/2 text-[3.2cqw] font-bold text-[#a8957a]">{n.toLocaleString("ar-EG")}</span>
    </Paper>
  );
}

function ClosedBook({ story, onOpen }: { story: Story; onOpen: () => void }) {
  const world = worldByHero[story.hero];
  return (
    <button type="button" onClick={onOpen} aria-label="افتح الكتاب" className="group relative aspect-[3/4] w-[min(80vw,calc((100svh-14rem)*0.75),30rem)] animate-pop [perspective:1600px]">
      <span aria-hidden className="absolute inset-y-[1.5%] -left-[2.5%] w-[6%] rounded-l-md bg-[repeating-linear-gradient(90deg,#efe6d4_0_2px,#d8ccb3_2px_3px)]" />
      <span className="absolute inset-0 origin-right overflow-hidden rounded-[0.6rem_1.4rem_1.4rem_0.6rem] shadow-[0_40px_60px_-20px_rgb(0_0_0/0.7)] transition-transform duration-500 group-hover:[transform:rotateY(-14deg)]" style={{ background: `radial-gradient(100% 80% at 50% 30%, ${world.light} 0%, ${world.color} 55%, ${world.deep} 100%)` }}>
        <span aria-hidden className="absolute inset-y-0 right-0 w-[7%] bg-[linear-gradient(90deg,rgb(0_0_0/0.25),rgb(255_255_255/0.15),rgb(0_0_0/0.2))]" />
        <span aria-hidden className="absolute inset-[5%] rounded-[1rem] ring-2 ring-[#FFE7A3]/70" />
        <span className="absolute inset-x-[10%] top-[9%] text-center text-[clamp(1.8rem,5vw,2.8rem)] font-extrabold leading-tight text-white [text-shadow:0_3px_0_rgb(0_0_0/0.2)]">{story.title}</span>
        <span className="absolute inset-x-0 bottom-[9%] top-[34%] flex justify-center">
          <Character id={story.hero} decorative priority sizes="420px" className="!h-full !w-auto drop-shadow-[0_14px_14px_rgb(0_0_0/0.3)]" />
        </span>
      </span>
      <span className="absolute -bottom-7 left-1/2 grid size-20 -translate-x-1/2 place-items-center rounded-full bg-[#F5A63A] text-white shadow-[0_6px_0_#B8650E] transition-transform duration-300 ease-[var(--ease-bounce)] group-hover:scale-110">
        <span className="animate-[wiggle_1.8s_ease-in-out_infinite]">
          <Icon name="book" size={40} />
        </span>
      </span>
    </button>
  );
}

function WordCard({ word, color, voice, onClose }: { word: { text: string; info?: WordInfo }; color: string; voice: SpeechSynthesisVoice | null; onClose: () => void }) {
  const noVoice = word.text === "🔇";
  useEffect(() => {
    if (!noVoice) say(voice, word.text, { rate: 0.75 });
  }, [word, voice, noVoice]);
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center p-4 sm:bottom-6" role="dialog" aria-label={word.text}>
      <div className="flex w-[min(34rem,100%)] animate-rise items-center gap-4 rounded-[1.75rem] bg-white p-4 pe-5 shadow-[0_24px_50px_-14px_rgb(0_0_0/0.5)] ring-4" style={{ ["--tw-ring-color" as string]: color }}>
        <span className="grid size-24 shrink-0 animate-pop place-items-center rounded-[1.25rem] bg-[#FFF4DE] text-6xl">{noVoice ? "🔇" : word.info?.pic ?? "🔤"}</span>
        <div className="min-w-0 flex-1">
          {noVoice ? (
            <p className="text-lg font-bold text-[#2a1d0c]">لا يوجد صوت عربي على هذا الجهاز</p>
          ) : (
            <>
              <p className="text-4xl font-extrabold text-[#2a1d0c]">{word.text}</p>
              {word.info ? <p className="mt-1 text-xl font-bold leading-snug text-[#6b5536]">{word.info.meaning}</p> : null}
            </>
          )}
        </div>
        <div className="flex flex-col gap-2">
          {!noVoice && voice ? (
            <button type="button" aria-label="استمع" onClick={() => say(voice, word.info ? `${word.text}. ${word.info.meaning}` : word.text, { rate: 0.75 })} className="grid size-12 place-items-center rounded-full bg-[#F5A63A] text-white shadow-[0_4px_0_#B8650E]">
              <Icon name="speaker" size={24} />
            </button>
          ) : null}
          <button type="button" aria-label="إغلاق" onClick={onClose} className="grid size-12 place-items-center rounded-full bg-[#F4EEE3] text-[#6b5536]">
            <Icon name="close" size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
