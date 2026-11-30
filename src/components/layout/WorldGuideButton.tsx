"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WorldIcon } from "@/components/ui/WorldIcon";
import { getLibraryGuide, getWorldGuide, guideHeroes, libraryGuideEvent, type WorldGuide } from "@/data/world-guides";
import { interfaceSoundEnabled } from "@/lib/interface-sound";

export function WorldGuideButton({ pathname, sound }: { pathname: string; sound: boolean }) {
  const guide = getWorldGuide(pathname);
  const clip = useRef<HTMLAudioElement | null>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const replayGuide = useRef(guide);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState("");

  const stop = useCallback(() => {
    const player = clip.current;
    clip.current = null;
    player?.pause();
    if (utterance.current) {
      utterance.current = null;
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
  }, []);

  const play = useCallback((lineGuide: WorldGuide, manual = false) => {
    stop();
    if (!interfaceSoundEnabled()) return;
    replayGuide.current = lineGuide;
    setMessage("");
    const hero = guideHeroes[lineGuide.hero];
    if (lineGuide.audio) {
      const player = new Audio(lineGuide.audio);
      clip.current = player;
      player.onplaying = () => { if (clip.current === player) setPlaying(true); };
      player.onended = () => { if (clip.current === player) stop(); };
      void player.play().catch(() => {
        if (clip.current === player) {
          stop();
          if (manual) setMessage(lineGuide.text);
        }
      });
      return;
    }
    const speech = window.speechSynthesis;
    const voices = speech?.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith("ar")) ?? [];
    const voice = voices.find((candidate) => hero.preferred.test(candidate.name)) ?? voices[0];
    if (!voice) {
      if (manual) setMessage(lineGuide.text);
      return;
    }

    const line = new SpeechSynthesisUtterance(lineGuide.text);
    line.voice = voice;
    line.lang = voice.lang;
    line.pitch = hero.pitch;
    line.rate = hero.rate;
    utterance.current = line;
    line.onstart = () => { if (utterance.current === line) setPlaying(true); };
    function finish() {
      if (utterance.current !== line) return;
      utterance.current = null;
      setPlaying(false);
    }
    line.onend = finish;
    line.onerror = () => {
      if (manual && utterance.current === line) setMessage(lineGuide.text);
      finish();
    };
    speech.speak(line);
  }, [stop]);

  useEffect(() => {
    if (!guide) return;
    play(guide);
    function guideLibrary(event: Event) {
      const filter = (event as CustomEvent<unknown>).detail;
      const next = typeof filter === "string" ? getLibraryGuide(filter) : undefined;
      if (next) play(next);
    }
    if (pathname === "/stories") window.addEventListener(libraryGuideEvent, guideLibrary);
    return () => {
      window.removeEventListener(libraryGuideEvent, guideLibrary);
      stop();
    };
  }, [guide, pathname, play, stop]);

  useEffect(() => {
    if (!sound) {
      stop();
      setMessage("");
    }
  }, [sound, stop]);

  if (!guide || !sound) return null;
  const label = playing ? "أوقف الإرشاد" : `استمع إلى ${guideHeroes[guide.hero].name}`;
  return (
    <div className="chrome-world-guide">
      <button type="button" className="chrome-tool" title={label} aria-label={label} aria-pressed={playing} onClick={() => playing ? stop() : play(replayGuide.current ?? guide, true)}>
        <WorldIcon name="headphones" size={20} />
      </button>
      {message ? (
        <div className="chrome-guide-message" role="status">
          <p>{message}</p>
          <button type="button" aria-label="إغلاق الإرشاد" onClick={() => setMessage("")}><WorldIcon name="close" size={16} /></button>
        </div>
      ) : null}
    </div>
  );
}
