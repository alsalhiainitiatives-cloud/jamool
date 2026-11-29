"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Celebration } from "@/components/ui/Celebration";
import { WorldIcon as Glyph } from "@/components/ui/WorldIcon";
import { cn } from "@/lib/cn";
import { normalizeArabic, sameWord } from "@/lib/quran-match";
import { useArabicSpeech } from "@/lib/speech";
import { useArabicRecognition } from "@/lib/speech-recognition";
import { useMicConsent } from "./MicConsent";

export type SayTarget = {
  /** What we ask for, e.g. «قل اسم الحرف». */
  ask: string;
  /** The correct answer, shown and read aloud. */
  say: string;
  /** Accepted spellings (any form; normalised here). */
  accept: string[];
  /** Big visual shown while asking. */
  show: React.ReactNode;
  /** Recorded pronunciation (public/assets/audio/<name>.mp3), preferred over the device voice. */
  audio?: string;
};

const DIGITS = "٠١٢٣٤٥٦٧٨٩";
const toLatin = (s: string) => s.replace(/[٠-٩]/g, (d) => String(DIGITS.indexOf(d)));

/**
 * Say-it-aloud stage. The child taps the microphone and says the letter's
 * name (then its word). A right answer earns a star; a wrong one shows what
 * was heard and the right way to say it, so the child can try again.
 */
export function SayIt({ targets, onDone }: { targets: SayTarget[]; onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<"ok" | "wrong" | null>(null);
  const [heard, setHeard] = useState("");
  const [tries, setTries] = useState(0);
  const [selfMode, setSelfMode] = useState(false);
  const speech = useArabicSpeech();
  const target = targets[step];
  const finished = step >= targets.length;

  const accepted = useRef<string[]>([]);
  accepted.current = target ? target.accept.map((a) => toLatin(normalizeArabic(a) || a)) : [];

  const onWords = useCallback((words: string[]) => {
    const said = words.join(" ");
    const ok = words.some((w) => {
      const n = toLatin(normalizeArabic(w) || w);
      return accepted.current.some((a) => a === n || (a.length >= 3 && sameWord(a, n)));
    });
    setHeard(said);
    setResult(ok ? "ok" : "wrong");
    if (!ok) setTries((t) => t + 1);
  }, []);

  const mic = useArabicRecognition(onWords);
  const stopMic = mic.stop;
  const { gate, dialog } = useMicConsent(() => setSelfMode(true));

  /* Stop listening on any verdict; move on after a right answer. */
  useEffect(() => {
    if (!result) return;
    stopMic();
    if (result !== "ok") return;
    const t = window.setTimeout(() => {
      setResult(null);
      setHeard("");
      setTries(0);
      setStep((s) => s + 1);
    }, 1400);
    return () => window.clearTimeout(t);
  }, [result, stopMic]);

  useEffect(() => {
    if (finished) onDone();
  }, [finished, onDone]);

  if (finished) return null;

  const useMic = mic.supported && !selfMode;

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      {dialog}
      <div className="flex gap-2" aria-label={`الخطوة ${step + 1} من ${targets.length}`}>
        {targets.map((_, i) => (
          <span key={i} className={cn("h-2.5 w-10 rounded-full transition-colors", i < step ? "bg-[#3fa34d]" : i === step ? "bg-[#5b4ae6]" : "bg-navy/10")} />
        ))}
      </div>

      <p className="font-display text-2xl font-bold text-navy sm:text-3xl">{target.ask}</p>

      <div className="relative">
        {result === "ok" ? <Celebration /> : null}
        <div className={cn("transition-transform duration-300", result === "ok" && "scale-110", result === "wrong" && "animate-shake")}>{target.show}</div>
      </div>

      {target.audio ? (
        <Button variant="soft" size="sm" onClick={() => void new Audio(`/assets/audio/${target.audio}.mp3`).play().catch(() => {})}>
          <Glyph name="volume" size={18} />
          استمع: «{target.say}»
        </Button>
      ) : speech.available ? (
        <Button variant="soft" size="sm" onClick={() => speech.speak(target.say)}>
          <Glyph name="volume" size={18} />
          استمع: «{target.say}»
        </Button>
      ) : (
        <p className="font-display text-lg font-bold text-[#5b4ae6]">نقولها: «{target.say}»</p>
      )}

      {useMic ? (
        <button
          type="button"
          onClick={() => (mic.listening ? mic.stop() : gate(() => { setResult(null); setHeard(""); mic.start(); }))}
          aria-pressed={mic.listening}
          aria-label={mic.listening ? "أوقف الاستماع" : "اضغط وقل"}
          className={cn(
            "relative grid size-24 place-items-center rounded-full text-white shadow-[0_6px_0_#3a2caa] transition-transform active:translate-y-1",
            mic.listening ? "bg-[#f0563a] shadow-[0_6px_0_#b6351c]" : "bg-[#5b4ae6]",
          )}
        >
          {mic.listening ? <span aria-hidden className="absolute inset-0 rounded-full ring-8 ring-[#f0563a]/30 motion-safe:animate-ping" /> : null}
          <svg aria-hidden width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
            <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
          </svg>
        </button>
      ) : null}

      <div aria-live="polite" className="min-h-14">
        {result === "ok" ? (
          <p className="font-display text-2xl font-bold text-[#1f7a4a]">أحسنت! نطق صحيح ⭐</p>
        ) : result === "wrong" ? (
          <div className="rounded-2xl bg-[#fff1ee] px-5 py-3 ring-2 ring-[#f0563a]/30">
            <p className="font-display text-lg font-bold text-[#8c2a16]">
              سمعتُ «{heard}». الصحيح: «{target.say}»
            </p>
            <p className="text-sm text-[#8c2a16]">استمع جيدًا، ثم حاول مرة أخرى.</p>
          </div>
        ) : mic.listening ? (
          <p className="font-display text-lg font-bold text-[#5b4ae6]">أسمعك… {mic.interim ? `«${mic.interim}»` : ""}</p>
        ) : useMic ? (
          <p className="text-lg text-[#4b5482]">اضغط الميكروفون وقُل بصوت واضح</p>
        ) : (
          <p className="text-lg text-[#4b5482]">قلها بصوت عالٍ، ثم اضغط «قلتها»</p>
        )}
        {mic.error === "denied" ? <p className="mt-1 text-sm font-bold text-[#8c2a16]">لم يُسمح بالميكروفون؛ يمكنك المتابعة دونه.</p> : null}
      </div>

      {!useMic || tries >= 2 || mic.error ? (
        <Button variant="primary" size="lg" onClick={() => setResult("ok")}>
          <Glyph name="check" size={20} />
          قلتها
        </Button>
      ) : null}
    </div>
  );
}
