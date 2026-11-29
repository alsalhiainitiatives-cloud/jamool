"use client";

import Image from "next/image";
import { useEffect, type RefObject } from "react";
import { KidReactIcon } from "@/components/jamool/KidReact";
import { useArabicRecognition } from "@/lib/speech-recognition";
import { inspirations } from "./journey";
import "./IdeaInput.css";

export function IdeaCards({ idea, onSelect }: { idea: string; onSelect: (idea: string) => void }) {
  return (
    <div className="zz-idea-stickers" role="group" aria-label="أفكار مقترحة">
      {inspirations.map((item) => (
        <button key={item.art} type="button" aria-pressed={idea === item.idea} onClick={() => onSelect(item.idea)}>
          <span className="zz-idea-plinth">
            <Image src={`/assets/zizou-journey/stickers/${item.art}.webp`} alt="" fill sizes="(max-width: 680px) 24vw, 135px" />
          </span>
          <span className="zz-idea-name">{item.label}</span>
        </button>
      ))}
    </div>
  );
}

export function IdeaInput({ label, idea, onChange, onAppend, guide }: {
  label: string; idea: string; onChange: (idea: string) => void; onAppend: (phrase: string) => void; guide: RefObject<HTMLAudioElement | null>;
}) {
  const mic = useArabicRecognition((words) => onAppend(words.join(" ")));

  useEffect(() => {
    const player = guide.current;
    const stopListening = mic.stop;
    player?.addEventListener("play", stopListening);
    return () => player?.removeEventListener("play", stopListening);
  }, [guide, mic.stop]);

  function toggle() {
    if (mic.listening) {
      mic.stop();
    } else {
      guide.current?.pause();
      mic.start();
    }
  }

  return (
    <div className="zz-idea-entry">
      <textarea
        aria-label={label}
        placeholder={label === "فكرتك" ? "كان يا ما كان…" : label}
        rows={3}
        maxLength={300}
        value={idea}
        onChange={(event) => onChange(event.target.value)}
      />
      {mic.supported && (
        <button
          type="button"
          className="zz-idea-microphone"
          aria-pressed={mic.listening}
          aria-label={mic.listening ? "أوقف المايكروفون" : "ابدأ الإملاء"}
          onClick={toggle}
        >
          <span aria-hidden="true"><KidReactIcon name="mic" on={mic.listening} /></span>
        </button>
      )}
      <span className="sr-only" role="status">{mic.listening ? mic.interim || "أستمع إليك…" : ""}</span>
      {mic.error && !mic.listening && <p className="zz-idea-error" role="status">تعذّر التقاط الصوت. يمكنك الكتابة.</p>}
    </div>
  );
}
