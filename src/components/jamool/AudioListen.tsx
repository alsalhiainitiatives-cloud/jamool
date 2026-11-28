"use client";

import { useEffect, useMemo, useState } from "react";
import { Character } from "@/components/brand/Character";
import type { LibraryItem } from "@/data/jamool-library";
import { storyBySlug } from "@/data/stories";
import { worldByHero } from "@/data/worlds";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icons";
import { Celebration, RoundBtn, useReward, type RewardResult } from "./Reward";
import { Social } from "./Social";
import { StoryGame } from "./StoryGame";
import { ViewerLayout } from "./ViewerLayout";
import { say, useArabicVoice } from "./voice";

const speeds: { rate: number; pic: IconName; label: string }[] = [
  { rate: 0.7, pic: "turtle", label: "بطيء" },
  { rate: 0.85, pic: "camel", label: "عادي" },
  { rate: 1.05, pic: "rabbit", label: "سريع" },
];

/**
 * A listening stage: the hero on a glowing stage, a ring that fills as the
 * tale goes on, and the words lighting up one by one as they are spoken.
 * Without an Arabic voice on the device, the words still light up at a
 * reading pace so the tale can be followed.
 */
export function AudioListen({ item }: { item: LibraryItem }) {
  const story = storyBySlug(item.story ?? "")!;
  const world = worldByHero[item.hero];
  const voice = useArabicVoice();
  const reward = useReward();
  const pages = item.pages ?? [];
  const [page, setPage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [wordAt, setWordAt] = useState(-1);
  const [speed, setSpeed] = useState(1);
  const [done, setDone] = useState<RewardResult | null>(null);
  const [game, setGame] = useState(false);

  const words = useMemo(() => {
    const out: { w: string; start: number }[] = [];
    let i = 0;
    for (const w of pages[page].split(" ")) {
      out.push({ w, start: i });
      i += w.length + 1;
    }
    return out;
  }, [pages, page]);

  const advance = () => {
    if (page < pages.length - 1) {
      setPage((p) => p + 1);
      setWordAt(-1);
    } else {
      setPlaying(false);
      setWordAt(-1);
      setDone(reward(`listen:${item.id}`, 3));
    }
  };

  // speak (or pace) the current page
  useEffect(() => {
    if (!playing) return;
    const rate = speeds[speed].rate;
    if (voice) {
      const u = say(voice, pages[page], {
        rate,
        onWord: (ci) => setWordAt(words.findIndex((w, k) => ci >= w.start && (k === words.length - 1 || ci < words[k + 1].start))),
        onEnd: () => window.setTimeout(advance, 600),
      });
      return () => {
        if (u) u.onend = null;
        speechSynthesis.cancel();
      };
    }
    let k = 0;
    setWordAt(0);
    const h = window.setInterval(() => {
      k += 1;
      if (k >= words.length) {
        window.clearInterval(h);
        window.setTimeout(advance, 600);
      } else setWordAt(k);
    }, 420 / rate);
    return () => window.clearInterval(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, page, voice, speed]);

  const progress = (page + (wordAt >= 0 ? (wordAt + 1) / words.length : 0)) / pages.length;
  const R = 46;
  const C = 2 * Math.PI * R;

  const bg = { background: `radial-gradient(80% 60% at 50% 30%, ${world.color} 0%, ${world.page} 70%, color-mix(in oklab, ${world.page} 70%, #0d0820) 100%)` };

  const media = (
    <div className="relative flex flex-col overflow-hidden rounded-[2rem] bg-white/8 p-4 ring-1 ring-white/15 sm:p-6 lg:min-h-[calc(var(--stage)-2rem)]">
      <div className="flex items-center justify-between">
        <RoundBtn label="عالم جمّول" href="/stories" tone="dark">
          <Icon name="home" />
        </RoundBtn>
        <h1 className="mx-3 line-clamp-1 text-center text-2xl font-extrabold text-white sm:text-4xl">{item.title}</h1>
        <div className="flex gap-2" role="radiogroup" aria-label="السرعة">
          {speeds.map((s, k) => (
            <button key={s.rate} type="button" role="radio" aria-checked={k === speed} aria-label={s.label} title={s.label} onClick={() => setSpeed(k)} className={cn("grid size-14 place-items-center rounded-full border-[3px] border-[#26213f] transition-all duration-200 ease-[var(--ease-bounce)] sm:size-16", k === speed ? "-translate-y-0.5 scale-110 bg-[#FFD866] shadow-[0_4px_0_#26213f]" : "bg-white/85 opacity-80 hover:opacity-100")}>
              <Icon name={s.pic} size={38} />
            </button>
          ))}
        </div>
      </div>

      <div className="grid flex-1 items-center gap-6 py-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10">
        {/* the hero on stage, ringed by the tale's progress */}
        <div className="relative mx-auto aspect-square w-[min(78vw,calc(var(--stage)-21rem),30rem)]">
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90" aria-hidden>
            <circle cx="50" cy="50" r={R} fill="rgb(255 255 255 / 0.1)" stroke="rgb(255 255 255 / 0.18)" strokeWidth="3" />
            <circle cx="50" cy="50" r={R} fill="none" stroke="#FFD866" strokeWidth="3.4" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} className="transition-[stroke-dashoffset] duration-500" />
          </svg>
          {playing ? [0, 1, 2].map((k) => <span key={k} aria-hidden className="absolute inset-[6%] rounded-full border-2 border-white/30" style={{ animation: `ripple 2.4s ease-out ${k * 0.8}s infinite` }} />) : null}
          <div className="absolute inset-[9%] flex items-end justify-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_35%,rgb(255_255_255/0.45),transparent_70%)]">
            <Character id={item.hero} decorative priority sizes="480px" className={cn("!h-[92%] !w-auto drop-shadow-[0_12px_14px_rgb(0_0_0/0.3)]", playing && "animate-[bob_1.4s_ease-in-out_infinite]")} />
          </div>
        </div>

        {/* karaoke words */}
        <div>
          <p key={page} className="animate-rise rounded-[2rem] bg-white px-6 py-6 text-[clamp(1.4rem,min(2.3vw,4.2svh),2.4rem)] font-bold leading-[1.85] text-[#2a1d0c] shadow-2xl sm:px-9">
            {words.map((w, k) => (
              <span key={k} className={cn("rounded-lg px-0.5 transition-colors duration-150", k === wordAt && "bg-[#FFD866]", k < wordAt && "text-[#2a1d0c]/50")}>
                {w.w}{" "}
              </span>
            ))}
          </p>
          <div className="mt-4 flex justify-center gap-2">
            {pages.map((_, k) => (
              <button key={k} type="button" aria-label={`الصفحة ${k + 1}`} onClick={() => { setPage(k); setWordAt(-1); }} className={cn("h-3 rounded-full transition-all", k === page ? "w-10 bg-[#FFD866]" : "w-3 bg-white/35 hover:bg-white/60")} />
            ))}
          </div>
        </div>
      </div>

      {/* controls */}
      <div className="flex items-center justify-center gap-5 pb-2 pt-1">
        <RoundBtn label="الصفحة السابقة" onClick={() => { setPage((p) => Math.max(0, p - 1)); setWordAt(-1); }} big>
          <Icon name="prev" size={30} />
        </RoundBtn>
        <button type="button" aria-label={playing ? "إيقاف مؤقت" : "استمع"} title={playing ? "إيقاف مؤقت" : "استمع"} onClick={() => { setDone(null); setPlaying(!playing); }} className="grid size-24 place-items-center rounded-full border-[4px] border-[#26213f] bg-[#FFD866] shadow-[0_6px_0_#26213f] transition-all duration-200 ease-[var(--ease-bounce)] hover:-translate-y-0.5 hover:scale-105 active:translate-y-1 active:shadow-none sm:size-[6.5rem]">
          <Icon name={playing ? "pause" : "play"} size={54} />
        </button>
        <RoundBtn label="الصفحة التالية" onClick={() => { setPage((p) => Math.min(pages.length - 1, p + 1)); setWordAt(-1); }} big>
          <Icon name="next" size={30} />
        </RoundBtn>
      </div>
    </div>
  );

  const below = (
    <>
      <Social id={item.id} dark />
      {done ? (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-[min(36rem,100%)] pt-10">
            <Celebration
              hero={item.hero}
              result={done}
              actions={
                <>
                  <RoundBtn label="استمع مرة أخرى" onClick={() => { setPage(0); setDone(null); setPlaying(true); }} big>
                    <Icon name="replay" size={30} />
                  </RoundBtn>
                  <RoundBtn label="هيا نتذكّر الحكاية" onClick={() => { setDone(null); setGame(true); }} tone="brand" big>
                    <Icon name="game" size={32} />
                  </RoundBtn>
                  <RoundBtn label="اقرأ الكتاب" href={`/stories/${story.slug}`} big>
                    <Icon name="book" size={30} />
                  </RoundBtn>
                </>
              }
            />
          </div>
        </div>
      ) : null}
      {game ? <StoryGame story={story} voice={voice} onClose={() => setGame(false)} /> : null}
    </>
  );

  return <ViewerLayout current={item.id} media={media} below={below} dark style={bg} />;
}
