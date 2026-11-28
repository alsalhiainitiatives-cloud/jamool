"use client";

import { useArabicRecognition } from "@/lib/speech-recognition";
import { cn } from "@/lib/cn";
import { KidReactIcon } from "./KidReact";

/**
 * A big microphone button: the child speaks, and the words are handed back
 * as text once the phrase ends. Hidden where the browser can't listen.
 */
export function VoiceMic({ onText, className, label = "تحدّث" }: { onText: (text: string) => void; className?: string; label?: string }) {
  const mic = useArabicRecognition((words) => {
    onText(words.join(" "));
    mic.stop();
  });
  if (mic.supported === false) return null;
  return (
    <button
      type="button"
      aria-label={mic.listening ? "توقف" : label}
      title={mic.listening ? "توقف" : label}
      aria-pressed={mic.listening}
      onClick={() => (mic.listening ? mic.stop() : mic.start())}
      className={cn("relative grid shrink-0 place-items-center rounded-full transition-transform duration-300 ease-[var(--ease-bounce)] hover:scale-110 active:scale-90", className)}
    >
      {mic.listening ? <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-[#F0563A]/30" /> : null}
      <span className="relative block size-[78%]">
        <KidReactIcon name="mic" on={mic.listening} />
      </span>
    </button>
  );
}
