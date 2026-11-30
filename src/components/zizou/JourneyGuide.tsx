"use client";

import { interfaceSoundEnabled, useInterfaceSound } from "@/lib/interface-sound";
import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { ZizouIcon } from "@/components/zizou/ZizouIcon";
import "./JourneyMap.css";
import { libraryStation, stations } from "./journey";

export function JourneyMap({ step, adaptation, furthest, onSelect, disabled }: {
  step: number;
  adaptation: boolean;
  furthest: number;
  onSelect: (step: number) => void;
  disabled: boolean;
}) {
  const clip = useId();
  return (
    <nav className="zz-flight" aria-label="مسار زيزو" style={{ "--zz-position": step } as CSSProperties}>
      <svg className="zz-flight-trail" aria-hidden="true" viewBox="0 0 1000 100" preserveAspectRatio="none">
        <defs>
          <clipPath id={clip}><rect x={900 - step * 200} width={step * 200} height="100" /></clipPath>
        </defs>
        <path d="M100 52 C166 52 234 13 300 52 S434 86 500 52 S634 13 700 52 S834 86 900 52" fill="none" stroke="#e0d4ea" strokeWidth="9" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        <path d="M100 52 C166 52 234 13 300 52 S434 86 500 52 S634 13 700 52 S834 86 900 52" fill="none" stroke="#fff8ef" strokeWidth="2" strokeDasharray="4 8" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        <path d="M100 52 C166 52 234 13 300 52 S434 86 500 52 S634 13 700 52 S834 86 900 52" fill="none" stroke="#9360c9" strokeWidth="5" clipPath={`url(#${clip})`} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      </svg>
      <div className="zz-flight-ship" aria-hidden="true">
        <div key={step} className="zz-flight-robot">
          <Image src="/assets/characters/zizou.webp" alt="" width={76} height={105} sizes="96px" />
        </div>
      </div>
      <ol className="zz-flight-stops">
        {stations.map((station, index) => {
          const place = adaptation && index === 0 ? libraryStation : station;
          return (
            <li key={station.audio}>
              <button
                type="button"
                aria-current={index === step ? "step" : undefined}
                aria-description={index === step + 1 ? "المحطة التالية" : undefined}
                disabled={disabled || index === step || index > Math.max(step + 1, furthest)}
                onClick={() => onSelect(index)}
              >
                <span className="zz-flight-medallion">
                  <ZizouIcon name={place.icon} />
                  {index < step && <span className="zz-flight-check"><ZizouIcon name="check" size={12} /></span>}
                  {index === step + 1 && <span className="zz-flight-next"><ZizouIcon name="forward" size={13} /></span>}
                </span>
                <span className="zz-flight-name">{place.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function useGuideAudio() {
  const soundEnabled = useInterfaceSound();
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

  const play = useCallback((clip: string, next?: string) => {
    const player = audio.current;
    if (!player || muted.current || !interfaceSoundEnabled()) return;
    const request = ++revision.current;

    function start(source: string, follow?: string) {
      if (!player || request !== revision.current || !interfaceSoundEnabled()) return;
      player.pause();
      player.onended = follow ? () => start(follow) : null;
      player.src = `/assets/zizou-journey/${source}.mp3`;
      void player.play().then(
        () => { if (request === revision.current) setSilent(false); },
        () => {
          if (request !== revision.current) return;
          if (follow) start(follow);
          else setSilent(true);
        },
      );
    }
    start(clip, next);
  }, []);

  useEffect(() => { if (!soundEnabled) pause(); }, [soundEnabled, pause]);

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
