"use client";

import { useEffect, useMemo, useState } from "react";
import { Character } from "@/components/brand/Character";
import type { LibraryItem } from "@/data/jamool-library";
import { storyBySlug } from "@/data/stories";
import { worldByHero } from "@/data/worlds";
import { cn } from "@/lib/cn";
import { Icon } from "./icons";
import { Celebration, RoundBtn, useReward, type RewardResult } from "./Reward";
import { Social } from "./Social";
import { StoryGame } from "./StoryGame";
import { UpNext } from "./UpNext";
import { say, useArabicVoice } from "./voice";

const speeds = [
  { rate: 0.7, pic: "🐢", label: "بطيء" },
  { rate: 0.85, pic: "🐪", label: "عادي" },
  { rate: 1.05, pic: "🐇", label: "سريع" },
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

  return (
    <div className="min-h-[calc(100svh-5rem)] pb-16" style={{ background: `radial-gradient(80% 60% at 50% 30%, ${world.color} 0%, ${world.page} 70%, color-mix(in oklab, ${world.page} 70%, #0d0820) 100%)` }}>
      <div className="container-page grid gap-8 pt-5 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0">
          <RoundBtn label="عالم جمّول" href="/stories">
            <Icon name="home" />
          </RoundBtn>

          {/* the stage */}
          <div className="relative mx-auto mt-2 flex flex-col items-center">
            <div className="relative aspect-square w-[min(80vw,24rem)]">
              <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90" aria-hidden>
                <circle cx="50" cy="50" r={R} fill="rgb(255 255 255 / 0.12)" stroke="rgb(255 255 255 / 0.18)" strokeWidth="3" />
                <circle cx="50" cy="50" r={R} fill="none" stroke="#FFD866" strokeWidth="3.4" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} className="transition-[stroke-dashoffset] duration-500" />
              </svg>
              {playing ? [0, 1, 2].map((k) => <span key={k} aria-hidden className="absolute inset-[6%] rounded-full border-2 border-white/30" style={{ animation: `ripple 2.4s ease-out ${k * 0.8}s infinite` }} />) : null}
              <div className="absolute inset-[10%] flex items-end justify-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_35%,rgb(255_255_255/0.45),transparent_70%)]">
                <Character id={item.hero} decorative priority sizes="360px" className={cn("!h-[92%] !w-auto drop-shadow-[0_12px_14px_rgb(0_0_0/0.3)]", playing && "animate-[bob_1.4s_ease-in-out_infinite]")} />
              </div>
            </div>

            <h1 className="mt-4 text-center text-3xl font-extrabold text-white sm:text-4xl">{item.title}</h1>

            {/* karaoke text */}
            <p key={page} className="mt-5 min-h-[7.5rem] w-full max-w-3xl animate-rise rounded-[1.75rem] bg-white/95 px-6 py-5 text-center text-2xl font-bold leading-loose text-[#2a1d0c] shadow-xl sm:text-3xl">
              {words.map((w, k) => (
                <span key={k} className={cn("rounded-lg px-0.5 transition-colors duration-150", k === wordAt && "bg-[#FFD866]", k < wordAt && "text-[#2a1d0c]/55")}>
                  {w.w}{" "}
                </span>
              ))}
            </p>

            {/* controls */}
            <div className="mt-6 flex items-center gap-4">
              <RoundBtn label="الصفحة السابقة" onClick={() => { setPage((p) => Math.max(0, p - 1)); setWordAt(-1); }}>
                <Icon name="prev" />
              </RoundBtn>
              <RoundBtn label={playing ? "إيقاف مؤقت" : "استمع"} tone="brand" big onClick={() => { setDone(null); setPlaying(!playing); }}>
                <Icon name={playing ? "pause" : "play"} size={34} />
              </RoundBtn>
              <RoundBtn label="الصفحة التالية" onClick={() => { setPage((p) => Math.min(pages.length - 1, p + 1)); setWordAt(-1); }}>
                <Icon name="next" />
              </RoundBtn>
            </div>
            <div className="mt-4 flex gap-2" role="radiogroup" aria-label="السرعة">
              {speeds.map((s, k) => (
                <button key={s.rate} type="button" role="radio" aria-checked={k === speed} aria-label={s.label} title={s.label} onClick={() => setSpeed(k)} className={cn("grid size-12 place-items-center rounded-full text-2xl transition-all", k === speed ? "scale-110 bg-white shadow-lg" : "bg-white/15 hover:bg-white/30")}>
                  {s.pic}
                </button>
              ))}
            </div>
          </div>

          {done ? (
            <div className="mx-auto mt-8 w-[min(36rem,100%)] animate-pop overflow-hidden rounded-[1.75rem] bg-white">
              <Celebration
                hero={item.hero}
                result={done}
                actions={
                  <>
                    <RoundBtn label="استمع مرة أخرى" onClick={() => { setPage(0); setDone(null); setPlaying(true); }} big>
                      <Icon name="replay" size={30} />
                    </RoundBtn>
                    <RoundBtn label="هيا نتذكّر الحكاية" onClick={() => setGame(true)} tone="brand" big>
                      <Icon name="game" size={32} />
                    </RoundBtn>
                    <RoundBtn label="اقرأ الكتاب" href={`/stories/${story.slug}`} big>
                      <Icon name="book" size={30} />
                    </RoundBtn>
                  </>
                }
              />
            </div>
          ) : null}

          <div className="mx-auto mt-8 max-w-3xl">
            <Social id={item.id} dark />
          </div>
        </div>

        <aside aria-label="استمع بعد ذلك">
          <UpNext current={item.id} dark />
        </aside>
      </div>
      {game ? <StoryGame story={story} voice={voice} onClose={() => setGame(false)} /> : null}
    </div>
  );
}
