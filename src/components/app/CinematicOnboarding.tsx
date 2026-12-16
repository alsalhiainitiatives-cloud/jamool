"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * The opening film: seven scenes (Jamool, stories, Noor, Thaloob, Maha, Zizou, all
 * five friends) cut into one story. Plays full screen the first time the app opens,
 * can be skipped or muted, never autoplays for people who asked for reduced motion
 * or data saving, and falls back to the short slide tour if the video can't load.
 * Source of the edit: scripts/onboarding/build.py
 */
export const FILM_SRC = "/assets/onboarding/JAMOOL_Onboarding_Mobile.mp4";
const POSTER = "/assets/onboarding/poster-start.webp";
/** Start of each scene (seconds) and the total length. */
const SCENES = [0, 7.1, 12.6, 19.7, 27.3, 34.2, 41.7];
const BUTTON_AT = 49.4; // after the logo lands and the last line is spoken

/** Subtitles for sound-off viewing; times follow the edit's timeline. */
const CAPTIONS: [number, number, string][] = [
  [2.0, 3.95, "مرحبًا بك في عالم جمّول"],
  [3.95, 6.95, "هنا نتعلّم ونلعب ونكتشف معًا"],
  [10.35, 13.0, "أنا معي ستعيش الحكايات"],
  [14.85, 16.1, "أنا نور"],
  [16.1, 18.1, "نتعلّم الحروف والأعداد"],
  [18.1, 19.7, "ونحفظ قصار السور"],
  [23.95, 26.4, "ألعاب وألغاز ومسابقات"],
  [26.4, 27.8, "هل تقبلون التحدي؟"],
  [30.7, 34.5, "نرسم أحلامنا ونغرس القيم الجميلة معًا"],
  [36.7, 38.0, "أنا زيزو"],
  [38.0, 40.1, "معي نكتشف أسرار التقنية"],
  [40.1, 42.0, "ونبتكر أفكارًا جديدة"],
  [43.95, 46.7, "أصبحتَ الآن واحدًا من أصدقائنا"],
  [47.2, 48.8, "هيا بنا ننطلق!"],
];

type Phase = "wait" | "playing" | "ended";

export function CinematicOnboarding({ active = true, replay = false, onDone, onFail }: { active?: boolean; replay?: boolean; onDone: () => void; onFail?: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<Phase>("wait");
  const [muted, setMuted] = useState(false);
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(53.2);
  const [fit, setFit] = useState<"cover" | "contain">("contain");
  const [leaving, setLeaving] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [calm, setCalm] = useState<boolean | null>(null);
  const started = useRef(false);

  // reduced motion / data saver: no autoplay, the child (or parent) presses play
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    setCalm(reduce || !!conn?.saveData);
  }, []);

  // the whole picture is always visible; only near-9:16 screens fill edge to edge
  useEffect(() => {
    const on = () => {
      const a = window.innerWidth / window.innerHeight;
      setFit(Math.abs(a / (9 / 16) - 1) < 0.1 ? "cover" : "contain");
    };
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  const finish = useCallback(() => {
    if (leaving) return;
    setLeaving(true);
    video.current?.pause();
    window.setTimeout(onDone, 520);
  }, [leaving, onDone]);

  const play = useCallback(async () => {
    const v = video.current;
    if (!v) return;
    started.current = true;
    v.muted = false;
    setMuted(false);
    try {
      await v.play();
      setNeedsTap(false);
    } catch {
      // browsers block sound before a tap: play silently, captions on, sound button pulses
      v.muted = true;
      setMuted(true);
      setNeedsTap(true);
      try {
        await v.play();
      } catch {
        setBlocked(true); // the poster and a big play button stay
      }
    }
  }, []);

  useEffect(() => {
    if (active && calm === false && ready && !started.current) void play();
  }, [active, calm, ready, play]);

  // a slow connection: say so after 6 s, use the slide tour after 14 s
  useEffect(() => {
    if (!active || calm !== false || phase !== "wait") return;
    const a = window.setTimeout(() => setSlow(true), 6000);
    const b = window.setTimeout(() => onFail?.(), 14000);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [active, calm, phase, onFail]);

  // smooth progress + captions while playing
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const v = video.current;
      if (v) setT(v.currentTime);
      raf = requestAnimationFrame(loop);
    };
    if (phase === "playing") raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const toggleSound = () => {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) setNeedsTap(false);
    if (v.paused && phase !== "ended") void v.play();
  };

  const scene = SCENES.reduce((n, s, i) => (t >= s - 0.01 ? i : n), 0);
  const cap = CAPTIONS.find(([a, b]) => t >= a && t < b)?.[2];
  const showCap = !!cap && (muted || calm === true);
  const showBtn = phase === "ended" || t >= BUTTON_AT;
  const pct = Math.min(100, (t / dur) * 100);

  return (
    <div className={`k-film${leaving ? " leaving" : ""}`} role="dialog" aria-label="جولة جمّول التعريفية">
      <div className="bg" style={{ backgroundImage: `url(${POSTER})` }} aria-hidden />
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <video
        ref={video}
        className={`vid ${fit}`}
        src={FILM_SRC}
        poster={POSTER}
        playsInline
        preload={calm ? "metadata" : "auto"}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration || 53.2)}
        onCanPlay={() => setReady(true)}
        onPlaying={() => setPhase("playing")}
        onEnded={() => setPhase("ended")}
        onError={() => onFail?.()}
        disablePictureInPicture
        controlsList="nodownload noplaybackrate nofullscreen"
      />

      <div className="top">
        <div className="bar" aria-hidden>
          {SCENES.map((s, i) => {
            const end = SCENES[i + 1] ?? dur;
            const f = Math.max(0, Math.min(1, (t - s) / (end - s)));
            return <i key={s} className={i === scene ? "on" : undefined}><b style={{ transform: `scaleX(${f})` }} /></i>;
          })}
        </div>
        <div className="ctl">
          <button type="button" className={`pill snd${needsTap && muted ? " nudge" : ""}`} onClick={toggleSound} aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"} aria-pressed={muted}>
            {muted ? (
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M11 5 6 9H3v6h3l5 4z" /><path d="m16 9 5 6M21 9l-5 6" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12" /></svg>
            )}
            {needsTap && muted ? <span>الصوت</span> : null}
          </button>
          {!showBtn ? <button type="button" className="pill skip" onClick={finish}>تخطّي<span aria-hidden>›</span></button> : null}
        </div>
      </div>

      {showCap ? <p className="cap" aria-live="polite">{cap}</p> : null}

      {phase === "wait" && (calm === true || blocked) ? (
        <button type="button" className="bigplay" onClick={() => { setBlocked(false); void play(); }} aria-label="شغّل الجولة">
          <svg viewBox="0 0 24 24" width="44" height="44" aria-hidden><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.9l10.5-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z" /></svg>
        </button>
      ) : null}
      {phase === "wait" && !ready && calm === false && active ? (
        <div className="loadnote" role="status">{slow ? "الاتصال بطيء… يمكنك التخطّي" : "لحظات ونبدأ…"}</div>
      ) : null}

      {showBtn ? (
        <div className="go">
          <button type="button" className="gobtn" onClick={finish}>{replay ? "العودة إلى التطبيق" : "هيا بنا ننطلق!"}</button>
          {replay ? null : <small>مغامرتك تبدأ الآن</small>}
        </div>
      ) : null}
      <div className="flash" aria-hidden />
      <span className="sr-only" style={{ width: `${pct}%` }} />
    </div>
  );
}
