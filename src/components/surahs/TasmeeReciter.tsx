"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Celebration } from "@/components/ui/Celebration";
import { Dialog } from "@/components/ui/Dialog";
import { Glyph } from "@/components/ui/Glyph";
import { useToast } from "@/components/ui/Toast";
import { surahProgressId, toIndic, type Surah } from "@/data/surahs";
import { cn } from "@/lib/cn";
import { completeActivity } from "@/lib/progress";
import { normalizeArabic, openingWords, sameWord, toUnits } from "@/lib/quran-match";
import { ayahAudio } from "@/lib/recitation";
import { useArabicRecognition } from "@/lib/speech-recognition";
import { AyahMarker, MushafPage, mushafText } from "./Mushaf";
import { Gem } from "./Hud";

type Mark = "hidden" | "ok" | "error" | "hint";
const CONSENT_KEY = "jamool.mic-notice.v1";

/**
 * Recite-from-memory page. The mushaf page starts blank, showing only the
 * verse markers; each word the child recites correctly is written in. A
 * wrong or skipped word is written in red and the right word is shown.
 */
export function TasmeeReciter({ surah, repeatHref }: { surah: Surah; repeatHref: string }) {
  const toast = useToast();
  const units = useMemo(() => toUnits(surah.ayahs), [surah]);
  const [marks, setMarks] = useState<Mark[]>(() => units.map(() => "hidden"));
  const [cursor, setCursor] = useState(0);
  const [correction, setCorrection] = useState<{ word: string; ayah: number } | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [selfCheck, setSelfCheck] = useState(false);
  const misses = useRef(0);
  const done = cursor >= units.length;

  /* Live position for the recogniser callback. */
  const pos = useRef(0);
  pos.current = cursor;

  const mark = useCallback((i: number, m: Mark) => setMarks((prev) => prev.map((x, j) => (j === i ? m : x))), []);

  const onWords = useCallback(
    (heard: string[]) => {
      let c = pos.current;
      for (const raw of heard) {
        if (c >= units.length) break;
        const w = normalizeArabic(raw);
        if (!w) continue;
        if (sameWord(units[c].forms, w)) {
          mark(c, "ok");
          c++;
          misses.current = 0;
          continue;
        }
        /* Before the first word: isti'adha and basmala are welcome, not mistakes. */
        if (c === 0 && openingWords.has(w)) continue;
        /* Skipped a word: the next one matches. */
        if (c + 1 < units.length && sameWord(units[c + 1].forms, w)) {
          mark(c, "error");
          setCorrection({ word: units[c].display, ayah: units[c].ayah });
          mark(c + 1, "ok");
          c += 2;
          misses.current = 0;
          continue;
        }
        /* A wrong word: allow one stray word from the recogniser, then correct. */
        misses.current++;
        if (misses.current >= 2) {
          mark(c, "error");
          setCorrection({ word: units[c].display, ayah: units[c].ayah });
          c++;
          misses.current = 0;
        }
      }
      /* The phrase ended on a wrong word: correct it now rather than wait. */
      if (misses.current > 0 && c < units.length) {
        mark(c, "error");
        setCorrection({ word: units[c].display, ayah: units[c].ayah });
        c++;
        misses.current = 0;
      }
      setCursor(c);
    },
    [units, mark],
  );

  const mic = useArabicRecognition(onWords);

  /* Timer while reciting. */
  useEffect(() => {
    if (!mic.listening || done) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [mic.listening, done]);

  /* Finish: stop listening and award. */
  const awarded = useRef(false);
  const errors = marks.filter((m) => m === "error").length;
  const hints = marks.filter((m) => m === "hint").length;
  const stars = errors + hints === 0 ? 3 : errors + hints <= 2 ? 2 : 1;
  useEffect(() => {
    if (!done || awarded.current) return;
    awarded.current = true;
    mic.stop();
    if (completeActivity(surahProgressId.memorised(surah.slug), stars)) toast(`سمّعت سورة ${surah.name}! جوهرة و${toIndic(stars)} نجوم`);
  }, [done, mic, stars, surah, toast]);

  function startMic() {
    let seen = false;
    try {
      seen = window.localStorage.getItem(CONSENT_KEY) === "1";
    } catch {
      /* storage blocked */
    }
    if (!seen) return setNoticeOpen(true);
    mic.start();
  }

  function acceptNotice() {
    try {
      window.localStorage.setItem(CONSENT_KEY, "1");
    } catch {
      /* storage blocked */
    }
    setNoticeOpen(false);
    mic.start();
  }

  function hint() {
    if (done) return;
    mark(cursor, "hint");
    setCursor(cursor + 1);
  }

  /* Without a microphone: the child recites aloud, then reveals the verse to check. */
  function revealAyah(ok: boolean) {
    if (done) return;
    const ayah = units[cursor].ayah;
    let c = cursor;
    const next = [...marks];
    while (c < units.length && units[c].ayah === ayah) next[c++] = ok ? "ok" : "hint";
    setMarks(next);
    setCursor(c);
  }

  function restart() {
    mic.stop();
    setMarks(units.map(() => "hidden"));
    setCursor(0);
    setCorrection(null);
    setSeconds(0);
    misses.current = 0;
    awarded.current = false;
  }

  function listenToAyah(n: number) {
    mic.stop();
    void new Audio(ayahAudio(surah.number, n)).play().catch(() => toast("تعذّر تشغيل التلاوة", "info"));
  }

  const mm = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const useMic = mic.supported && !selfCheck;

  return (
    <div>
      {/* HUD */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-xl bg-[#5b4ae6] py-1.5 pe-4 ps-2 font-display text-2xl font-bold text-white shadow-[0_4px_0_#3a2caa]" aria-label="الوقت">
          <span aria-hidden>⏳</span>
          <bdi dir="ltr" className="tabular-nums">{mm}</bdi>
        </span>
        <span className="font-display text-lg font-bold text-cream" aria-live="polite">
          {toIndic(marks.filter((m) => m !== "hidden").length)} / {toIndic(units.length)} كلمة
        </span>
      </div>

      <MushafPage title={surah.name}>
        {surah.basmala ? <p className={cn(mushafText, "text-center")}>{surah.basmala}</p> : null}
        <p className={cn(mushafText, "text-justify [text-align-last:center]")} lang="ar">
          {surah.ayahs.map((a) => (
            <span key={a.number}>
              {units.map((u, i) =>
                u.ayah === a.number ? (
                  <Word key={i} unit={u.display} mark={marks[i]} current={i === cursor && mic.listening} />
                ) : null,
              )}
              <AyahMarker n={a.number} tone={units.some((u, i) => u.ayah === a.number && marks[i] === "error") ? "red" : "green"} />{" "}
            </span>
          ))}
        </p>
      </MushafPage>

      {/* Correction */}
      {correction ? (
        <div role="alert" className="mx-auto mt-5 flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-xl bg-[#fff1ee] px-5 py-3 ring-2 ring-[#f0563a]/40">
          <p className="font-display text-lg font-bold text-[#8c2a16]">
            الكلمة الصحيحة: <span className="font-mushaf text-2xl font-normal text-[#141a12]">{correction.word}</span>
          </p>
          <div className="flex gap-2">
            <Button variant="soft" size="sm" onClick={() => listenToAyah(correction.ayah)}>
              <Glyph name="volume" size={18} />
              استمع للآية
            </Button>
            <Button variant="ghost" size="sm" className="text-navy" onClick={() => setCorrection(null)} aria-label="إغلاق التصحيح">
              <Glyph name="close" size={18} />
            </Button>
          </div>
        </div>
      ) : null}

      {/* What the recogniser hears */}
      {mic.listening && mic.interim ? (
        <p className="mt-4 text-center text-[#c9c6f5]" aria-hidden>
          أسمع: «{mic.interim}»
        </p>
      ) : null}

      {done ? (
        <div className="relative mt-6 rounded-xl bg-cream p-6 text-center shadow-lift">
          <Celebration />
          <div className="mx-auto mb-2 flex w-fit items-center gap-1">
            <Gem size={34} />
            {Array.from({ length: 3 }, (_, i) => (
              <Glyph key={i} name="star" size={30} className={i < stars ? "text-saffron" : "text-navy/15"} />
            ))}
          </div>
          <p className="font-display text-2xl font-bold text-navy">{errors === 0 ? `ما شاء الله! سمّعت سورة ${surah.name} دون أخطاء` : `أحسنت! أتممت تسميع سورة ${surah.name}`}</p>
          <p className="mt-1 text-[#4b5482]">
            أخطاء: {toIndic(errors)} · مساعدات: {toIndic(hints)} · الوقت: <bdi>{mm}</bdi>
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Button variant="primary" size="lg" onClick={restart}>
              <Glyph name="refresh" size={20} />
              سمّعها مرة أخرى
            </Button>
            {errors > 0 ? (
              <Button href={repeatHref} variant="soft" size="lg">
                ردّدها لتثبّتها
              </Button>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center gap-4">
          {mic.supported === false ? (
            <p className="max-w-md rounded-lg bg-white/10 px-4 py-2 text-center text-sm text-cream">
              هذا المتصفح لا يدعم التعرّف على الصوت. اقرأ الآية بصوتك، ثم اضغط «قرأتها» لتظهر وتتأكد منها.
            </p>
          ) : null}
          {mic.error ? (
            <p className="max-w-md rounded-lg bg-[#fff1ee] px-4 py-2 text-center text-sm font-bold text-[#8c2a16]">
              {mic.error === "denied" ? "لم يُسمح باستخدام الميكروفون. اسمح به من إعدادات المتصفح، أو استخدم التسميع دون ميكروفون." : "تعذّر الاستماع الآن. حاول مرة أخرى بعد قليل."}
            </p>
          ) : null}

          <div className="flex items-center gap-3 sm:gap-4">
            <CtrlButton label="ابدأ من جديد" onClick={restart}>
              <Glyph name="refresh" size={26} />
            </CtrlButton>
            {useMic ? (
              <button
                type="button"
                onClick={mic.listening ? mic.stop : startMic}
                aria-pressed={mic.listening}
                aria-label={mic.listening ? "أوقف الاستماع" : "ابدأ التسميع"}
                className={cn(
                  "relative grid size-20 place-items-center rounded-2xl text-white shadow-[0_5px_0_#3a2caa] transition-transform active:translate-y-[3px]",
                  mic.listening ? "bg-[#f0563a] shadow-[0_5px_0_#b6351c]" : "bg-[#5b4ae6]",
                )}
              >
                {mic.listening ? <span aria-hidden className="absolute inset-0 rounded-2xl ring-4 ring-[#f0563a]/50 motion-safe:animate-ping" /> : null}
                <MicIcon />
              </button>
            ) : (
              <>
                <Button variant="primary" size="lg" onClick={() => revealAyah(true)}>
                  <Glyph name="check" size={20} />
                  قرأتها
                </Button>
                <Button variant="soft" size="lg" onClick={() => revealAyah(false)}>
                  أظهر الآية
                </Button>
              </>
            )}
            <CtrlButton label="ساعدني بالكلمة التالية" onClick={hint}>
              <span className="font-display text-sm font-bold leading-tight">ساعدني</span>
            </CtrlButton>
          </div>
          <p className="text-center font-display text-lg font-bold text-cream">
            {useMic ? (mic.listening ? "أسمعك… اقرأ بهدوء ووضوح" : "اضغط الميكروفون وابدأ القراءة من حفظك") : "اقرأ الآية من حفظك بصوت مسموع"}
          </p>
          {mic.supported ? (
            <button type="button" onClick={() => { mic.stop(); setSelfCheck(!selfCheck); }} className="text-sm font-bold text-[#c9c6f5] underline underline-offset-4">
              {selfCheck ? "التسميع بالميكروفون" : "التسميع دون ميكروفون"}
            </button>
          ) : null}
        </div>
      )}

      <Dialog open={noticeOpen} onClose={() => setNoticeOpen(false)} title="قبل أن نبدأ التسميع">
        <div className="grid gap-3 text-navy">
          <p className="font-display text-xl font-bold">قبل أن نبدأ التسميع 🎤</p>
          <p>
            ليعرف جمّول ما تقرؤه، يستخدم خدمة التعرّف على الكلام الموجودة في متصفحك. قد يرسل المتصفح الصوت إلى خدمته (مثل Google أو Apple) ليحوّله إلى كلمات.
          </p>
          <p>جمّول لا يسجّل الصوت ولا يحفظه. يُرجى أن يكون أحد الوالدين قريبًا عند الاستخدام الأول.</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <Button variant="accent" onClick={acceptNotice}>
              موافق، لنبدأ
            </Button>
            <Button
              variant="soft"
              onClick={() => {
                setNoticeOpen(false);
                setSelfCheck(true);
              }}
            >
              التسميع دون ميكروفون
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

function Word({ unit, mark, current }: { unit: string; mark: Mark; current: boolean }) {
  if (mark === "hidden") {
    return (
      <>
        <span aria-hidden className={cn("select-none border-b-2 text-transparent", current ? "border-[#5b4ae6]" : "border-[#c9cfc4]")}>
          {unit}
        </span>{" "}
      </>
    );
  }
  return (
    <>
      <span
        className={cn(
          "animate-pop",
          mark === "error" && "rounded-md bg-[#ffe3dc] text-[#c2412d]",
          mark === "hint" && "rounded-md bg-[#fdf3c8] text-[#8a5b00]",
        )}
      >
        {unit}
      </span>{" "}
    </>
  );
}

function CtrlButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-16 place-items-center rounded-xl bg-[#d7f1f6] text-[#4b3fd1] shadow-[0_4px_0_#9cc3d6] transition-transform active:translate-y-[3px] active:shadow-none"
    >
      {children}
    </button>
  );
}

function MicIcon() {
  return (
    <svg aria-hidden width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
    </svg>
  );
}
