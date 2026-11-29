"use client";

import { useCallback, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Celebration } from "@/components/ui/Celebration";
import { WorldIcon as Glyph } from "@/components/ui/WorldIcon";
import { useToast } from "@/components/ui/Toast";
import { letterForms, letters, lookAlikes, numbers, type Letter, type NumberCard } from "@/data/letters";
import { letterProgressId, numberProgressId } from "@/data/noor";
import { cn } from "@/lib/cn";
import { completeActivity } from "@/lib/progress";
import { sample, shuffle } from "@/lib/random";
import { useArabicSpeech } from "@/lib/speech";
import { Art, ChoiceQuiz, MarkedWord, StageCard, Stepper, tints, type QuizQuestion, type StageId } from "./Pieces";
import { SayIt, type SayTarget } from "./SayIt";
import { TraceBoard } from "./TraceBoard";

/* ------------------------------------------------------------------ */
/* Shared frame: stepper + stage + finish                              */
/* ------------------------------------------------------------------ */

function Journey({
  render,
  finishTitle,
  nextHref,
  nextLabel,
  progressId,
}: {
  render: (stage: StageId, complete: (s: StageId) => void, go: (s: StageId) => void, finish: (stars: number) => void) => ReactNode;
  finishTitle: string;
  nextHref: string | null;
  nextLabel: string;
  progressId: string;
}) {
  const toast = useToast();
  const [stage, setStage] = useState<StageId>("see");
  const [done, setDone] = useState<StageId[]>([]);
  const [result, setResult] = useState<number | null>(null);

  const complete = useCallback((s: StageId) => setDone((d) => (d.includes(s) ? d : [...d, s])), []);
  const go = useCallback((s: StageId) => {
    setStage(s);
    setResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const finish = useCallback(
    (stars: number) => {
      complete("quiz");
      setResult(stars);
      if (completeActivity(progressId, stars)) toast(`أتممت الرحلة! ${"⭐".repeat(stars)}`);
    },
    [complete, progressId, toast],
  );

  return (
    <div className="mt-6 grid gap-6">
      <Stepper current={stage} done={done} onPick={go} />
      <StageCard>
        {result !== null ? (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <Celebration />
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <Glyph key={i} name="star" size={54} className={cn("drop-shadow-[0_4px_0_#d9942a]", i < result ? "animate-pop text-saffron" : "text-navy/10")} style={{ animationDelay: `${i * 150}ms` }} />
              ))}
            </div>
            <p className="font-display text-3xl font-bold text-navy">{finishTitle}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              {nextHref ? (
                <Button href={nextHref} variant="primary" size="lg">
                  {nextLabel}
                  <Glyph name="forward" size={20} />
                </Button>
              ) : null}
              <Button variant="soft" size="lg" onClick={() => go("quiz")}>
                <Glyph name="refresh" size={20} />
                أعد الاختبار
              </Button>
            </div>
          </div>
        ) : (
          <div key={stage} className="animate-rise">
            {render(stage, complete, go, finish)}
          </div>
        )}
      </StageCard>
    </div>
  );
}

/* The quiz is random, so it is built once on the client when the child reaches it. */
function LazyQuiz({ build, onFinish }: { build: () => QuizQuestion[]; onFinish: (stars: number) => void }) {
  const [questions] = useState(build);
  return <ChoiceQuiz questions={questions} onFinish={onFinish} />;
}

function NextButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <div className="mt-8 flex justify-center">
      <Button variant="primary" size="lg" onClick={onClick}>
        {children}
        <Glyph name="forward" size={20} />
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Letters                                                             */
/* ------------------------------------------------------------------ */

const glyphOf = (l: Letter) => (l.char === "هـ" ? "ه" : l.char);
const matches = (l: Letter, ch: string) => (l.char === "أ" ? "اأإآ".includes(ch) : l.char === "هـ" ? ch === "ه" : l.char === "ي" ? "يى".includes(ch) : ch === l.char);

function markAt(l: Letter, word: string, pos: 0 | 1 | 2) {
  const chars = [...word];
  if (pos === 0) return matches(l, chars[0]) ? 0 : -1;
  if (pos === 2) {
    for (let i = chars.length - 1; i >= 0; i--) if (matches(l, chars[i])) return i;
    return -1;
  }
  for (let i = 1; i < chars.length - 1; i++) if (matches(l, chars[i])) return i;
  return -1;
}

function letterQuiz(l: Letter, index: number): QuizQuestion[] {
  const others = letters.filter((_, j) => j !== index);
  const group = lookAlikes.find((g) => g.includes(l.char)) ?? [];
  const alike = (n: number) => {
    const near = shuffle(letters.filter((x) => group.includes(x.char) && x.char !== l.char));
    const far = shuffle(others.filter((x) => !near.includes(x)));
    return [...near, ...far].slice(0, n);
  };
  const tile = (x: Letter) => ({ key: x.char, label: `حرف ال${x.name}`, content: <span className="font-display text-6xl font-extrabold text-navy sm:text-7xl">{glyphOf(x)}</span> });
  const pic = (x: Letter) => ({ key: x.char, label: x.word, content: <Art slug={x.art} alt={x.word} className="max-w-[85%]" /> });
  return [
    { prompt: `أيّ صورة تبدأ بحرف ال${l.name}؟`, options: shuffle([l, ...sample(others, 2)]).map(pic), answer: l.char },
    { prompt: `أين حرف ال${l.name}؟`, options: shuffle([l, ...alike(3)]).map(tile), answer: l.char },
    {
      prompt: `بأيّ حرف تبدأ كلمة «${l.word}»؟`,
      visual: (
        <div className="mx-auto w-40 rounded-[2rem] bg-white p-3 shadow-soft sm:w-48">
          <Art slug={l.art} alt={l.word} />
        </div>
      ),
      options: shuffle([l, ...alike(2)]).map(tile),
      answer: l.char,
    },
  ];
}

export function LetterJourney({ letter, index }: { letter: Letter; index: number }) {
  const speech = useArabicSpeech();
  const next = index + 1 < letters.length ? `/noor/letters/${index + 2}` : null;
  const forms = letterForms(letter);
  const positional = [forms[0], forms.find((f) => f.label === "في البداية") ?? forms[0], forms.find((f) => f.label === "في الوسط") ?? forms[0], forms[forms.length - 1]];
  const examples: { label: string; form: string; word: string; at: number }[] = (["في أول الكلمة", "في وسط الكلمة", "في آخر الكلمة"] as const).map((label, k) => ({
    label,
    form: positional[k + 1].text,
    word: letter.examples[k],
    at: markAt(letter, letter.examples[k], k as 0 | 1 | 2),
  }));

  const sayTargets: SayTarget[] = [
    {
      ask: "قل اسم الحرف",
      say: letter.name,
      accept: [letter.name, letter.name.replace(/ء$/, ""), glyphOf(letter), `حرف ${letter.name}`],
      show: <span className="font-display text-[8rem] font-extrabold leading-none text-[#5b4ae6] sm:text-[10rem]">{glyphOf(letter)}</span>,
    },
    {
      ask: "والآن قل اسم الصورة",
      say: letter.word,
      accept: [letter.word],
      show: (
        <div className="w-44 rounded-[2rem] bg-white p-3 shadow-soft sm:w-52">
          <Art slug={letter.art} alt={letter.word} />
        </div>
      ),
    },
  ];

  return (
    <Journey
      progressId={letterProgressId(index)}
      finishTitle={`أنهيت رحلة حرف ال${letter.name}!`}
      nextHref={next}
      nextLabel={next ? `حرف ال${letters[index + 1].name}` : ""}
      render={(stage, complete, go, finish) => {
        if (stage === "see")
          return (
            <div>
              {/* Hero card */}
              <div className="grid items-center gap-6 sm:grid-cols-2">
                <div className="relative mx-auto w-full max-w-xs rounded-[2.25rem] p-5" style={{ background: tints[index % tints.length] }}>
                  <Art slug={letter.art} alt={letter.word} priority className="animate-bob" />
                </div>
                <div className="text-center">
                  <p className="font-display text-[9rem] font-extrabold leading-[0.9] text-[#5b4ae6] drop-shadow-[0_6px_0_#d8d0fb] sm:text-[11rem]">{glyphOf(letter)}</p>
                  <p className="mt-2 font-display text-2xl font-bold text-navy">حرف ال{letter.name}</p>
                  <p className="mt-3 font-display text-5xl font-extrabold text-navy">
                    <MarkedWord word={letter.word} at={0} />
                  </p>
                  {speech.available ? (
                    <Button variant="soft" size="sm" className="mt-4" onClick={() => speech.speak(`${letter.name}. ${letter.word}`)}>
                      <Glyph name="volume" size={18} />
                      استمع
                    </Button>
                  ) : null}
                </div>
              </div>

              {/* Positional forms */}
              <h3 className="mt-10 text-center font-display text-2xl font-bold text-navy">شكل الحرف في الكلمة</h3>
              <ul className="mt-5 grid gap-3 sm:grid-cols-3">
                {examples.map((e, k) => (
                  <li key={e.label} className="flex flex-col items-center gap-1 rounded-[1.75rem] bg-white px-4 py-5 shadow-soft" style={{ boxShadow: `inset 0 -6px 0 ${tints[(index + k + 1) % tints.length]}` }}>
                    <span className="rounded-full px-3 py-0.5 text-sm font-bold text-[#4b5482]" style={{ background: tints[(index + k + 1) % tints.length] }}>
                      {e.label}
                    </span>
                    <span className="font-display text-7xl font-extrabold leading-tight text-[#f0563a]">{e.form}</span>
                    <MarkedWord word={e.word} at={e.at} className="font-display text-4xl font-bold text-navy" />
                  </li>
                ))}
              </ul>
              <NextButton
                onClick={() => {
                  complete("see");
                  go("draw");
                }}
              >
                هيا نرسم الحرف
              </NextButton>
            </div>
          );
        if (stage === "draw")
          return (
            <div>
              <p className="mb-5 text-center font-display text-2xl font-bold text-navy">ارسم حرف ال{letter.name} بإصبعك</p>
              <TraceBoard glyph={glyphOf(letter)} onPass={() => complete("draw")} />
              <NextButton onClick={() => { complete("draw"); go("say"); }}>هيا ننطق الحرف</NextButton>
            </div>
          );
        if (stage === "say")
          return (
            <SayIt
              targets={sayTargets}
              onDone={() => {
                complete("say");
                go("quiz");
              }}
            />
          );
        return <LazyQuiz build={() => letterQuiz(letter, index)} onFinish={finish} />;
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Numbers                                                             */
/* ------------------------------------------------------------------ */

function Pile({ slug, alt, count, size = "md", onTap, lit }: { slug: string; alt: string; count: number; size?: "sm" | "md"; onTap?: (i: number) => void; lit?: number[] }) {
  return (
    <ul className={cn("mx-auto flex flex-wrap justify-center", size === "sm" ? "max-w-[9rem] gap-0.5" : "max-w-xl gap-2 sm:gap-3")} aria-label={`${count} ${alt}`}>
      {Array.from({ length: count }, (_, i) => {
        const on = lit?.includes(i);
        const order = lit ? lit.indexOf(i) + 1 : 0;
        const body = <Art slug={slug} alt="" className={cn(size === "sm" ? "w-7 sm:w-9" : "w-16 sm:w-24", lit && !on && "opacity-60")} />;
        return (
          <li key={i} className="relative">
            {onTap ? (
              <button type="button" onClick={() => onTap(i)} aria-label={on ? `عددته: ${order}` : alt} className={cn("rounded-2xl p-1 transition-transform duration-300 ease-[var(--ease-bounce)]", on ? "scale-110 bg-white shadow-soft" : "hover:scale-105")}>
                {body}
              </button>
            ) : (
              body
            )}
            {on ? <span className="absolute -end-1 -top-1 grid size-7 place-items-center rounded-full bg-[#5b4ae6] font-display text-sm font-bold text-white shadow-sticker">{numbers[order - 1]?.indic}</span> : null}
          </li>
        );
      })}
    </ul>
  );
}

function numberQuiz(n: NumberCard): QuizQuestion[] {
  const others = numbers.filter((x) => x.value !== n.value);
  const near = (k: number) => shuffle(others).sort((a, b) => Math.abs(a.value - n.value) - Math.abs(b.value - n.value)).slice(0, k);
  const numeral = (x: NumberCard) => ({ key: String(x.value), label: `العدد ${x.name}`, content: <span className="font-display text-6xl font-extrabold text-navy sm:text-7xl">{x.indic}</span> });
  return [
    {
      prompt: `كم ${n.noun} ترى؟`,
      visual: <Pile slug={n.art} alt={n.noun} count={n.value} />,
      options: shuffle([n, ...near(2)]).map(numeral),
      answer: String(n.value),
    },
    { prompt: `أين العدد ${n.indic}؟`, options: shuffle([n, ...sample(others, 3)]).map(numeral), answer: String(n.value) },
    {
      prompt: `أيّ مجموعة فيها ${n.indic}؟`,
      options: shuffle([n, ...near(2)]).map((x) => ({ key: String(x.value), label: `${x.value}`, content: <Pile slug={n.art} alt={n.noun} count={x.value} size="sm" /> })),
      answer: String(n.value),
    },
  ];
}

export function NumberJourney({ card }: { card: NumberCard }) {
  const speech = useArabicSpeech();
  const [lit, setLit] = useState<number[]>([]);
  const next = card.value < numbers.length ? `/noor/numbers/${card.value + 1}` : null;
  const counted = lit.length === card.value;

  const sayTargets: SayTarget[] = [
    {
      ask: "قل اسم العدد",
      say: card.name,
      accept: [card.name, ...card.spoken, String(card.value), card.indic],
      show: <span className="font-display text-[8rem] font-extrabold leading-none text-[#5b4ae6] sm:text-[10rem]">{card.indic}</span>,
    },
  ];

  return (
    <Journey
      progressId={numberProgressId(card.value)}
      finishTitle={`أنهيت رحلة العدد ${card.name}!`}
      nextHref={next}
      nextLabel={next ? `العدد ${numbers[card.value].name}` : ""}
      render={(stage, complete, go, finish) => {
        if (stage === "see")
          return (
            <div className="text-center">
              <div className="flex flex-wrap items-center justify-center gap-6">
                <p className="font-display text-[9rem] font-extrabold leading-[0.9] text-[#5b4ae6] drop-shadow-[0_6px_0_#d8d0fb] sm:text-[11rem]">{card.indic}</p>
                <div>
                  <p className="font-display text-4xl font-extrabold text-navy">{card.name}</p>
                  {speech.available ? (
                    <Button variant="soft" size="sm" className="mt-3" onClick={() => speech.speak(card.name)}>
                      <Glyph name="volume" size={18} />
                      استمع
                    </Button>
                  ) : null}
                </div>
              </div>
              <p className="mt-6 font-display text-2xl font-bold text-navy">{counted ? `أحسنت! عددتها: ${card.indic}` : "المسها واحدة واحدة وعُدّ معي"}</p>
              <div className="mt-5 rounded-[2rem] p-4 sm:p-6" style={{ background: tints[card.value % tints.length] }}>
                <Pile
                  slug={card.art}
                  alt={card.noun}
                  count={card.value}
                  lit={lit}
                  onTap={(i) => {
                    if (lit.includes(i)) return;
                    const k = lit.length + 1;
                    setLit([...lit, i]);
                    if (speech.available) speech.speak(numbers[k - 1].name);
                  }}
                />
              </div>
              <p aria-live="polite" className="mt-4 font-display text-5xl font-extrabold text-[#5b4ae6]">
                {lit.length ? numbers[lit.length - 1].indic : "…"}
              </p>
              <NextButton
                onClick={() => {
                  complete("see");
                  go("draw");
                }}
              >
                هيا نرسم العدد
              </NextButton>
            </div>
          );
        if (stage === "draw")
          return (
            <div>
              <p className="mb-5 text-center font-display text-2xl font-bold text-navy">ارسم العدد {card.indic} بإصبعك</p>
              <TraceBoard glyph={card.indic} onPass={() => complete("draw")} />
              <NextButton onClick={() => { complete("draw"); go("say"); }}>هيا ننطق العدد</NextButton>
            </div>
          );
        if (stage === "say")
          return (
            <SayIt
              targets={sayTargets}
              onDone={() => {
                complete("say");
                go("quiz");
              }}
            />
          );
        return <LazyQuiz build={() => numberQuiz(card)} onFinish={finish} />;
      }}
    />
  );
}
