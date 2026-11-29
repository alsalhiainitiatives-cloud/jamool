"use client";

import Image from "next/image";
import { useCallback, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Celebration } from "@/components/ui/Celebration";
import { WorldIcon as Glyph } from "@/components/ui/WorldIcon";
import { useToast } from "@/components/ui/Toast";
import { audioSrc, flatArt, type Lesson, type Pic } from "@/data/pilot";
import { glyphArt } from "@/data/strokes";
import { cn } from "@/lib/cn";
import { completeActivity } from "@/lib/progress";
import { CartoonGlyph } from "./CartoonGlyph";
import { GuidedTrace } from "./GuidedTrace";
import { ChoiceQuiz, MarkedWord, type QuizQuestion } from "./Pieces";
import { SayIt } from "./SayIt";

/* ------------------------------------------------------------------ */
/* Sound                                                               */
/* ------------------------------------------------------------------ */

function usePlayer() {
  const current = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const play = useCallback((name: string) => {
    current.current?.pause();
    const a = new Audio(audioSrc(name));
    current.current = a;
    setPlaying(name);
    a.onended = a.onerror = () => setPlaying((p) => (p === name ? null : p));
    void a.play().catch(() => setPlaying(null));
  }, []);
  return { play, playing };
}

function SoundButton({ onClick, active, label, big }: { onClick: () => void; active: boolean; label: string; big?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "relative grid shrink-0 place-items-center rounded-full bg-saffron text-navy shadow-[0_6px_0_#d9942a] transition-transform hover:scale-105 active:translate-y-1 active:shadow-[0_2px_0_#d9942a]",
        big ? "size-20" : "size-14",
      )}
    >
      {active ? <span aria-hidden className="absolute inset-0 rounded-full ring-8 ring-saffron/40 motion-safe:animate-ping" /> : null}
      <svg aria-hidden width={big ? 38 : 28} height={big ? 38 : 28} viewBox="0 0 24 24" fill="currentColor">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
        <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </button>
  );
}

/** Flat illustration; tap to hear its name. */
function PicTile({ p, onPlay, className, sizes = "200px" }: { p: Pic; onPlay?: (a: string) => void; className?: string; sizes?: string }) {
  const img = <Image src={flatArt(p.art)} alt={p.word} width={640} height={640} sizes={sizes} draggable={false} className={cn("h-auto w-full select-none", className)} />;
  return p.audio && onPlay ? (
    <button type="button" onClick={() => onPlay(p.audio!)} aria-label={`استمع: ${p.word}`} className="block w-full transition-transform duration-300 ease-[var(--ease-bounce)] hover:scale-105 active:scale-95">
      {img}
    </button>
  ) : (
    img
  );
}

function Group({ art, count, size = "md", word }: { art: string; count: number; size?: "sm" | "md" | "hero"; word: string }) {
  return (
    <span className={cn("flex items-center justify-center", size === "sm" ? "flex-wrap gap-0.5" : "gap-3")} role="img" aria-label={`${count} ${word}`}>
      {Array.from({ length: count }, (_, i) => (
        <Image key={i} src={flatArt(art)} alt="" width={640} height={640} sizes="120px" className={size === "sm" ? "w-12 sm:w-14" : size === "hero" ? "w-28 sm:w-32" : "w-28 sm:w-36"} />
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Cards                                                               */
/* ------------------------------------------------------------------ */

type CardId = "see" | "forms" | "say" | "write" | "quiz";

const cardMeta = (kind: Lesson["kind"]): { id: CardId; label: string }[] => [
  { id: "see", label: "تعرّف" },
  { id: "forms", label: kind === "letter" ? "أشكاله" : "عُدّ" },
  { id: "say", label: "انطق" },
  { id: "write", label: "اكتب" },
  { id: "quiz", label: "اختبر" },
];

export function PilotLesson({ lesson, progressId }: { lesson: Lesson; progressId: string }) {
  const toast = useToast();
  const { play, playing } = usePlayer();
  const cards = cardMeta(lesson.kind);
  const [i, setI] = useState(0);
  const [done, setDone] = useState<CardId[]>([]);
  const [result, setResult] = useState<number | null>(null);
  const [counted, setCounted] = useState<number[]>([]);
  const tint = glyphArt[lesson.glyph]?.colors.light ?? "#ECE4FF";
  const card = cards[i].id;

  const mark = useCallback((c: CardId) => setDone((d) => (d.includes(c) ? d : [...d, c])), []);
  const go = (k: number) => {
    mark(card);
    setI(Math.max(0, Math.min(cards.length - 1, k)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const finishQuiz = useCallback(
    (stars: number) => {
      mark("quiz");
      setResult(stars);
      if (completeActivity(progressId, stars)) toast(`أتممت ${lesson.title}! ${"⭐".repeat(stars)}`);
    },
    [lesson.title, mark, progressId, toast],
  );

  const numberWords = ["wahid", "ithnan"];

  let body: ReactNode;
  if (card === "see") {
    body = (
      <div className="flex flex-col items-center gap-6">
        <div className="grid w-full items-center gap-6 sm:grid-cols-2">
          <div className="flex flex-col items-center gap-3">
            <CartoonGlyph glyph={lesson.glyph} className="w-52 animate-bob sm:w-60" />
            <div className="flex items-center gap-3">
              <SoundButton big onClick={() => play(lesson.audio)} active={playing === lesson.audio} label={`استمع: ${lesson.name}`} />
              <span className="font-display text-3xl font-extrabold text-navy">{lesson.name}</span>
            </div>
          </div>
          <div className="flex flex-col items-center gap-3">
            <div className={cn("grid place-items-center p-5", lesson.kind === "letter" ? "w-56 rounded-full sm:w-64" : "min-h-56 w-full max-w-xs rounded-[2.5rem]")} style={{ background: tint }}>
              {lesson.kind === "letter" ? (
                <PicTile p={lesson.hero} onPlay={play} />
              ) : (
                <button type="button" onClick={() => play(lesson.hero.audio!)} aria-label={`استمع: ${lesson.hero.word}`}>
                  <Group art={lesson.count!.art} count={lesson.glyph === "١" ? 1 : 2} word={lesson.hero.word} size="hero" />
                </button>
              )}
            </div>
            <p className="font-display text-4xl font-extrabold text-navy">
              {lesson.kind === "letter" ? <MarkedWord word={lesson.hero.word} at={0} /> : lesson.hero.word}
            </p>
          </div>
        </div>
        <p className="text-center text-lg text-[#4b5482]">اضغط الزر الأصفر لتسمع، والمس الصورة لتسمع اسمها.</p>
      </div>
    );
  } else if (card === "forms" && lesson.forms) {
    body = (
      <div className="flex flex-col items-center gap-6">
        <h3 className="text-center font-display text-2xl font-bold text-navy sm:text-3xl">أين يسكن {lesson.title} في الكلمة؟</h3>
        <ul className="grid w-full gap-4 sm:grid-cols-3">
          {lesson.forms.map((f) => (
            <li key={f.label} className="relative flex flex-col items-center overflow-hidden rounded-[2rem] bg-white pb-5 shadow-[0_8px_0_rgb(31_42_92/0.08)] ring-2 ring-navy/5">
              <span className="mt-4 rounded-full px-3 py-1 text-sm font-bold text-navy" style={{ background: tint }}>
                {f.label}
              </span>
              <div className="w-36 px-2 pt-2 sm:w-40">
                <PicTile p={f.pic} onPlay={play} sizes="160px" />
              </div>
              <MarkedWord word={f.pic.word} at={f.at} className="font-display text-5xl font-extrabold text-navy" />

            </li>
          ))}
        </ul>
        <p className="text-center text-lg text-[#4b5482]">الحرف الملوّن هو {lesson.title.replace("حرف ", "")}. المس الصورة لتسمع الكلمة.</p>
      </div>
    );
  } else if (card === "forms" && lesson.count) {
    const n = lesson.glyph === "١" ? 1 : 2;
    const all = counted.length === n;
    body = (
      <div className="flex flex-col items-center gap-6 text-center">
        <h3 className="font-display text-2xl font-bold text-navy sm:text-3xl">{all ? `أحسنت! ${lesson.count.phrase}` : "المسها واحدة واحدة وعُدّ معي"}</h3>
        <div className="flex flex-wrap justify-center gap-5 rounded-[2rem] p-6" style={{ background: tint }}>
          {Array.from({ length: n }, (_, k) => {
            const on = counted.includes(k);
            return (
              <button
                key={k}
                type="button"
                onClick={() => {
                  if (on) return;
                  const next = [...counted, k];
                  setCounted(next);
                  play(next.length === n ? lesson.count!.audio : numberWords[next.length - 1]);
                }}
                aria-label={on ? `عددتها: ${counted.indexOf(k) + 1}` : "المس لتعدّ"}
                className={cn("relative rounded-3xl p-2 transition-transform duration-300 ease-[var(--ease-bounce)]", on ? "scale-110 bg-white shadow-soft" : "hover:scale-105")}
              >
                <Image src={flatArt(lesson.count!.art)} alt="" width={640} height={640} sizes="180px" className={cn("w-36 sm:w-44", !on && "opacity-80")} />
                {on ? (
                  <span className="absolute -end-2 -top-2 grid size-12 place-items-center rounded-full bg-[#5b4ae6] font-display text-2xl font-extrabold text-white shadow-sticker">
                    {["١", "٢"][counted.indexOf(k)]}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-4">
          <CartoonGlyph glyph={lesson.glyph} className="w-24" />
          <span className="font-display text-4xl font-extrabold text-navy">{all ? lesson.name : "…"}</span>
        </div>
      </div>
    );
  } else if (card === "say") {
    body = (
      <SayIt
        targets={[
          {
            ask: lesson.kind === "letter" ? "قل اسم الحرف" : "قل اسم العدد",
            say: lesson.name,
            accept: lesson.accept,
            audio: lesson.audio,
            show: <CartoonGlyph glyph={lesson.glyph} className="w-40 sm:w-48" />,
          },
          ...(lesson.kind === "letter"
            ? [
                {
                  ask: "والآن قل اسم الصورة",
                  say: lesson.hero.word,
                  accept: [lesson.hero.word],
                  audio: lesson.hero.audio,
                  show: (
                    <div className="w-44 rounded-full p-4" style={{ background: tint }}>
                      <PicTile p={lesson.hero} />
                    </div>
                  ),
                },
              ]
            : []),
        ]}
        onDone={() => go(3)}
      />
    );
  } else if (card === "write") {
    body = (
      <div className="flex flex-col items-center gap-2">
        <h3 className="text-center font-display text-2xl font-bold text-navy sm:text-3xl">تعلّم كيف تكتب {lesson.glyph}</h3>
        <GuidedTrace key={lesson.glyph} glyph={lesson.glyph} onDone={() => mark("write")} />
      </div>
    );
  } else {
    body =
      result !== null ? (
        <div className="flex flex-col items-center gap-4 py-2 text-center">
          <Celebration />
          <CartoonGlyph glyph={lesson.glyph} mood="wow" className="w-40" />
          <div className="flex gap-1">
            {[0, 1, 2].map((k) => (
              <Glyph key={k} name="star" size={52} className={cn("drop-shadow-[0_4px_0_#d9942a]", k < result ? "animate-pop text-saffron" : "text-navy/10")} style={{ animationDelay: `${k * 150}ms` }} />
            ))}
          </div>
          <p className="font-display text-3xl font-bold text-navy">أنهيت رحلة {lesson.title}!</p>
          <div className="flex flex-wrap justify-center gap-3">
            {lesson.next ? (
              <Button href={lesson.next.href} variant="primary" size="lg">
                {lesson.next.label}
                <Glyph name="forward" size={20} />
              </Button>
            ) : null}
            <Button variant="soft" size="lg" onClick={() => setResult(null)}>
              <Glyph name="refresh" size={20} />
              أعد الاختبار
            </Button>
          </div>
        </div>
      ) : (
        <ChoiceQuiz key={done.length} questions={toQuestions(lesson)} onFinish={finishQuiz} />
      );
  }

  return (
    <div className="mx-auto mt-6 grid max-w-3xl gap-5">
      {/* progress */}
      <ol className="flex items-center justify-center gap-1.5 sm:gap-2" aria-label="بطاقات الدرس">
        {cards.map((c, k) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => go(k)}
              aria-current={k === i ? "step" : undefined}
              className={cn(
                "flex min-h-10 items-center gap-1.5 rounded-full px-3 font-display text-sm font-bold transition-all sm:px-4 sm:text-base",
                k === i ? "bg-saffron text-navy shadow-[0_4px_0_#d9942a]" : done.includes(c.id) ? "bg-[#3fa34d] text-white" : "bg-white/10 text-cream ring-1 ring-white/15",
              )}
            >
              {done.includes(c.id) && k !== i ? <Glyph name="check" size={14} /> : <span className="opacity-70">{k + 1}</span>}
              <span className={cn(k !== i && "hidden sm:inline")}>{c.label}</span>
            </button>
          </li>
        ))}
      </ol>

      {/* the card */}
      <article key={card} className="relative animate-rise overflow-hidden rounded-[2.75rem] bg-[#FFFDF8] px-5 pb-8 pt-10 shadow-[0_14px_0_rgb(0_0_0/0.12)] sm:px-10">
        <span aria-hidden className="absolute inset-x-0 top-0 h-3" style={{ background: glyphArt[lesson.glyph]?.colors.base }} />
        {body}
      </article>

      {/* navigation */}
      {card !== "quiz" ? (
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => go(i - 1)} disabled={i === 0} className="inline-flex min-h-12 items-center gap-1 rounded-full px-4 font-display font-bold text-cream disabled:opacity-0">
            <Glyph name="back" size={20} />
            السابق
          </button>
          <Button variant="primary" size="lg" onClick={() => go(i + 1)}>
            التالي
            <Glyph name="forward" size={20} />
          </Button>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Quiz                                                                */
/* ------------------------------------------------------------------ */

function toQuestions(lesson: Lesson): QuizQuestion[] {
  const tint = glyphArt[lesson.glyph]?.colors.light;
  return lesson.quiz.map((q) => {
    switch (q.type) {
      case "pick-picture":
        return {
          prompt: q.prompt,
          answer: q.answer,
          options: q.options.map((o) => ({
            key: o.word,
            label: o.word,
            content: (
              <span className="flex flex-col items-center">
                <Image src={flatArt(o.art)} alt="" width={640} height={640} sizes="160px" className="w-[78%]" />
                <span className="font-display text-xl font-bold text-navy">{o.word}</span>
              </span>
            ),
          })),
        };
      case "pick-name":
        return {
          prompt: q.prompt,
          answer: q.answer,
          visual: (
            <div className="mx-auto w-44 rounded-full p-4 sm:w-52" style={{ background: tint }}>
              <Image src={flatArt(q.picture.art)} alt="" width={640} height={640} sizes="200px" className="w-full" />
            </div>
          ),
          options: q.options.map((w) => ({ key: w, label: w, content: <span className="font-display text-3xl font-extrabold text-navy sm:text-4xl">{w}</span> })),
        };
      case "pick-glyph":
        return {
          prompt: q.prompt,
          answer: q.answer,
          options: q.options.map((g) => ({
            key: g,
            label: g,
            content: glyphArt[g] ? <CartoonGlyph glyph={g} className="w-[80%]" /> : <span className="font-display text-7xl font-extrabold text-navy">{g}</span>,
          })),
        };
      case "count":
        return {
          prompt: q.prompt,
          answer: q.answer,
          visual: <Group art={q.art} count={q.count} word={q.prompt} />,
          options: q.options.map((n) => ({ key: n, label: n, content: <span className="font-display text-7xl font-extrabold text-navy">{n}</span> })),
        };
      case "pick-group":
        return {
          prompt: q.prompt,
          answer: String(q.answer),
          options: q.groups.map((n) => ({ key: String(n), label: String(n), content: <Group art={q.art} count={n} size="sm" word="" /> })),
        };
    }
  });
}
