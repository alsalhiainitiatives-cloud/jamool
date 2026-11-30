"use client";

import Image from "next/image";
import { createContext, useContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Character } from "@/components/brand/Character";
import { StoryCover } from "@/components/features/StoryCover";
import { lookup, storyGames, type GameRound, type WordInfo } from "@/data/story-extras";
import type { Story } from "@/data/stories";
import { worldByHero } from "@/data/worlds";
import { cn } from "@/lib/cn";
import { interfaceSoundEnabled } from "@/lib/interface-sound";
import { inProgress, saveMark, useReading } from "@/lib/reading";
import { Icon as JamoolIcon } from "./icons";
import { WorldControlIcon } from "@/components/ui/WorldControlIcon";
import { RoundBtn, useReward, type RewardResult } from "./Reward";
import { Social } from "./Social";
import { StoryGame } from "./StoryGame";
import { StoryScene } from "./StoryScene";
import { say, useArabicVoice } from "./voice";

const WorldBookIcons = createContext(false);

function Icon(props: React.ComponentProps<typeof JamoolIcon>) {
  return useContext(WorldBookIcons) ? <WorldControlIcon {...props} /> : <JamoolIcon {...props} />;
}

/* ------------------------------------------------------------ helpers */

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

/** A soft paper "swish", made on the fly (no sound file needed). */
let actx: AudioContext | null = null;
function paperSound() {
  if (!interfaceSoundEnabled()) return;
  try {
    actx ??= new AudioContext();
    const ctx = actx;
    const dur = 0.42;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 1.6);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 0.7;
    const t = ctx.currentTime;
    f.frequency.setValueAtTime(3400, t);
    f.frequency.exponentialRampToValueAtTime(800, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(ctx.destination);
    src.start();
  } catch {
    /* no audio: turn silently */
  }
}

const ease = (q: number) => (q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2);
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/* --------------------------------------------------------- the book */

type Face = ReactNode;
type Turn = { dir: 1 | -1; p: number };

/**
 * A luxurious picture book. On wide screens it opens as a two-page spread
 * (picture on the right, words on the left); on phones it is one page.
 * Pages are real leaves: grab one and drag it, and it lifts, bends its
 * light and casts a shadow as it turns, with a soft paper sound; let go
 * early and it falls back. A ribbon bookmark keeps the child's place so
 * the book opens where they stopped. Every word can be tapped for its
 * meaning, the story can read itself aloud, and a game waits at the end.
 */
type StoryBookProps = { story: Story; game?: { title: string; rounds: GameRound[] }; homeHref?: string; worldIcons?: boolean; readingSurface?: "garden" };

export function StoryBook({ worldIcons = false, ...props }: StoryBookProps) {
  return <WorldBookIcons.Provider value={worldIcons}><Book {...props} /></WorldBookIcons.Provider>;
}

function Book({ story, game: gameData = storyGames[story.slug], homeHref = "/stories", readingSurface }: StoryBookProps) {
  const world = worldByHero[story.hero];
  const wide = useWide();
  const voice = useArabicVoice();
  const reward = useReward();
  const marks = useReading();
  const mark = marks[story.slug];
  const [opened, setOpened] = useState(false);
  const [at, setAt] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [reading, setReading] = useState(false);
  const [spoken, setSpoken] = useState<number | null>(null);
  const [scale, setScale] = useState(1);
  const [word, setWord] = useState<{ text: string; info?: WordInfo } | null>(null);
  const [game, setGame] = useState(false);
  const [readReward, setReadReward] = useState<RewardResult | null>(null);
  const shell = useRef<HTMLDivElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const turnRef = useRef<Turn | null>(null);
  turnRef.current = turn;
  const raf = useRef(0);
  const pages = story.pages;
  const fs = ageType[story.age] * scale;
  const n = pages.length;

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
        {story.cover.image ? (
          <StoryCover story={story} className="h-[46cqh] w-full rounded-[3cqw]" />
        ) : (
          <div className="h-[46cqh]">
            <Character id={story.hero} decorative sizes="360px" className="!h-full !w-auto" />
          </div>
        )}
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
        {story.cover.image ? (
          <StoryCover story={story} className="h-[42cqh] w-full rounded-[3cqw]" />
        ) : (
          <div className="h-[42cqh]">
            <Character id={story.hero} decorative sizes="360px" className="!h-full !w-auto animate-[bob_1.6s_ease-in-out_infinite]" />
          </div>
        )}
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
        {gameData && <button
          type="button"
          onClick={() => setGame(true)}
          className="group flex flex-col items-center gap-[2cqw]"
          aria-label={gameData.title}
        >
          <span className="grid size-[30cqw] place-items-center rounded-full border-[1cqw] border-[#26213f] bg-[#FFD866] shadow-[0_1.6cqw_0_#26213f] transition-transform duration-300 ease-[var(--ease-bounce)] group-hover:scale-105 group-active:translate-y-[1cqw]">
            <span className="animate-[wiggle_1.6s_ease-in-out_infinite]">
              <Icon name="game" size={96} />
            </span>
          </span>
          <span className="text-[6cqw] font-extrabold text-[#2a1d0c]">{gameData.title}</span>
        </button>}
        <button type="button" onClick={() => flipTo(0)} aria-label="من البداية" className="grid size-[13cqw] place-items-center rounded-full bg-[#F4EEE3] text-[#6b5536] transition-transform hover:scale-110">
          <Icon name="replay" size={30} />
        </button>
      </div>
    </Paper>
  );

  // Wide: spreads of [right, left]. Narrow: single pages. Story page k sits at index k + 1 in both.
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
    return at - 1;
  }

  /* turning ---------------------------------------------------------- */
  const animate = useCallback((dir: 1 | -1, from: number, to: number, done: () => void) => {
    cancelAnimationFrame(raf.current);
    const dur = 240 + 720 * Math.abs(to - from);
    const t0 = performance.now();
    const step = (t: number) => {
      const q = Math.min(1, (t - t0) / dur);
      setTurn({ dir, p: from + (to - from) * ease(q) });
      if (q < 1) raf.current = requestAnimationFrame(step);
      else done();
    };
    raf.current = requestAnimationFrame(step);
  }, []);

  const flip = useCallback(
    (dir: 1 | -1) => {
      if (turnRef.current) return;
      const to = at + dir;
      if (to < 0 || to > last) return;
      setWord(null);
      paperSound();
      animate(dir, 0, 1, () => {
        setAt(to);
        setTurn(null);
      });
    },
    [at, last, animate],
  );
  const flipTo = (k: number) => {
    setAt(Math.max(0, Math.min(k, last)));
    setReading(false);
  };

  // grab a page and drag it
  const drag = useRef<{ x: number; w: number; dir: 0 | 1 | -1; started: boolean } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (turnRef.current || e.button !== 0 || !book.current) return;
    const r = book.current.getBoundingClientRect();
    drag.current = { x: e.clientX, w: r.width, dir: wide ? (e.clientX < r.left + r.width / 2 ? 1 : -1) : 0, started: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.started) {
      if (Math.abs(dx) < 10) return;
      const dir = d.dir || (dx > 0 ? 1 : -1);
      if ((dir === 1 && dx < 0) || (dir === -1 && dx > 0) || at + dir < 0 || at + dir > last) {
        drag.current = null;
        return;
      }
      d.dir = dir;
      d.started = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setWord(null);
    }
    setTurn({ dir: d.dir as 1 | -1, p: clamp(((d.dir === 1 ? dx : -dx) / d.w) * (wide ? 1 : 1.15)) });
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.started || !turnRef.current) return;
    const { dir, p } = turnRef.current;
    if (p > 0.28) {
      paperSound();
      animate(dir, p, 1, () => {
        setAt(at + dir);
        setTurn(null);
      });
    } else animate(dir, p, 0, () => setTurn(null));
  };

  // keep position sane when switching layouts
  useEffect(() => setAt((a) => Math.min(a, last)), [last]);

  // remember the page; mark the story finished at the end
  useEffect(() => {
    if (!opened) return;
    if (at >= n + 1) saveMark(story.slug, n, n, true);
    else if (at >= 1) saveMark(story.slug, at, n);
  }, [at, opened, n, story.slug]);

  // reward the first time the end is reached
  useEffect(() => {
    if (at === last && opened && !readReward) setReadReward(reward(`story:${story.slug}`, 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, last, opened]);

  // read aloud: page by page, highlighting each word, turning by itself
  useEffect(() => {
    const k = currentTextPage();
    if (!reading || turn || !voice) return;
    if (k < 0 || k >= n) {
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
  }, [reading, at, Boolean(turn), voice]);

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

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const resume = inProgress(mark) && mark!.page <= n ? mark!.page : null;
  const storyPage = at >= 1 && at <= n ? at : null;

  /* render ----------------------------------------------------------- */
  return (
    <div ref={shell} className="relative flex min-h-[var(--stage)] flex-col overflow-hidden" style={{ background: readingSurface === "garden" ? "radial-gradient(ellipse at 50% 44%, #e5f3e9, #fbf7ef 72%)" : `radial-gradient(70% 60% at 50% 40%, ${world.color} 0%, ${world.page} 60%, color-mix(in oklab, ${world.page} 70%, #120a02) 100%)` }}>
      {/* toolbar: icons only */}
      <div className="safe-x relative z-30 flex items-center justify-between gap-3 px-4 pt-4 sm:px-8">
        <RoundBtn label="رجوع" href={homeHref}>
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
      <div className="relative flex flex-1 items-center justify-center px-3 py-5 sm:px-8">
        {!opened ? (
          <ClosedBook
            story={story}
            resume={resume}
            onOpen={(from) => {
              setAt(from);
              setOpened(true);
            }}
          />
        ) : (
          <div
            ref={book}
            className={cn("relative animate-pop touch-pan-y select-none", wide ? "aspect-[3/2] w-[min(92vw,calc((var(--stage)-13rem)*1.5),88rem)]" : "aspect-[3/4.4] w-[min(92vw,calc((var(--stage)-12rem)*0.68))]")}
            style={{ perspective: "2400px" }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            {/* hard cover, page block and headband */}
            <span aria-hidden className="absolute -inset-[1.6%] rounded-[1.8%] shadow-[0_50px_80px_-30px_rgb(0_0_0/0.75),inset_0_0_0_2px_rgb(255_255_255/0.12)]" style={{ background: `linear-gradient(135deg, ${world.deep}, color-mix(in oklab, ${world.deep} 70%, #000))` }} />
            <span aria-hidden className="absolute -bottom-[1.1%] inset-x-[0.6%] h-[2.2%] rounded-b-[1%] bg-[repeating-linear-gradient(180deg,#efe6d4_0_2px,#d8ccb3_2px_3px)]" />
            {wide ? <span aria-hidden className="absolute -bottom-[1.1%] left-1/2 h-[2.2%] w-[3%] -translate-x-1/2 bg-black/25" /> : null}

            {wide ? <Spread spreads={spreads} at={at} turn={turn} /> : <Single pages={singles} at={at} turn={turn} />}

            {/* the ribbon bookmark on the page being read */}
            {storyPage && !turn ? (
              <span key={at} aria-hidden className={cn("absolute -top-[2.5%] z-30 origin-top animate-[ribbon_0.9s_var(--ease-bounce)]", wide ? "left-[8%] w-[4.5%]" : "left-[9%] w-[11%]")}>
                <svg viewBox="0 0 40 120" className="w-full drop-shadow-[0_4px_3px_rgb(0_0_0/0.35)]">
                  <path d="M4 0 H36 V112 L20 98 L4 112z" fill="#F0563A" stroke="#26213f" strokeWidth="3" strokeLinejoin="round" />
                  <path d="M10 0 V100" stroke="#fff" strokeOpacity=".35" strokeWidth="3" />
                  <path d="M20 22 l3 6 6.5 1 -4.7 4.6 1.1 6.4 -5.9 -3 -5.9 3 1.1 -6.4 -4.7 -4.6 6.5 -1z" fill="#FFC43D" stroke="#26213f" strokeWidth="2" strokeLinejoin="round" />
                </svg>
              </span>
            ) : null}

            {/* a peeling corner that invites a drag */}
            {at < last && !turn ? (
              <span aria-hidden className="pointer-events-none absolute bottom-0 left-0 z-20 size-[8%] origin-bottom-left animate-[peel_3s_ease-in-out_infinite] rounded-tr-[30%] bg-[linear-gradient(45deg,transparent_48%,rgb(0_0_0/0.18)_50%,#fff8ea_54%,#e9dcc2_100%)] shadow-[2px_-2px_6px_rgb(0_0_0/0.15)]" />
            ) : null}
          </div>
        )}
      </div>

      {/* page arrows + progress */}
      {opened ? (
        <div className="safe-b relative z-30 flex items-center justify-center gap-4 px-4 pb-6">
          <RoundBtn label="الصفحة السابقة" onClick={() => flip(-1)} big>
            <Icon name="prev" size={38} />
          </RoundBtn>
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              aria-label={`صفحة ${at + 1} من ${count}`}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                flipTo(Math.round(((r.right - e.clientX) / r.width) * last));
              }}
              className="relative h-6 w-[min(24rem,42vw)] overflow-hidden rounded-full border-[3px] border-[#26213f] bg-white/30 shadow-[0_3px_0_#26213f]"
            >
              <span className="absolute inset-y-0 right-0 rounded-full bg-[#FFD866] transition-[width] duration-500" style={{ width: `${(at / last) * 100}%` }} />
            </button>
            {storyPage ? (
              <span className="text-lg font-extrabold text-white [text-shadow:0_2px_0_rgb(0_0_0/0.25)]">
                {storyPage.toLocaleString("ar-EG")} / {n.toLocaleString("ar-EG")}
              </span>
            ) : null}
          </div>
          <RoundBtn label="الصفحة التالية" onClick={() => flip(1)} tone="brand" big>
            <Icon name="next" size={38} />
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
      {game ? <StoryGame story={story} game={gameData} homeHref={homeHref} voice={voice} onClose={() => setGame(false)} /> : null}
    </div>
  );
}

/* --------------------------------------------------------- spreads */

const shadeOf = (p: number) => Math.sin(p * Math.PI);

function Spread({ spreads, at, turn }: { spreads: [Face, Face][]; at: number; turn: Turn | null }) {
  const cur = spreads[at];
  const nxt = turn ? spreads[at + turn.dir] : null;
  // Under the moving leaf: the side it uncovers shows the new spread.
  const right = turn?.dir === -1 && nxt ? nxt[0] : cur[0];
  const left = turn?.dir === 1 && nxt ? nxt[1] : cur[1];
  const p = turn?.p ?? 0;
  const sh = shadeOf(p);
  return (
    <div className="absolute inset-0 [transform-style:preserve-3d]">
      <Half side="right">
        {right}
        {turn ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                turn.dir === 1
                  ? `linear-gradient(to left, transparent ${100 - p * 70}%, rgb(0 0 0 / ${0.35 * sh}) 100%)` // the leaf coming down over the right page
                  : `linear-gradient(to left, transparent 0%, rgb(0 0 0 / ${0.4 * (1 - p)}) 100%)`,
            }}
          />
        ) : null}
      </Half>
      <Half side="left">
        {left}
        {turn ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                turn.dir === 1
                  ? `linear-gradient(to right, transparent 0%, rgb(0 0 0 / ${0.4 * (1 - p)}) 100%)`
                  : `linear-gradient(to right, transparent ${100 - p * 70}%, rgb(0 0 0 / ${0.35 * sh}) 100%)`,
            }}
          />
        ) : null}
      </Half>
      {/* spine */}
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-[9%] -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgb(0_0_0/0.14)_40%,rgb(0_0_0/0.3)_50%,rgb(0_0_0/0.14)_60%,transparent)]" />
      {turn && nxt ? <Leaf side={turn.dir === 1 ? "left" : "right"} p={p} front={turn.dir === 1 ? cur[1] : cur[0]} back={turn.dir === 1 ? nxt[0] : nxt[1]} /> : null}
    </div>
  );
}

function Half({ side, children }: { side: "left" | "right"; children: ReactNode }) {
  return (
    <div className={cn("absolute inset-y-0 w-1/2 overflow-hidden bg-[#FFFBF2] [container-type:size]", side === "right" ? "right-0 rounded-l-[1%]" : "left-0 rounded-r-[1%]")}>
      <div className="@container relative size-full">{children}</div>
    </div>
  );
}

/**
 * The turning leaf. Its front darkens as it rises away from the light,
 * a bright band and a dark edge travel across it to suggest the paper
 * bending, and it lifts slightly off the page while it turns.
 */
function Leaf({ side, p, front, back }: { side: "left" | "right"; p: number; front: ReactNode; back: ReactNode }) {
  const sh = shadeOf(p);
  const angle = side === "left" ? p * 180 : -p * 180;
  const outer = side === "left" ? "to left" : "to right"; // from the spine to the free edge
  const bend = (dark: number) =>
    `linear-gradient(${outer}, rgb(0 0 0 / ${dark}) 0%, transparent 30%, rgb(255 255 255 / ${0.32 * sh}) ${78 - sh * 12}%, rgb(0 0 0 / ${0.22 * sh}) 100%)`;
  return (
    <div
      className={cn("absolute inset-y-0 z-20 w-1/2 [transform-style:preserve-3d]", side === "left" ? "left-0 origin-right" : "right-0 origin-left")}
      style={{ transform: `translateZ(${sh * 18}px) rotateY(${angle}deg)` }}
    >
      <div className="absolute inset-0 overflow-hidden bg-[#FFFBF2] [backface-visibility:hidden] [container-type:size]" style={{ boxShadow: `0 0 ${30 * sh}px rgb(0 0 0 / ${0.3 * sh})` }}>
        <div className="@container size-full">{front}</div>
        <span aria-hidden className="absolute inset-0" style={{ background: bend(0.1 + 0.2 * p) }} />
        <span aria-hidden className="absolute inset-0 bg-black" style={{ opacity: 0.32 * Math.min(1, p * 1.8) }} />
      </div>
      <div className="absolute inset-0 overflow-hidden bg-[#FFFBF2] [backface-visibility:hidden] [container-type:size] [transform:rotateY(180deg)]">
        <div className="@container size-full">{back}</div>
        <span aria-hidden className="absolute inset-0" style={{ background: bend(0.1 + 0.2 * (1 - p)).replace(outer, side === "left" ? "to right" : "to left") }} />
        <span aria-hidden className="absolute inset-0 bg-black" style={{ opacity: 0.32 * Math.min(1, (1 - p) * 1.8) }} />
      </div>
    </div>
  );
}

function Single({ pages, at, turn }: { pages: Face[]; at: number; turn: Turn | null }) {
  const p = turn?.p ?? 0;
  const sh = shadeOf(p);
  const fwd = turn?.dir === 1;
  const nxt = turn ? pages[at + turn.dir] : null;
  // forward: the current page lifts over the spine edge; back: the previous page swings back in
  const under = fwd && nxt ? nxt : pages[at];
  const leafPage = fwd ? pages[at] : nxt;
  const angle = fwd ? p * 172 : (1 - p) * 172;
  const lift = fwd ? p : 1 - p;
  return (
    <div className="absolute inset-0 [transform-style:preserve-3d]">
      <div className="absolute inset-0 overflow-hidden rounded-[1.5%] bg-[#FFFBF2] [container-type:size]">
        <div className="@container relative size-full">{under}</div>
        {turn ? <span aria-hidden className="pointer-events-none absolute inset-0" style={{ background: `linear-gradient(to left, rgb(0 0 0 / ${0.45 * (1 - lift)}) 0%, transparent ${30 + lift * 60}%)` }} /> : null}
      </div>
      {turn && leafPage ? (
        <div className="absolute inset-0 z-20 origin-right [transform-style:preserve-3d]" style={{ transform: `translateZ(${sh * 16}px) rotateY(${angle}deg)` }}>
          <div className="absolute inset-0 overflow-hidden rounded-[1.5%] bg-[#FFFBF2] [backface-visibility:hidden] [container-type:size]" style={{ boxShadow: `-${20 * sh}px 0 ${40 * sh}px rgb(0 0 0 / ${0.35 * sh})` }}>
            <div className="@container size-full">{leafPage}</div>
            <span aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(to left, rgb(0 0 0 / ${0.15 * lift}) 0%, transparent 30%, rgb(255 255 255 / ${0.3 * sh}) ${80 - sh * 12}%, rgb(0 0 0 / ${0.2 * sh}) 100%)` }} />
            <span aria-hidden className="absolute inset-0 bg-black" style={{ opacity: 0.3 * Math.min(1, lift * 1.8) }} />
          </div>
          <div className="absolute inset-0 rounded-[1.5%] bg-[radial-gradient(120%_100%_at_50%_0%,#FBF3E2_0%,#EFE3C8_100%)] [backface-visibility:hidden] [transform:rotateY(180deg)]" />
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

function ClosedBook({ story, resume, onOpen }: { story: Story; resume: number | null; onOpen: (from: number) => void }) {
  const world = worldByHero[story.hero];
  return (
    <div className="flex flex-col items-center">
      <button type="button" onClick={() => onOpen(resume ?? 0)} aria-label={resume ? "أكمل القصة" : "افتح الكتاب"} className="group relative aspect-[3/4] w-[min(78vw,calc((var(--stage)-11rem)*0.75),30rem)] animate-pop [perspective:1600px]">
        <span aria-hidden className="absolute inset-y-[1.5%] -left-[2.5%] w-[6%] rounded-l-md bg-[repeating-linear-gradient(90deg,#efe6d4_0_2px,#d8ccb3_2px_3px)]" />
        <span className="absolute inset-0 origin-right overflow-hidden rounded-[0.6rem_1.4rem_1.4rem_0.6rem] shadow-[0_40px_60px_-20px_rgb(0_0_0/0.7)] transition-transform duration-500 group-hover:[transform:rotateY(-16deg)]" style={{ background: `radial-gradient(100% 80% at 50% 30%, ${world.light} 0%, ${world.color} 55%, ${world.deep} 100%)` }}>
          {story.cover.image && <Image {...story.cover.image} fill preload sizes="(max-width: 600px) 78vw, 480px" className="object-cover" />}
          {story.cover.image && <span aria-hidden className="absolute inset-0 bg-linear-to-b from-black/70 via-transparent to-transparent" />}
          <span aria-hidden className="absolute inset-y-0 right-0 w-[7%] bg-[linear-gradient(90deg,rgb(0_0_0/0.25),rgb(255_255_255/0.15),rgb(0_0_0/0.2))]" />
          <span aria-hidden className="absolute inset-[5%] rounded-[1rem] ring-2 ring-[#FFE7A3]/70" />
          <span className="absolute inset-x-[18%] top-[8%] text-center text-[clamp(1.6rem,4.4vw,2.6rem)] font-extrabold leading-tight text-white [text-shadow:0_3px_0_rgb(0_0_0/0.2)]">{story.title}</span>
          {!story.cover.image && (
            <span className="absolute inset-x-0 bottom-[8%] top-[38%] flex justify-center">
              <Character id={story.hero} decorative priority sizes="420px" className="!h-full !w-auto drop-shadow-[0_14px_14px_rgb(0_0_0/0.3)]" />
            </span>
          )}
        </span>
        {/* the bookmark sticking out where the child stopped */}
        {resume ? (
          <span className="absolute -top-[4%] left-[5%] z-10 flex w-[12%] origin-top animate-[ribbon_1.2s_var(--ease-bounce)] flex-col items-center">
            <svg viewBox="0 0 40 120" className="w-full drop-shadow-[0_4px_3px_rgb(0_0_0/0.35)]" aria-hidden>
              <path d="M4 0 H36 V112 L20 98 L4 112z" fill="#F0563A" stroke="#26213f" strokeWidth="3" strokeLinejoin="round" />
              <path d="M10 0 V100" stroke="#fff" strokeOpacity=".35" strokeWidth="3" />
            </svg>
            <span className="absolute top-[30%] text-[clamp(1.3rem,3vw,1.9rem)] font-extrabold text-white [text-shadow:0_2px_0_#26213f]">{resume.toLocaleString("ar-EG")}</span>
          </span>
        ) : null}
        {/* progress along the bottom of an unfinished book */}
        {resume ? (
          <span aria-hidden className="absolute inset-x-[8%] bottom-[4%] h-3 overflow-hidden rounded-full border-2 border-[#26213f] bg-white/60">
            <span className="absolute inset-y-0 right-0 bg-[#FFD866]" style={{ width: `${(resume / story.pages.length) * 100}%` }} />
          </span>
        ) : null}
      </button>

      <div className="relative z-10 -mt-10 flex items-center gap-4">
        {resume ? (
          <>
            <RoundBtn label="ابدأ من الأول" onClick={() => onOpen(0)}>
              <Icon name="replay" size={34} />
            </RoundBtn>
            <button type="button" onClick={() => onOpen(resume)} aria-label="أكمل من حيث توقفت" title="أكمل من حيث توقفت" className="grid size-24 place-items-center rounded-full border-[4px] border-[#26213f] bg-[#FFD866] shadow-[0_6px_0_#26213f] transition-all duration-300 ease-[var(--ease-bounce)] hover:-translate-y-1 hover:scale-105 active:translate-y-1 active:shadow-none">
              <span className="animate-[wiggle_1.8s_ease-in-out_infinite]">
                <Icon name="bookmark" size={52} />
              </span>
            </button>
          </>
        ) : (
          <button type="button" onClick={() => onOpen(0)} aria-label="افتح الكتاب" title="افتح الكتاب" className="grid size-24 place-items-center rounded-full border-[4px] border-[#26213f] bg-[#FFD866] shadow-[0_6px_0_#26213f] transition-all duration-300 ease-[var(--ease-bounce)] hover:-translate-y-1 hover:scale-105 active:translate-y-1 active:shadow-none">
            <span className="animate-[wiggle_1.8s_ease-in-out_infinite]">
              <Icon name="book" size={54} />
            </span>
          </button>
        )}
      </div>
    </div>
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
            <button type="button" aria-label="استمع" onClick={() => say(voice, word.info ? `${word.text}. ${word.info.meaning}` : word.text, { rate: 0.75 })} className="grid size-12 place-items-center rounded-full border-[3px] border-[#26213f] bg-[#FFD866] shadow-[0_4px_0_#26213f]">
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
