"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* Minimal typing for the Web Speech API (not in lib.dom for every engine). */
type Alternative = { transcript: string };
type Result = { isFinal: boolean; 0: Alternative; length: number };
type ResultEvent = { resultIndex: number; results: ArrayLike<Result> };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: ResultEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

function ctor(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type MicError = "denied" | "no-speech" | "network" | "other";

/**
 * Listens in Arabic through the browser's speech recogniser and hands each
 * finalised phrase to `onWords`. Nothing is recorded or stored by Jamool;
 * the browser's own service does the recognition.
 */
export function useArabicRecognition(onWords: (words: string[]) => void) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<MicError | null>(null);
  const rec = useRef<Recognition | null>(null);
  const wanted = useRef(false);
  const handler = useRef(onWords);
  handler.current = onWords;

  useEffect(() => {
    setSupported(Boolean(ctor()));
    return () => {
      wanted.current = false;
      rec.current?.abort();
    };
  }, []);

  const start = useCallback(() => {
    const C = ctor();
    if (!C) return;
    setError(null);
    wanted.current = true;
    if (!rec.current) {
      const r = new C();
      r.lang = "ar-SA";
      r.continuous = true;
      r.interimResults = true;
      r.maxAlternatives = 1;
      r.onresult = (e) => {
        let live = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          if (res.isFinal) handler.current(res[0].transcript.split(/\s+/).filter(Boolean));
          else live += res[0].transcript + " ";
        }
        setInterim(live.trim());
      };
      r.onerror = (e) => {
        if (e.error === "no-speech" || e.error === "aborted") return;
        wanted.current = false;
        setError(e.error === "not-allowed" || e.error === "service-not-allowed" ? "denied" : e.error === "network" ? "network" : "other");
      };
      /* Engines stop after a pause; keep going while the child is reciting. */
      r.onend = () => {
        setInterim("");
        if (wanted.current) {
          try {
            r.start();
            return;
          } catch {
            /* fall through */
          }
        }
        setListening(false);
      };
      rec.current = r;
    }
    try {
      rec.current.start();
    } catch {
      /* already started */
    }
    setListening(true);
  }, []);

  const stop = useCallback(() => {
    wanted.current = false;
    rec.current?.stop();
    setListening(false);
    setInterim("");
  }, []);

  return { supported, listening, interim, error, start, stop };
}
