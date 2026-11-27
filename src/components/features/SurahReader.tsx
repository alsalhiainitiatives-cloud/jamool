"use client";

import { useState } from "react";
import { Gem } from "@/components/surahs/Hud";
import { Button } from "@/components/ui/Button";
import { Celebration } from "@/components/ui/Celebration";
import { Glyph } from "@/components/ui/Glyph";
import { useToast } from "@/components/ui/Toast";
import { surahProgressId, toIndic, type Surah } from "@/data/surahs";
import { cn } from "@/lib/cn";
import { completeActivity, useProgress } from "@/lib/progress";

type Mode = "read" | "repeat" | "memorise";
const REPEATS = 3;

const modes: { id: Mode; label: string; hint: string }[] = [
  { id: "read", label: "اقرأ", hint: "اقرأ السورة كاملة بهدوء" },
  { id: "repeat", label: "ردّد", hint: `ردّد كل آية ${toIndic(REPEATS)} مرات` },
  { id: "memorise", label: "احفظ", hint: "اقرأ من حفظك ثم تأكّد" },
];

/**
 * A surah in three steps, like landing on a planet: read it, repeat it
 * verse by verse, then recite it from memory. The verse text is shown
 * exactly as stored; nothing here alters it.
 */
export function SurahReader({ surah }: { surah: Surah }) {
  const p = useProgress();
  const [mode, setMode] = useState<Mode>("read");
  const doneOf = {
    read: p.has(surahProgressId.read(surah.slug)),
    repeat: p.has(surahProgressId.repeat(surah.slug)),
    memorise: p.has(surahProgressId.memorised(surah.slug)),
  };

  return (
    <div>
      {/* Steps: read → repeat → memorise */}
      <div role="tablist" aria-label="مراحل السورة" className="relative mx-auto grid max-w-xl grid-cols-3 gap-2">
        <span aria-hidden className="absolute inset-x-[16%] top-7 h-1 rounded-full bg-white/15 sm:top-8" />
        {modes.map((m, i) => {
          const on = mode === m.id;
          const done = doneOf[m.id];
          return (
            <button
              key={m.id}
              role="tab"
              type="button"
              aria-selected={on}
              onClick={() => setMode(m.id)}
              className="group relative flex flex-col items-center gap-1.5 rounded-lg pb-1"
            >
              <span
                className={cn(
                  "grid size-14 place-items-center rounded-full font-display text-xl font-extrabold ring-4 transition-transform duration-300 group-hover:scale-105 sm:size-16",
                  on ? "bg-saffron text-navy ring-white shadow-[0_5px_0_#d9942a]" : done ? "bg-teal text-white ring-teal/30" : "bg-[#2a2578] text-cream ring-white/10",
                )}
              >
                {done && !on ? <Glyph name="check" size={26} /> : toIndic(i + 1)}
              </span>
              <span className={cn("font-display text-lg font-bold", on ? "text-saffron" : "text-cream")}>{m.label}</span>
              <span className="hidden text-xs text-[#c9c6f5] sm:block">{m.hint}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {mode === "read" ? <ReadMode surah={surah} onNext={() => setMode("repeat")} /> : null}
        {mode === "repeat" ? <RepeatMode key={surah.slug} surah={surah} onNext={() => setMode("memorise")} /> : null}
        {mode === "memorise" ? <MemoriseMode key={surah.slug} surah={surah} /> : null}
      </div>
    </div>
  );
}

function Basmala({ text, className }: { text: string; className?: string }) {
  return <p className={cn("text-center font-quran leading-[2.2] text-accent-deep", className)}>{text}</p>;
}

function Scroll({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("relative rounded-xl bg-cream px-5 py-8 shadow-lift ring-4 ring-white/20 sm:px-10 sm:py-12", className)}>{children}</div>;
}

function AyahMark({ n }: { n: number }) {
  return <span className="whitespace-nowrap text-accent-deep">﴿{toIndic(n)}﴾</span>;
}

/* ---------------------------------------------------------------- */

function ReadMode({ surah, onNext }: { surah: Surah; onNext: () => void }) {
  const toast = useToast();
  return (
    <Scroll>
      {surah.basmala ? <Basmala text={surah.basmala} className="mb-6 text-3xl sm:text-4xl" /> : null}
      <ol className="grid gap-2">
        {surah.ayahs.map((a) => (
          <li key={a.number} lang="ar" className="px-1 font-quran text-[1.6rem] leading-[2.3] text-navy sm:text-[2.3rem]">
            {a.text} <AyahMark n={a.number} />
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          variant="accent"
          size="lg"
          onClick={() => {
            if (completeActivity(surahProgressId.read(surah.slug), 1)) toast("أتممت القراءة! نجمة جديدة");
            onNext();
          }}
        >
          <Glyph name="check" size={20} />
          قرأتها، لننتقل إلى الترديد
        </Button>
      </div>
    </Scroll>
  );
}

/* ---------------------------------------------------------------- */

function RepeatMode({ surah, onNext }: { surah: Surah; onNext: () => void }) {
  const toast = useToast();
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const total = surah.ayahs.length;
  const ayah = surah.ayahs[index];

  function repeated() {
    const n = count + 1;
    if (n < REPEATS) return setCount(n);
    if (index === total - 1) {
      setCount(n);
      setFinished(true);
      if (completeActivity(surahProgressId.repeat(surah.slug), 1)) toast("ردّدت السورة كلها! نجمة جديدة");
      return;
    }
    setIndex(index + 1);
    setCount(0);
  }

  function jump(i: number) {
    setIndex(i);
    setCount(0);
    setFinished(false);
  }

  if (finished) {
    return (
      <Scroll className="text-center">
        <Celebration />
        <p className="font-display text-3xl font-bold text-navy">أحسنت! ردّدت سورة {surah.name} كاملة</p>
        <p className="mt-2 text-lg text-[#4b5482]">الآن جرّب أن تقرأها من حفظك.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="accent" size="lg" onClick={onNext}>
            انتقل إلى الحفظ
            <Glyph name="forward" size={20} />
          </Button>
          <Button variant="soft" size="lg" onClick={() => jump(0)}>
            <Glyph name="refresh" size={20} />
            ردّد مرة أخرى
          </Button>
        </div>
      </Scroll>
    );
  }

  return (
    <Scroll>
      {/* Verse trail */}
      <ol aria-label="الآيات" className="mb-6 flex flex-wrap justify-center gap-2">
        {surah.ayahs.map((a, i) => (
          <li key={a.number}>
            <button
              type="button"
              onClick={() => jump(i)}
              aria-label={`الآية ${toIndic(a.number)}`}
              aria-current={i === index ? "step" : undefined}
              className={cn(
                "grid size-10 place-items-center rounded-full font-display text-sm font-bold transition-all",
                i === index ? "scale-110 bg-accent-deep text-white shadow-sticker" : i < index ? "bg-accent text-white" : "bg-white text-navy ring-2 ring-navy/10",
              )}
            >
              {i < index ? <Glyph name="check" size={16} /> : toIndic(a.number)}
            </button>
          </li>
        ))}
      </ol>

      {index === 0 && surah.basmala ? <Basmala text={surah.basmala} className="mb-2 text-2xl sm:text-3xl" /> : null}
      <p key={index} lang="ar" aria-live="polite" className="animate-pop text-center font-quran text-[2rem] leading-[2.2] text-navy sm:text-[2.9rem]">
        {ayah.text} <AyahMark n={ayah.number} />
      </p>

      {/* Echo rings: one per repetition */}
      <div className="mt-8 flex flex-col items-center gap-4">
        <div className="flex gap-3" aria-label={`ردّدتها ${toIndic(count)} من ${toIndic(REPEATS)}`} role="img">
          {Array.from({ length: REPEATS }, (_, i) => (
            <span
              key={i}
              className={cn(
                "grid size-9 place-items-center rounded-full ring-2 transition-all duration-300",
                i < count ? "scale-110 bg-saffron text-navy ring-[#d9942a]" : "bg-white text-transparent ring-navy/15",
              )}
            >
              <Glyph name="star" size={18} />
            </span>
          ))}
        </div>
        <Button variant="primary" size="lg" onClick={repeated} className="min-w-56">
          <Glyph name="refresh" size={20} />
          ردّدتها ({toIndic(count + 1)} من {toIndic(REPEATS)})
        </Button>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" className="text-navy" disabled={index === 0} onClick={() => jump(index - 1)}>
            <Glyph name="back" size={18} />
            الآية السابقة
          </Button>
          <Button variant="ghost" size="sm" className="text-navy" disabled={index === total - 1} onClick={() => jump(index + 1)}>
            الآية التالية
            <Glyph name="forward" size={18} />
          </Button>
        </div>
      </div>
    </Scroll>
  );
}

/* ---------------------------------------------------------------- */

function MemoriseMode({ surah }: { surah: Surah }) {
  const toast = useToast();
  const p = useProgress();
  const [revealed, setRevealed] = useState<number[]>([]);
  const [celebrate, setCelebrate] = useState(false);
  const total = surah.ayahs.length;
  const all = revealed.length === total;
  const memorised = p.has(surahProgressId.memorised(surah.slug));

  return (
    <Scroll>
      {celebrate ? <Celebration key={revealed.length} /> : null}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-lg font-bold text-navy">اقرأ الآية من حفظك، ثم المسها لتتأكد.</p>
        <div className="flex items-center gap-3">
          <div className="h-3 w-32 overflow-hidden rounded-full bg-navy/10" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={revealed.length} aria-label="الآيات التي تأكدت منها">
            <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${(revealed.length / total) * 100}%` }} />
          </div>
          <span className="font-display font-bold text-navy">
            {toIndic(revealed.length)}/{toIndic(total)}
          </span>
        </div>
      </div>

      {surah.basmala ? <Basmala text={surah.basmala} className="mb-4 text-2xl sm:text-3xl" /> : null}
      <ol className="grid gap-2">
        {surah.ayahs.map((a) => {
          const hidden = !revealed.includes(a.number);
          return (
            <li key={a.number} lang="ar">
              <button
                type="button"
                onClick={() => setRevealed((r) => (r.includes(a.number) ? r.filter((n) => n !== a.number) : [...r, a.number]))}
                aria-label={hidden ? `أظهر الآية ${toIndic(a.number)}` : `أخفِ الآية ${toIndic(a.number)}`}
                className={cn(
                  "w-full rounded-lg px-3 text-start font-quran text-[1.6rem] leading-[2.3] text-navy transition-colors sm:text-[2.3rem]",
                  hidden ? "bg-[#e9e4f7] hover:bg-[#ded7f5]" : "hover:bg-accent-soft",
                )}
              >
                <span className={cn("transition-[filter,opacity] duration-300", hidden && "select-none opacity-40 blur-[10px]")} aria-hidden={hidden}>
                  {a.text}
                </span>{" "}
                <AyahMark n={a.number} />
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {all ? (
          <Button
            variant="primary"
            size="lg"
            onClick={() => {
              setCelebrate(true);
              if (completeActivity(surahProgressId.memorised(surah.slug), 2)) toast(`حفظت سورة ${surah.name}! جوهرة ونجمتان`);
            }}
          >
            <Gem size={22} />
            {memorised ? "حفظتها، ما شاء الله!" : "حفظتها بإذن الله!"}
          </Button>
        ) : (
          <p className="font-display font-bold text-[#4b5482]">تأكّد من كل الآيات لتنال الجوهرة</p>
        )}
        <Button
          variant="soft"
          size="lg"
          onClick={() => {
            setRevealed([]);
            setCelebrate(false);
          }}
        >
          <Glyph name="refresh" size={20} />
          أخفِ الكل وابدأ من جديد
        </Button>
      </div>
    </Scroll>
  );
}
