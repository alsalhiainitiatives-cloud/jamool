"use client";

import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import { Celebration } from "@/components/ui/Celebration";
import { WorldIcon as Glyph } from "@/components/ui/WorldIcon";
import { artSrc } from "@/data/letters";
import { cn } from "@/lib/cn";

/* ------------------------------------------------------------------ */
/* Illustration on a soft card                                         */
/* ------------------------------------------------------------------ */

export const tints = ["#FFE7BD", "#D5F0EA", "#ECE4FF", "#FFE0D6", "#DBE9FF", "#E2F3D3"];

export function Art({ slug, alt, className, priority }: { slug: string; alt: string; className?: string; priority?: boolean }) {
  return <Image src={artSrc(slug)} alt={alt} width={640} height={640} priority={priority} draggable={false} className={cn("h-auto w-full select-none", className)} sizes="(max-width: 640px) 60vw, 320px" />;
}

/* ------------------------------------------------------------------ */
/* Stage stepper                                                       */
/* ------------------------------------------------------------------ */

export type StageId = "see" | "draw" | "say" | "quiz";

export const stages: { id: StageId; label: string; icon: ReactNode }[] = [
  {
    id: "see",
    label: "تعرّف",
    icon: (
      <svg aria-hidden width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
        <circle cx="12" cy="12" r="3" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: "draw",
    label: "ارسم",
    icon: (
      <svg aria-hidden width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15.5 4.5l4 4L9 19l-5 1 1-5z" />
        <path d="M13.5 6.5l4 4" />
      </svg>
    ),
  },
  {
    id: "say",
    label: "انطق",
    icon: (
      <svg aria-hidden width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
      </svg>
    ),
  },
  { id: "quiz", label: "اختبر", icon: <Glyph name="star" size={26} /> },
];

export function Stepper({ current, done, onPick }: { current: StageId; done: StageId[]; onPick: (s: StageId) => void }) {
  return (
    <ol className="relative mx-auto grid max-w-lg grid-cols-4" aria-label="مراحل التعلّم">
      <span aria-hidden className="absolute inset-x-[12.5%] top-7 h-1.5 rounded-full bg-white/15" />
      {stages.map((s, i) => {
        const on = s.id === current;
        const ok = done.includes(s.id);
        return (
          <li key={s.id} className="relative flex justify-center">
            <button type="button" onClick={() => onPick(s.id)} aria-current={on ? "step" : undefined} className="group flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  "relative grid size-14 place-items-center rounded-full ring-4 transition-all duration-300 group-hover:scale-105",
                  on ? "scale-110 bg-saffron text-navy ring-white shadow-[0_5px_0_#d9942a]" : ok ? "bg-[#3fa34d] text-white ring-[#3fa34d]/30" : "bg-[#2a2578] text-[#c9c6f5] ring-white/10",
                )}
              >
                {s.icon}
                {ok && !on ? (
                  <span className="absolute -end-1 -top-1 grid size-5 place-items-center rounded-full bg-white text-[#3fa34d]">
                    <Glyph name="check" size={13} />
                  </span>
                ) : null}
              </span>
              <span className={cn("font-display text-base font-bold", on ? "text-saffron" : "text-cream")}>
                <span className="sr-only">المرحلة {i + 1}: </span>
                {s.label}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** The cream card every stage sits on. */
export function StageCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("relative rounded-[2rem] bg-cream px-4 py-6 shadow-lift ring-4 ring-white/15 sm:px-8 sm:py-8", className)}>{children}</div>;
}

/** Word with one letter painted in colour. Arabic shaping holds across the span. */
export function MarkedWord({ word, at, className }: { word: string; at: number; className?: string }) {
  if (at < 0) return <span className={className}>{word}</span>;
  return (
    <span className={className}>
      {word.slice(0, at)}
      <span className="text-[#f0563a]">{word[at]}</span>
      {word.slice(at + 1)}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Picture / letter quiz                                               */
/* ------------------------------------------------------------------ */

export type QuizOption = { key: string; label: string; content: ReactNode; tint?: string };
export type QuizQuestion = { prompt: string; visual?: ReactNode; options: QuizOption[]; answer: string };

/**
 * A short, friendly quiz: big tappable cards; a wrong pick wiggles and
 * fades, the right one glows and the next question slides in. Stars count
 * the questions answered on the first try.
 */
export function ChoiceQuiz({ questions, onFinish }: { questions: QuizQuestion[]; onFinish: (stars: number) => void }) {
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [firstTry, setFirstTry] = useState(0);
  const q = questions[i];

  useEffect(() => {
    if (!solved) return;
    const t = window.setTimeout(() => {
      if (i + 1 < questions.length) {
        setI(i + 1);
        setWrong([]);
        setSolved(false);
      } else {
        onFinish(Math.max(1, firstTry));
      }
    }, 1200);
    return () => window.clearTimeout(t);
  }, [solved, i, questions.length, firstTry, onFinish]);

  function pick(key: string) {
    if (solved || wrong.includes(key)) return;
    if (key === q.answer) {
      setSolved(true);
      if (wrong.length === 0) setFirstTry((n) => n + 1);
    } else {
      setWrong((w) => [...w, key]);
    }
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex gap-2" aria-label={`السؤال ${i + 1} من ${questions.length}`}>
        {questions.map((_, j) => (
          <span key={j} className={cn("h-2.5 w-10 rounded-full transition-colors", j < i || (j === i && solved) ? "bg-[#3fa34d]" : j === i ? "bg-[#5b4ae6]" : "bg-navy/10")} />
        ))}
      </div>

      <div key={i} className="flex w-full animate-rise flex-col items-center gap-5">
        <p className="text-center font-display text-2xl font-bold text-navy sm:text-3xl">{q.prompt}</p>
        {q.visual ? <div className="w-full">{q.visual}</div> : null}
        <ul className={cn("grid w-full max-w-2xl gap-3 sm:gap-4", q.options.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3")}>
          {q.options.map((o, j) => {
            const isWrong = wrong.includes(o.key);
            const isRight = solved && o.key === q.answer;
            return (
              <li key={o.key}>
                <button
                  type="button"
                  onClick={() => pick(o.key)}
                  aria-label={o.label}
                  disabled={isWrong}
                  className={cn(
                    "relative grid aspect-square w-full place-items-center overflow-hidden rounded-[1.75rem] p-2 shadow-[0_6px_0_rgb(31_42_92/0.12)] ring-4 transition-all duration-300 ease-[var(--ease-bounce)]",
                    "hover:-translate-y-1 hover:shadow-[0_9px_0_rgb(31_42_92/0.12)] active:translate-y-1 active:shadow-none",
                    isRight ? "scale-105 ring-[#3fa34d]" : "ring-transparent",
                    isWrong && "animate-shake opacity-40 grayscale",
                  )}
                  style={{ background: o.tint ?? tints[j % tints.length] }}
                >
                  {isRight ? <Celebration /> : null}
                  {o.content}
                  {isRight ? (
                    <span className="absolute end-2 top-2 grid size-8 place-items-center rounded-full bg-[#3fa34d] text-white shadow-sticker">
                      <Glyph name="check" size={18} />
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
        <p aria-live="polite" className="min-h-8 font-display text-xl font-bold">
          {solved ? <span className="text-[#1f7a4a]">{["أحسنت!", "رائع!", "ممتاز!"][i % 3]}</span> : wrong.length ? <span className="text-[#b6351c]">حاول مرة أخرى 💪</span> : null}
        </p>
      </div>
    </div>
  );
}
