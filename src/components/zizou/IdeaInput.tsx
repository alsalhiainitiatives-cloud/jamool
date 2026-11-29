"use client";

import { useEffect, type RefObject } from "react";
import { KidReactIcon } from "@/components/jamool/KidReact";
import { useArabicRecognition } from "@/lib/speech-recognition";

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
    <div className="zz-idea-input">
      <label className="zz-field">
        <span>{label}</span>
        <textarea placeholder="اكتب أو احكِ فكرتك…" rows={3} maxLength={300} value={idea} onChange={(event) => onChange(event.target.value)} />
      </label>
      {mic.supported && (
        <div className="zz-dictation">
          <button type="button" className="zz-btn zz-btn-light" onClick={toggle} aria-pressed={mic.listening}>
            <span className="zz-mic-icon" aria-hidden="true"><KidReactIcon name="mic" on={mic.listening} /></span>
            {mic.listening ? "أوقف المايكروفون" : "احكِ فكرتك"}
          </button>
          <small role="status">{mic.listening ? mic.interim || "أستمع إليك…" : mic.error ? "تعذّر التقاط الصوت. يمكنك الكتابة." : "يحوّل المتصفح صوتك إلى نص."}</small>
        </div>
      )}
    </div>
  );
}
