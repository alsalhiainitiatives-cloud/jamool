"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Character } from "@/components/brand/Character";
import { storyGames, type GameRound } from "@/data/story-extras";
import type { Story } from "@/data/stories";
import { worldByHero } from "@/data/worlds";
import { cn } from "@/lib/cn";
import { Icon } from "./icons";
import { Celebration, RoundBtn, useReward, type RewardResult } from "./Reward";
import { say } from "./voice";

/**
 * "Let's remember the story": a few picture questions after the last page.
 * Never called a test: a wrong pick just wiggles and invites another try,
 * and each round answered first time earns a star.
 */
export function StoryGame({ story, voice, onClose, game: given, homeHref = "/stories" }: { story: Story; voice: SpeechSynthesisVoice | null; onClose: () => void; game?: { title: string; rounds: GameRound[] }; homeHref?: string }) {
  const game = given ?? storyGames[story.slug];
  const world = worldByHero[story.hero];
  const reward = useReward();
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [stars, setStars] = useState(0);
  const [result, setResult] = useState<RewardResult | null>(null);

  const r = game?.rounds[round];

  useEffect(() => {
    if (r && !result) say(voice, r.prompt);
  }, [r, voice, result]);

  if (!game || !r) return null;

  const choose = (k: number) => {
    if (picked !== null) return;
    if (k === r.answer) {
      setPicked(k);
      const earned = wrong.length === 0 ? 1 : 0;
      say(voice, r.cheer);
      window.setTimeout(() => {
        const total = stars + earned;
        if (round + 1 < game.rounds.length) {
          setStars(total);
          setRound(round + 1);
          setPicked(null);
          setWrong([]);
        } else {
          setStars(total);
          setResult(reward(`storygame:${story.slug}`, Math.max(1, total)));
        }
      }, 1600);
    } else {
      setWrong((w) => [...w, k]);
    }
  };

  const restart = () => {
    setRound(0);
    setPicked(null);
    setWrong([]);
    setStars(0);
    setResult(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto" style={{ background: `radial-gradient(80% 70% at 50% 30%, ${world.light} 0%, ${world.color} 70%, ${world.deep} 100%)` }} role="dialog" aria-label={game.title}>
      <div className="safe-x flex items-center justify-between gap-3 p-4 sm:p-6">
        <RoundBtn label="رجوع إلى الكتاب" onClick={onClose}>
          <Icon name="close" />
        </RoundBtn>
        {/* a path of stars, one per round */}
        <div className="flex items-center gap-2" aria-label={`الجولة ${round + 1} من ${game.rounds.length}`}>
          {game.rounds.map((_, k) => (
            <span key={k} className={cn("transition-all duration-500", k < round || result ? "scale-110" : k === round ? "animate-pulse opacity-70 grayscale" : "opacity-35 grayscale")}>
              <Icon name="star" size={36} />
            </span>
          ))}
        </div>
        <span className="size-12 sm:size-14" aria-hidden />
      </div>

      {result ? (
        <div className="mx-auto my-auto w-[min(36rem,94vw)] pb-8 pt-12">
          <Celebration
            hero={story.hero}
            result={result}
            of={game.rounds.length}
            actions={
              <>
                <RoundBtn label="العب مرة أخرى" onClick={restart} big>
                  <Icon name="replay" size={30} />
                </RoundBtn>
                <RoundBtn label="رجوع إلى الكتاب" onClick={onClose} big>
                  <Icon name="book" size={30} />
                </RoundBtn>
                <RoundBtn label="رجوع" href={homeHref} tone="brand" big>
                  <Icon name="home" size={30} />
                </RoundBtn>
              </>
            }
          />
        </div>
      ) : (
        <div key={round} className="mx-auto flex w-[min(60rem,94vw)] flex-1 flex-col items-center justify-center gap-6 pb-10">
          <div className="flex animate-rise items-end gap-4">
            <Character id={story.hero} decorative sizes="200px" className="!h-32 !w-auto animate-[bob_1.6s_ease-in-out_infinite] sm:!h-44" />
            <div className="relative mb-6 rounded-[1.5rem] bg-white px-6 py-4 shadow-xl">
              <p className="text-2xl font-extrabold leading-snug text-[#2a1d0c] sm:text-4xl">{r.prompt}</p>
              <button type="button" aria-label="أعد السؤال" onClick={() => say(voice, r.prompt)} className={cn("absolute -left-4 -top-4 grid size-11 place-items-center rounded-full border-[3px] border-[#26213f] bg-[#FFD866] shadow-[0_3px_0_#26213f]", !voice && "hidden")}>
                <Icon name="speaker" size={20} />
              </button>
              <span aria-hidden className="absolute -right-2 bottom-5 size-5 rotate-45 bg-white" />
            </div>
          </div>

          <ul className="grid w-full grid-cols-3 gap-3 sm:gap-6">
            {r.choices.map((c, k) => {
              const isRight = picked === k;
              const isWrong = wrong.includes(k);
              return (
                <li key={k} className="animate-rise" style={{ animationDelay: `${150 + k * 120}ms` }}>
                  <button
                    type="button"
                    onClick={() => choose(k)}
                    disabled={isWrong || picked !== null}
                    className={cn(
                      "relative flex w-full flex-col items-center gap-2 rounded-[1.75rem] bg-white p-3 pb-4 shadow-[0_8px_0_rgb(0_0_0/0.12)] transition-all duration-300 ease-[var(--ease-bounce)] hover:-translate-y-1.5 sm:p-5",
                      isRight && "scale-105 bg-[#E8F8E0] ring-8 ring-[#5DAA3A]",
                      isWrong && "animate-[shake_0.5s_ease-in-out] opacity-45 grayscale",
                      picked !== null && !isRight && "opacity-40",
                    )}
                  >
                    <span className="grid aspect-square w-full place-items-center overflow-hidden rounded-[1.25rem] bg-[#FFF6E6] text-[clamp(3rem,10vw,6.5rem)] leading-none">
                      {c.hero ? <Character id={c.hero} decorative sizes="200px" className="!h-[88%] !w-auto" /> : c.pic?.startsWith("/") ? <Image src={c.pic} alt="" width={360} height={360} sizes="220px" className="h-[86%] w-auto object-contain" /> : c.pic}
                    </span>
                    <span className="text-lg font-extrabold text-[#2a1d0c] sm:text-2xl">{c.label}</span>
                    {isRight ? (
                      <span className="absolute -top-5 grid size-14 animate-pop place-items-center rounded-full border-[3px] border-[#26213f] bg-white shadow-[0_4px_0_#26213f]">
                        <Icon name="check" size={30} />
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
          {picked !== null ? <p className="animate-pop rounded-full bg-white px-6 py-3 text-2xl font-extrabold text-[#3c7a22] shadow-lg">{r.cheer} 🎉</p> : null}
        </div>
      )}
    </div>
  );
}
