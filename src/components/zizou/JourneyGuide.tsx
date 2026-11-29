"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { CartoonIcon } from "@/components/ui/CartoonIcon";
import { libraryStation, stations } from "./journey";

export function JourneyMap({ step, adaptation, onReturn, disabled }: { step: number; adaptation: boolean; onReturn: (step: number) => void; disabled: boolean }) {
  return (
    <div className="zz-map" style={{ "--zz-position": step } as CSSProperties}>
      <svg className="zz-map-trail" aria-hidden="true" viewBox="0 0 800 80" preserveAspectRatio="none">
        <defs><clipPath id="zz-travelled"><rect x={700 - step * 200} y="0" width={step * 200} height="80" /></clipPath></defs>
        <path d="M100 45 Q200 5 300 45 T500 45 T700 45" fill="none" stroke="#c5b5db" strokeWidth="3" strokeDasharray="5 10" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        <path d="M100 45 Q200 5 300 45 T500 45 T700 45" fill="none" stroke="#a676bf" strokeWidth="3" clipPath="url(#zz-travelled)" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      </svg>
      <div className="zz-map-flight" aria-hidden="true">
        <div key={step} className="zz-map-robot">
          <Image src="/assets/characters/zizou.webp" alt="" width={76} height={105} sizes="80px" />
        </div>
      </div>
      <ol className="zz-steps" aria-label="محطات الحكاية">
        {stations.map((station, index) => {
          const place = adaptation && index === 0 ? libraryStation : station;
          return (
            <li key={station.audio} aria-current={index === step ? "step" : undefined} data-visited={index < step}>
              <button type="button" disabled={disabled || index >= step} onClick={() => onReturn(index)}>
                <span className="zz-station-base"><CartoonIcon name={station.icon} /></span>
                <span>{place.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function useGuideAudio() {
  const audio = useRef<HTMLAudioElement>(null);
  const muted = useRef(false);
  const revision = useRef(0);
  const [silent, setSilent] = useState(false);

  useEffect(() => {
    const player = new Audio();
    player.preload = "none";
    audio.current = player;
    try {
      muted.current = localStorage.getItem("jamool:zizou-guide") === "off";
      setSilent(muted.current);
    } catch {
      // A blocked preference store should not take away the in-session toggle.
    }
    return () => {
      revision.current++;
      player.pause();
      audio.current = null;
    };
  }, []);

  const pause = useCallback(() => {
    revision.current++;
    audio.current?.pause();
  }, []);

  const play = useCallback((clip: string) => {
    const player = audio.current;
    if (!player || muted.current) return;
    const request = ++revision.current;
    player.pause();
    player.src = `/assets/zizou-journey/${clip}.mp3`;
    void player.play().then(
      () => { if (request === revision.current) setSilent(false); },
      () => { if (request === revision.current) setSilent(true); },
    );
  }, []);

  function toggle(clip: string) {
    muted.current = !silent;
    setSilent(muted.current);
    try {
      localStorage.setItem("jamool:zizou-guide", muted.current ? "off" : "on");
    } catch {
      // Keep the preference for the current session.
    }
    if (muted.current) pause();
    else play(clip);
  }

  return { audio, silent, pause, play, toggle };
}
