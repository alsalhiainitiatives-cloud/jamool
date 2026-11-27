"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Celebration } from "@/components/ui/Celebration";
import { Glyph } from "@/components/ui/Glyph";
import { useToast } from "@/components/ui/Toast";
import { letterForms, letters, numbers, type Letter, type NumberCard } from "@/data/letters";
import { letterProgressId, numberProgressId } from "@/data/noor";
import { toIndic } from "@/data/surahs";
import { cn } from "@/lib/cn";
import { completeActivity, useProgress } from "@/lib/progress";
import { useArabicSpeech } from "@/lib/speech";

/** A letter's planet: its shapes, its sound and a word that starts with it. */
export function LetterLanding({ letter, index }: { letter: Letter; index: number }) {
  const router = useRouter();
  const toast = useToast();
  const speech = useArabicSpeech();
  const p = useProgress();
  const learned = p.has(letterProgressId(index));
  const next = index + 1 < letters.length ? index + 2 : null;
  const first = letter.word[0];

  return (
    <div className="mt-6 grid gap-5">
      <div className="rounded-xl bg-cream p-5 shadow-lift sm:p-8">
        <h2 className="mb-4 font-display text-xl font-bold text-navy">أشكال الحرف</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {letterForms(letter).map((f) => (
            <li key={f.label} className="flex flex-col items-center rounded-lg bg-white py-4 ring-2 ring-navy/8">
              <span className="font-display text-6xl font-extrabold leading-tight text-[#0f6a64]">{f.text}</span>
              <span className="text-sm font-bold text-[#4b5482]">{f.label}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white px-5 py-4 ring-2 ring-navy/8">
          <p className="font-display text-4xl font-extrabold text-navy sm:text-5xl">
            <span className="text-[#f0563a]">{first}</span>
            {letter.word.slice(1)}
          </p>
          <p className="text-[#4b5482]">
            «{letter.word}» تبدأ بحرف ال{letter.name}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {speech.available ? (
            <Button variant="soft" size="lg" onClick={() => speech.speak(`${letter.name}. ${letter.word}`)}>
              <Glyph name="volume" size={20} />
              استمع
            </Button>
          ) : null}
          <Button
            variant="primary"
            size="lg"
            onClick={() => {
              if (completeActivity(letterProgressId(index), 1)) toast(`تعرّفت على حرف ال${letter.name}! نجمة جديدة`);
              router.push(next ? `/noor/letters/${next}` : "/noor/letters");
            }}
          >
            <Glyph name="check" size={20} />
            {learned ? "عرفته، التالي" : "عرفته!"}
          </Button>
        </div>
      </div>
    </div>
  );
}

/** A number's planet: tap the stars one by one to count up to it. */
export function NumberLanding({ card }: { card: NumberCard }) {
  const toast = useToast();
  const speech = useArabicSpeech();
  const [lit, setLit] = useState<number[]>([]);
  const count = lit.length;
  const complete = count === card.value;
  const names = numbers.map((n) => n.name);

  function tap(i: number) {
    if (lit.includes(i)) return;
    const n = count + 1;
    setLit([...lit, i]);
    if (speech.available) speech.speak(names[n - 1]);
    if (n === card.value && completeActivity(numberProgressId(card.value), 1)) toast(`عددت حتى ${card.name}! نجمة جديدة`);
  }

  return (
    <div className="relative mt-6 rounded-xl bg-cream p-5 text-center shadow-lift sm:p-8">
      {complete ? <Celebration /> : null}
      <p className="font-display text-xl font-bold text-navy">المس النجوم واحدة واحدة وعُدّها</p>
      <ul className="mx-auto mt-5 flex max-w-lg flex-wrap justify-center gap-3">
        {Array.from({ length: card.value }, (_, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => tap(i)}
              aria-label={lit.includes(i) ? "نجمة عددتها" : "نجمة"}
              className={cn(
                "grid size-16 place-items-center rounded-full transition-transform duration-300 ease-[var(--ease-bounce)] sm:size-20",
                lit.includes(i) ? "scale-110 bg-[#fff0c4]" : "bg-white ring-2 ring-navy/10 hover:scale-105",
              )}
            >
              <Glyph name="star" size={44} className={lit.includes(i) ? "text-saffron drop-shadow-[0_3px_0_#d9942a]" : "text-navy/15"} />
            </button>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="mt-6 font-display text-5xl font-extrabold text-[#5b4ae6]">
        {count ? toIndic(count) : "…"}
        {count ? <span className="ms-3 text-2xl text-navy">{names[count - 1]}</span> : null}
      </p>
      {complete ? (
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <p className="w-full font-display text-2xl font-bold text-navy">أحسنت! عددتها كلها: {card.indic}</p>
          <Button variant="soft" size="lg" onClick={() => setLit([])}>
            <Glyph name="refresh" size={20} />
            عُدّ مرة أخرى
          </Button>
          {card.value < numbers.length ? (
            <Button href={`/noor/numbers/${card.value + 1}`} variant="primary" size="lg">
              العدد التالي
              <Glyph name="forward" size={20} />
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
