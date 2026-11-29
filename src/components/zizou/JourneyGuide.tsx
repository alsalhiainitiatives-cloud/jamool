"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties, type RefObject } from "react";
import { CartoonIcon } from "@/components/ui/CartoonIcon";
import { Glyph } from "@/components/ui/Glyph";
import { libraryStation, stations } from "./journey";

export function JourneyMap({ step, adaptation, onReturn, disabled }: { step: number; adaptation: boolean; onReturn: (step: number) => void; disabled: boolean }) {
  return (
    <div className="zz-map" style={{ "--zz-position": step } as CSSProperties}>
      <div className="zz-map-flight" aria-hidden="true">
        <Image src="/assets/characters/zizou.webp" alt="" width={76} height={105} sizes="60px" />
      </div>
      <ol className="zz-steps" aria-label="محطات الحكاية">
        {stations.map((station, index) => {
          const place = adaptation && index === 0 ? libraryStation : station;
          return (
            <li key={station.audio} aria-current={index === step ? "step" : undefined} data-visited={index <= step}>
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

export function GuideVoice({ message, clip, audio }: { message: string; clip: string; audio: RefObject<HTMLAudioElement | null> }) {
  const [speaking, setSpeaking] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const player = audio.current;
    return () => player?.pause();
  }, [audio]);

  function toggle() {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) {
      player.pause();
      return;
    }
    player.currentTime = 0;
    void player.play().then(() => setFailed(false), () => setFailed(true));
  }

  return (
    <div className="zz-guide">
      <p>{message}</p>
      <button className="zz-btn zz-btn-light" type="button" onClick={toggle} aria-pressed={speaking}>
        <Glyph name={speaking ? "stop" : "volume"} size={20} />
        {speaking ? "أوقف زيزو" : "اسمع زيزو"}
      </button>
      {failed && <small role="status">تعذّر تشغيل الإرشاد الصوتي.</small>}
      <audio ref={audio} src={`/assets/zizou-journey/${clip}.mp3`} preload="none" onPlay={() => setSpeaking(true)} onPause={() => setSpeaking(false)} onEnded={() => setSpeaking(false)} />
    </div>
  );
}
