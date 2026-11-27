"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Celebration } from "@/components/ui/Celebration";
import { Glyph } from "@/components/ui/Glyph";
import { useToast } from "@/components/ui/Toast";
import { surahProgressId, toIndic, type Surah } from "@/data/surahs";
import { cn } from "@/lib/cn";
import { completeActivity } from "@/lib/progress";
import { ayahAudio, basmalaAudio, reciter } from "@/lib/recitation";
import { AyahMarker, MushafPage, mushafText } from "./Mushaf";

const REPEAT_OPTIONS = [1, 3, 5] as const;
/** -1 stands for the basmala heading (surahs other than Al-Fatihah). */
type Pos = number;

/**
 * Repeat-after-me player. The sheikh recites a verse, the verse glows on the
 * mushaf page, then the child gets a quiet turn to repeat it. Each verse is
 * repeated as many times as chosen before moving on.
 */
export function TardeedPlayer({ surah, onDoneHref }: { surah: Surah; onDoneHref: string }) {
  const toast = useToast();
  const audio = useRef<HTMLAudioElement | null>(null);
  const timer = useRef<number | null>(null);
  const [pos, setPos] = useState<Pos>(surah.basmala ? -1 : 0);
  const [playing, setPlaying] = useState(false);
  const [phase, setPhase] = useState<"listen" | "turn" | "idle">("idle");
  const [repeat, setRepeat] = useState<(typeof REPEAT_OPTIONS)[number]>(3);
  const [round, setRound] = useState(1);
  const [echo, setEcho] = useState(true);
  const [finished, setFinished] = useState(false);
  const last = surah.ayahs.length - 1;

  /* Latest values for the audio callbacks. */
  const state = useRef({ pos, repeat, round, echo, playing });
  state.current = { pos, repeat, round, echo, playing };

  const clearTimer = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  };

  const play = useCallback(
    (p: Pos) => {
      const a = audio.current;
      if (!a) return;
      clearTimer();
      a.src = p === -1 ? basmalaAudio : ayahAudio(surah.number, surah.ayahs[p].number);
      setPhase("listen");
      a.play().catch(() => {
        setPlaying(false);
        setPhase("idle");
      });
    },
    [surah],
  );

  const advance = useCallback(() => {
    const { pos: p, repeat: r, round: n } = state.current;
    if (p !== -1 && n < r) {
      setRound(n + 1);
      play(p);
      return;
    }
    if (p >= last) {
      setPlaying(false);
      setPhase("idle");
      setFinished(true);
      if (completeActivity(surahProgressId.repeat(surah.slug), 2)) toast("ردّدت السورة كلها! نجمتان جديدتان");
      return;
    }
    setRound(1);
    setPos(p + 1);
    play(p + 1);
  }, [last, play, surah.slug, toast]);

  const onEnded = useCallback(() => {
    const { pos: p, echo: e } = state.current;
    const a = audio.current;
    if (!state.current.playing) return;
    if (e && p !== -1 && a) {
      setPhase("turn");
      const ms = Math.max(2500, Math.min(14000, (a.duration || 3) * 1100 + 800));
      timer.current = window.setTimeout(advance, ms);
    } else {
      advance();
    }
  }, [advance]);

  useEffect(() => {
    const a = new Audio();
    a.preload = "auto";
    audio.current = a;
    const fail = () => {
      setPlaying(false);
      setPhase("idle");
      toast("تعذّر تشغيل التلاوة، تأكّد من اتصال الإنترنت", "info");
    };
    a.addEventListener("error", fail);
    return () => {
      a.pause();
      a.removeEventListener("error", fail);
      clearTimer();
    };
  }, [toast]);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    a.addEventListener("ended", onEnded);
    return () => a.removeEventListener("ended", onEnded);
  }, [onEnded]);

  function toggle() {
    if (playing) {
      audio.current?.pause();
      clearTimer();
      setPlaying(false);
      setPhase("idle");
    } else {
      setFinished(false);
      setPlaying(true);
      state.current.playing = true;
      play(pos);
    }
  }

  function jump(p: Pos) {
    const to = Math.max(surah.basmala ? -1 : 0, Math.min(last, p));
    setPos(to);
    setRound(1);
    setFinished(false);
    if (playing) play(to);
    else {
      audio.current?.pause();
      setPhase("idle");
    }
  }

  const status =
    phase === "turn" ? "دورك! ردّد الآية" : phase === "listen" ? (pos === -1 ? "نستمع إلى البسملة" : `استمع… (${toIndic(round)} من ${toIndic(repeat)})`) : "اضغط ▶ لنبدأ";

  return (
    <div>
      <MushafPage title={surah.name}>
        {surah.basmala ? (
          <p className={cn(mushafText, "text-center")}>
            <button type="button" onClick={() => jump(-1)} className={cn("rounded-md px-2 transition-colors", pos === -1 && phase !== "idle" ? "bg-[#fbf3c4]" : "hover:bg-[#f3f7ee]")}>
              {surah.basmala}
            </button>
          </p>
        ) : null}
        <p className={cn(mushafText, "text-justify [text-align-last:center]")} lang="ar">
          {surah.ayahs.map((a, i) => (
            <span key={a.number}>
              <span
                role="button"
                tabIndex={0}
                onClick={() => jump(i)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && jump(i)}
                aria-current={i === pos ? "true" : undefined}
                className={cn(
                  "cursor-pointer rounded-md transition-colors duration-300 [box-decoration-break:clone]",
                  i === pos ? (phase === "turn" ? "bg-[#d9f2e3]" : "bg-[#fbf3c4]") : "hover:bg-[#f3f7ee]",
                )}
              >
                {a.text}
                <AyahMarker n={a.number} />
              </span>{" "}
            </span>
          ))}
        </p>
      </MushafPage>

      {/* Status line */}
      <p aria-live="polite" className={cn("mt-5 text-center font-display text-xl font-bold", phase === "turn" ? "text-[#7ee0a5]" : "text-cream")}>
        {phase === "turn" ? <span className="me-2 inline-block animate-pulse">🎤</span> : null}
        {status}
      </p>

      {/* Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setRepeat(REPEAT_OPTIONS[(REPEAT_OPTIONS.indexOf(repeat) + 1) % REPEAT_OPTIONS.length])}
          aria-label={`عدد مرات التكرار: ${toIndic(repeat)}`}
          className="relative grid size-14 place-items-center rounded-xl bg-[#d7f1f6] text-[#4b3fd1] shadow-[0_4px_0_#9cc3d6] active:translate-y-[3px] active:shadow-none sm:size-16"
        >
          <RepeatIcon />
          <span className="absolute -end-2 -top-2 grid size-7 place-items-center rounded-full bg-[#3fa34d] font-display text-sm font-bold text-white ring-2 ring-white">{toIndic(repeat)}</span>
        </button>
        <CtrlButton label="الآية السابقة" onClick={() => jump(pos - 1)}>
          <Glyph name="back" size={28} />
        </CtrlButton>
        <CtrlButton label={playing ? "إيقاف مؤقت" : "تشغيل"} onClick={toggle} big>
          {playing ? <PauseIcon /> : <Glyph name="play" size={30} />}
        </CtrlButton>
        <CtrlButton label="الآية التالية" onClick={() => jump(pos + 1)}>
          <Glyph name="forward" size={28} />
        </CtrlButton>
        <button
          type="button"
          aria-pressed={echo}
          aria-label={echo ? "وقت لأردّد: مفعّل" : "وقت لأردّد: متوقف"}
          title={echo ? "وقت لأردّد بعد كل آية" : "دون وقت للترديد"}
          onClick={() => setEcho(!echo)}
          className={cn(
            "relative grid size-14 place-items-center rounded-xl transition-colors active:translate-y-[3px] active:shadow-none sm:size-16",
            echo ? "bg-[#d9f2e3] text-[#1f6b3b] shadow-[0_4px_0_#9fd3b2]" : "bg-[#d7f1f6] text-[#4b3fd1] opacity-80 shadow-[0_4px_0_#9cc3d6]",
          )}
        >
          <RepeatAfterMeIcon off={!echo} />
          {echo ? (
            <span className="absolute -end-2 -top-2 grid size-7 place-items-center rounded-full bg-[#3fa34d] text-white ring-2 ring-white">
              <Glyph name="check" size={14} />
            </span>
          ) : null}
        </button>
      </div>

      {finished ? (
        <div className="relative mt-6 rounded-xl bg-cream p-6 text-center shadow-lift">
          <Celebration />
          <p className="font-display text-2xl font-bold text-navy">أحسنت! ردّدت سورة {surah.name} كاملة</p>
          <p className="mt-1 text-[#4b5482]">هل أنت جاهز لتسمّعها من حفظك؟</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Button href={onDoneHref} variant="primary" size="lg">
              سمّعها الآن
              <Glyph name="forward" size={20} />
            </Button>
            <Button variant="soft" size="lg" onClick={() => jump(surah.basmala ? -1 : 0)}>
              <Glyph name="refresh" size={20} />
              من البداية
            </Button>
          </div>
        </div>
      ) : null}

      <p className="mt-6 text-center text-sm text-[#c9c6f5]">
        التلاوة بصوت {reciter.name} (رواية حفص) · <bdi dir="ltr">{reciter.source}</bdi>
      </p>
    </div>
  );
}

function CtrlButton({ label, onClick, big, children }: { label: string; onClick: () => void; big?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "grid place-items-center rounded-xl shadow-[0_4px_0_#9cc3d6] transition-transform active:translate-y-[3px] active:shadow-none",
        big ? "size-16 bg-[#5b4ae6] text-white shadow-[0_4px_0_#3a2caa] sm:size-[4.5rem]" : "size-14 bg-[#d7f1f6] text-[#4b3fd1] sm:size-16",
      )}
    >
      {children}
    </button>
  );
}

/** A child's face speaking, with sound waves: "your turn to repeat". */
function RepeatAfterMeIcon({ off }: { off: boolean }) {
  return (
    <svg aria-hidden width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="15" r="8.5" />
      <circle cx="9" cy="13" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="13" r="1.2" fill="currentColor" stroke="none" />
      <path d="M9 18.2q2.6 2.4 5.6 0" />
      <path d="M23 11.5q2 3.5 0 7" opacity={off ? 0.35 : 1} />
      <path d="M26.5 9q3.6 6 0 12" opacity={off ? 0.35 : 1} />
      {off ? <path d="M4 27 28 4" strokeWidth="2.6" /> : null}
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="5" width="4" height="14" rx="1.5" />
      <rect x="14" y="5" width="4" height="14" rx="1.5" />
    </svg>
  );
}

function RepeatIcon() {
  return (
    <svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 2.5 20.5 6 17 9.5" />
      <path d="M3.5 11V9.5A3.5 3.5 0 0 1 7 6h13.5" />
      <path d="M7 21.5 3.5 18 7 14.5" />
      <path d="M20.5 13v1.5A3.5 3.5 0 0 1 17 18H3.5" />
    </svg>
  );
}
