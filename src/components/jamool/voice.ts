"use client";

import { useEffect, useState } from "react";

/** The device's Arabic voice, if it has one. */
export function useArabicVoice() {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const pick = () => setVoice(speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("ar")) ?? null);
    pick();
    speechSynthesis.addEventListener("voiceschanged", pick);
    return () => {
      speechSynthesis.removeEventListener("voiceschanged", pick);
      speechSynthesis.cancel();
    };
  }, []);
  return voice;
}

export function say(voice: SpeechSynthesisVoice | null, text: string, opts: { rate?: number; onWord?: (charIndex: number) => void; onEnd?: () => void } = {}) {
  if (!voice) return null;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = opts.rate ?? 0.85;
  if (opts.onWord) u.onboundary = (e) => e.name === "word" && opts.onWord!(e.charIndex);
  if (opts.onEnd) u.onend = opts.onEnd;
  speechSynthesis.speak(u);
  return u;
}

