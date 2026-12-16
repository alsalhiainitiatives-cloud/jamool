"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Icon } from "@/components/jamool/icons";
import { characterImages } from "@/lib/brand-assets";
import { completeActivity, useProgress } from "@/lib/progress";
import { useArabicSpeech } from "@/lib/speech";
import { artSrc, letterArt, letterForms, letters, numbers } from "@/data/letters";
import { Confetti, Tick, tone } from "./parts";
import { rememberRecent } from "./state";

type Mode = "letters" | "numbers";

export function LearnView() {
  const [mode, setMode] = useState<Mode>("letters");
  const [open, setOpen] = useState<number | null>(null);
  const [burst, setBurst] = useState(0);
  const p = useProgress();
  const speech = useArabicSpeech();

  const total = mode === "letters" ? letters.length : numbers.length;
  const idOf = (i: number) => (mode === "letters" ? `learn:letter-${letters[i].char}` : `learn:number-${numbers[i].value}`);

  const say = (i: number) => {
    if (mode === "letters") speech.speak(`${letters[i].name}. ${letters[i].word}`);
    else speech.speak(numbers[i].name);
  };

  const show = (i: number) => {
    setOpen(i);
    rememberRecent({ title: mode === "letters" ? `حرف ${letters[i].name}` : `الرقم ${numbers[i].name}`, href: "/app/learn", kind: "letter" });
  };
  const done = (i: number) => {
    if (completeActivity(idOf(i), 1)) setBurst((b) => b + 1);
  };
  const go = (d: number) => {
    if (open === null) return;
    done(open);
    const n = open + d;
    if (n < 0 || n >= total) return setOpen(null);
    show(n);
  };

  useEffect(() => {
    if (open !== null) say(open);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, speech.available]);

  useEffect(() => {
    if (open === null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const L = open !== null && mode === "letters" ? letters[open] : null;
  const N = open !== null && mode === "numbers" ? numbers[open] : null;
  const c = open !== null ? tone(open) : {};

  return (
    <div className="k-screen" style={{ ["--k-accent" as string]: "#F5A63A", ["--k-accent-deep" as string]: "#C9780E" }}>
      <Confetti run={burst} />
      <header className="k-head">
        <div className="dots" />
        <h1>تعلّم</h1>
        <p>المسّ الحرف لتسمع صوته</p>
        <Image className="mascot" src={characterImages.noor.src} alt="" width={characterImages.noor.width} height={characterImages.noor.height} sizes="120px" />
      </header>

      <div className="k-seg" role="tablist" aria-label="ماذا تتعلّم؟">
        <button role="tab" aria-selected={mode === "letters"} onClick={() => setMode("letters")}>الحروف</button>
        <button role="tab" aria-selected={mode === "numbers"} onClick={() => setMode("numbers")}>الأرقام</button>
      </div>

      <div className="k-letters">
        {(mode === "letters" ? letters.map((l) => l.char) : numbers.map((n) => n.indic)).map((g, i) => (
          <button key={g + i} className={`k-letter ${mode === "numbers" ? "num" : ""}`} style={tone(i)} onClick={() => show(i)} aria-label={mode === "letters" ? letters[i].name : numbers[i].name}>
            {g}
            {p.has(idOf(i)) ? <span className="ok"><Tick size={16} /></span> : null}
          </button>
        ))}
      </div>

      {open !== null ? (
        <div className="k-overlay" onClick={(e) => e.target === e.currentTarget && setOpen(null)} role="dialog" aria-modal="true" aria-label={L ? `حرف ${L.name}` : `الرقم ${N?.name}`}>
          <div className="k-sheet" style={c}>
            <button className="k-round x" onClick={() => setOpen(null)} aria-label="إغلاق">
              <Icon name="close" size={30} />
            </button>
            {L ? (
              <>
                <div className="k-glyph"><span>{L.char}</span></div>
                <h2>{L.name}</h2>
                <div className="word">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={letterArt(L)} alt={L.word} width={118} height={118} />
                  <span>{L.word}</span>
                </div>
                <div className="k-forms" aria-label="أشكال الحرف">
                  {letterForms(L).map((f) => (
                    <span key={f.label}><small>{f.label}</small>{f.text}</span>
                  ))}
                </div>
              </>
            ) : N ? (
              <>
                <div className="k-glyph"><span>{N.indic}</span></div>
                <h2>{N.name}</h2>
                <div className="k-dots-count" aria-label={`${N.value} ${N.noun}`}>
                  {Array.from({ length: N.value }, (_, k) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={k} src={artSrc(N.art)} alt="" width={54} height={54} style={{ animationDelay: `${k * 0.08}s` }} />
                  ))}
                </div>
              </>
            ) : null}
            <div className="row">
              <button className="k-round big" onClick={() => go(-1)} disabled={open === 0} aria-label="السابق">
                <Icon name="prev" size={46} />
              </button>
              <button className="k-round big green" onClick={() => say(open!)} aria-label="استمع" disabled={!speech.available} title={speech.available ? "" : "لا يتوفر صوت عربي على هذا الجهاز"}>
                <Icon name="speaker" size={48} />
              </button>
              <button className="k-round big" onClick={() => go(1)} aria-label="التالي">
                <Icon name="next" size={46} />
              </button>
            </div>
            {!speech.available ? <p className="k-sub" style={{ marginTop: 14 }}>الصوت يعمل على الأجهزة التي تدعم القراءة بالعربية.</p> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
