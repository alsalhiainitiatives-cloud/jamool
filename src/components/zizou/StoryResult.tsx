"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { Logo } from "@/components/brand/Logo";
import { ZizouIcon } from "@/components/zizou/ZizouIcon";
import { filmFormat, renderFilm } from "@/lib/zizou/film";
import { BookActions } from "./BookActions";
import "./StoryReader.css";
import type { PageLayout } from "./LookPicker";
import type { SceneMedia, ZizouMode, ZizouStory } from "@/lib/zizou/types";

export function StoryResult({ story, media, mode, layout, demo, readOnly = false, heroName, onRetry }: {
  story: ZizouStory;
  media: SceneMedia[];
  mode: ZizouMode;
  layout: PageLayout;
  demo: boolean;
  readOnly?: boolean;
  heroName?: string;
  onRetry?: (index: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const [opened, setOpened] = useState(false);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const speechRef = useRef<SpeechSynthesisUtterance>(null);
  const [speaking, setSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState(false);
  const [exporting, setExporting] = useState<number | null>(null);
  const [film, setFilm] = useState<{ url: string; extension: string }>();
  const [filmError, setFilmError] = useState(false);
  const controller = useRef<AbortController>(null);
  const [supported, setSupported] = useState(false);
  const reader = useRef<HTMLElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLButtonElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const pointer = useRef<{ x: number; y: number }>(null);
  const [scale, setScale] = useState(1);
  const [focusMode, setFocusMode] = useState(false);
  const [outgoing, setOutgoing] = useState<number>();
  const hero = nameWords(heroName ?? "");
  const titleWords = nameWords(story.title);
  const nameOnCover = hero.length > 0 && titleWords.some((_, index) =>
    hero.every((word, offset) => titleWords[index + offset] === word)
  );
  const coverTitle = nameOnCover ? "حكاية من عالم زيزو" : story.title;
  const scene = story.scenes[index];
  const sceneMedia = media[index];
  const ready = media.filter(({ image, audio }) => image && audio).length;
  const active = media.some(({ loading }) => loading);

  useEffect(() => {
    setSupported(Boolean(filmFormat() && typeof AudioContext !== "undefined"));
    return () => {
      window.speechSynthesis?.cancel();
      controller.current?.abort();
    };
  }, []);

  useEffect(() => () => {
    if (film) URL.revokeObjectURL(film.url);
  }, [film]);

  function turn(next: number) {
    if (next < 0 || next >= story.scenes.length || next === index) return;
    audio.current?.pause();
    speechRef.current = null;
    window.speechSynthesis?.cancel();
    setOutgoing(index);
    setSpeaking(false);
    setSpeechError(false);
    setDirection(next < index ? "back" : "forward");
    setIndex(next);
  }

  useEffect(() => {
    const sync = () => setFocusMode(document.fullscreenElement === reader.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  async function toggleFull() {
    if (focusMode) {
      if (document.fullscreenElement === reader.current) await document.exitFullscreen().catch(() => {});
      setFocusMode(false);
      return;
    }
    setFocusMode(true);
    await reader.current?.requestFullscreen?.().catch(() => {});
  }

  useEffect(() => { if (opened) book.current?.focus({ preventScroll: true }); }, [opened]);

  function closeBook() {
    audio.current?.pause();
    window.speechSynthesis?.cancel();
    speechRef.current = null;
    setSpeaking(false);
    setSpeechError(false);
    setOutgoing(undefined);
    setIndex(0);
    setOpened(false);
    requestAnimationFrame(() => cover.current?.focus({ preventScroll: true }));
  }

  function readSample() {
    if (sceneMedia?.audio && audio.current) {
      const player = audio.current;
      if (!player.paused) player.pause();
      else void player.play().catch(() => setSpeechError(true));
      return;
    }
    if (!window.speechSynthesis) {
      setSpeechError(true);
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const voices = window.speechSynthesis.getVoices();
    const arabic = voices.find((voice) => voice.lang.toLowerCase().startsWith("ar"));
    if (!arabic) {
      setSpeechError(true);
      return;
    }
    const speech = new SpeechSynthesisUtterance(scene.text);
    speech.lang = arabic.lang;
    speech.voice = arabic;
    speech.rate = .85;
    speechRef.current = speech;
    const done = () => {
      if (speechRef.current === speech) setSpeaking(false);
    };
    speech.onend = done;
    speech.onerror = done;
    setSpeaking(true);
    window.speechSynthesis.speak(speech);
  }

  async function exportFilm() {
    const run = new AbortController();
    controller.current = run;
    setFilmError(false);
    setExporting(0);
    try {
      const blob = await renderFilm(story, media, setExporting, run.signal);
      const extension = blob.type.startsWith("video/mp4") ? "mp4" : "webm";
      setFilm({ url: URL.createObjectURL(blob), extension });
    } catch {
      if (!run.signal.aborted) setFilmError(true);
    } finally {
      setExporting(null);
      controller.current = null;
    }
  }

  return (
    <article ref={reader} className="zz-result" data-focus={focusMode} onKeyDown={(event) => {
      if (event.key === "Escape" && focusMode && !document.fullscreenElement) setFocusMode(false);
      if (!opened || (event.target instanceof HTMLElement && event.target.closest("a,input,button"))) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        turn(index + (event.key === "ArrowLeft" ? 1 : -1));
      }
    }}>
      <BookActions story={story} media={media} layout={layout} demo={demo} readOnly={readOnly}>
        {opened && <Tool icon="story" label="الغلاف" onClick={closeBook} />}
        <Tool icon={speaking ? "pause" : "volume"} label={speaking ? "أوقف الرواية" : "استمع إلى الراوي"} disabled={!opened} onClick={readSample} />
        <Tool icon={focusMode ? "close" : "full"} label={focusMode ? "إنهاء ملء الشاشة" : "ملء الشاشة"} onClick={() => void toggleFull()} />
        <Tool icon="textUp" label="تكبير الخط" disabled={!opened || scale >= 1.6} onClick={() => setScale((value) => Math.min(1.6, value + .15))} />
        <Tool icon="textDown" label="تصغير الخط" disabled={!opened || scale <= .85} onClick={() => setScale((value) => Math.max(.85, value - .15))} />
        {opened && onRetry && !demo && !sceneMedia?.loading && (!sceneMedia?.image || !sceneMedia?.audio) && <Tool icon="refresh" label="أعد إنشاء وسائط المشهد" onClick={() => onRetry(index)} />}
      </BookActions>
      {!demo && active && <div className="zz-status" role="status"><span className="zz-spinner" /> نرسم المشاهد ونسجّل الرواية</div>}
      {speechError && <p className="zz-action-note" role="status">تعذّر تشغيل الراوي على هذا الجهاز.</p>}
      {opened ? (
        <div className="zz-reader">
          <h2 className="sr-only">{coverTitle}</h2>
          <div ref={book} className="zz-book" data-turn={direction} tabIndex={0} aria-label="صفحتا المشهد"
            onPointerDown={(event) => { if (event.pointerType === "touch") pointer.current = { x: event.clientX, y: event.clientY }; }}
            onPointerCancel={() => { pointer.current = null; }}
            onPointerUp={(event) => {
              const start = pointer.current;
              pointer.current = null;
              if (!start) return;
              const x = event.clientX - start.x;
              const y = event.clientY - start.y;
              if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) turn(index + (x > 0 ? 1 : -1));
            }}>
            <div className="zz-book-text" style={{ "--reader-scale": scale } as CSSProperties}>
              {sceneMedia?.image && <Image unoptimized src={sceneMedia.image} alt="" fill sizes="50vw" />}
              <div className="zz-page-copy" key={index}>
                <h3>{scene.title}</h3>
                <p>{scene.text}</p>
              </div>
              <span className="zz-reader-page-number" aria-hidden="true">{(index * 2 + 1).toLocaleString("ar-SA")}</span>
            </div>
            <div className="zz-book-picture">
              {sceneMedia?.image ? <Image unoptimized src={sceneMedia.image} alt={`رسم مشهد ${scene.title}`} fill sizes="(max-width: 620px) 95vw, 50vw" /> :
                <div className="zz-book-placeholder" role="status"><ZizouIcon name="brush" size={32} />{sceneMedia?.loading ? "نرسم هذا المشهد الآن…" : "بانتظار رسم المشهد"}</div>}
              <span className="zz-reader-page-number" aria-hidden="true">{(index * 2 + 2).toLocaleString("ar-SA")}</span>
            </div>
            {outgoing !== undefined && media[outgoing]?.image && (
              <div key={`${outgoing}-${index}`} className="zz-turn-leaf" aria-hidden="true" onAnimationEnd={() => setOutgoing(undefined)}>
                <Image unoptimized src={media[outgoing].image!} alt="" fill sizes="50vw" />
              </div>
            )}
          </div>
          {story.attribution && <p className="zz-reader-credit">عن «{story.attribution.title}» بقلم {story.attribution.author}</p>}
          {sceneMedia?.audio && <audio key={index} ref={audio} src={sceneMedia.audio} preload="none" onPlay={() => setSpeaking(true)} onPause={() => setSpeaking(false)} onEnded={() => setSpeaking(false)} onError={() => setSpeechError(true)} />}
          <nav className="zz-page-nav" aria-label="مشاهد القصة">
            <Tool icon="back" label="السابق" onClick={() => turn(index - 1)} disabled={index === 0} />
            <div className="zz-reader-progress">
              <span className="sr-only" aria-live="polite">المشهد {(index + 1).toLocaleString("ar-SA")} من {story.scenes.length.toLocaleString("ar-SA")}</span>
              <span aria-hidden="true">{(index + 1).toLocaleString("ar-SA")} / {story.scenes.length.toLocaleString("ar-SA")}</span>
              <div className="zz-dots">{story.scenes.map((item, i) => <button key={i} type="button" onClick={() => turn(i)} aria-label={item.title} aria-current={i === index ? "step" : undefined} />)}</div>
            </div>
            <Tool icon="forward" label="التالي" onClick={() => turn(index + 1)} disabled={index === story.scenes.length - 1} />
          </nav>
        </div>
      ) : (
        <button ref={cover} className="zz-cover-art" type="button" aria-label="افتح الكتاب" aria-describedby="zz-cover-title" onClick={() => setOpened(true)}>
          {media[0]?.image && <Image unoptimized src={media[0].image} alt="" fill sizes="(max-width: 620px) 82vw, 30rem" />}
          <span className="zz-cover-title">
            <strong id="zz-cover-title">{coverTitle}</strong>
          </span>
          <span className="zz-cover-logo"><Logo height={62} /></span>
        </button>
      )}
      {mode === "film" && !demo && (
        <section className="zz-export">
          <div><h3>حوّل المشاهد إلى فيلم</h3><p>يجمع زيزو الرسوم مع حركة كاميرا وانتقالات وصوت الراوي في فيلم بدقة 720p.</p></div>
          {!supported && <p role="status">تصدير الفيديو غير متاح في هذا المتصفح.</p>}
          {supported && !film && exporting === null && <button className="zz-btn zz-btn-primary" type="button" disabled={ready !== media.length} onClick={exportFilm}><ZizouIcon name="play" /> جهّز الفيديو</button>}
          {exporting !== null && <div className="zz-export-progress"><label>تجهيز الفيلم … {exporting.toLocaleString("ar-SA")}٪<progress value={exporting} max={100} /></label><button className="zz-btn zz-btn-light" type="button" onClick={() => controller.current?.abort()}>إلغاء</button></div>}
          {filmError && <p role="alert">تعذّر تجهيز الفيديو. يمكنك المحاولة مجددًا.</p>}
          {film && <><video src={film.url} controls playsInline aria-label={story.title} /><a className="zz-btn zz-btn-primary" href={film.url} download={`${story.title}.${film.extension}`}><ZizouIcon name="download" /> تنزيل الفيديو</a></>}
        </section>
      )}
    </article>
  );
}

function Tool({ icon, label, onClick, disabled }: {
  icon: Parameters<typeof ZizouIcon>[0]["name"]; label: string; onClick: () => void; disabled?: boolean;
}) {
  return <button className="zz-book-action" type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled}><ZizouIcon name={icon} size={22} /></button>;
}


function nameWords(value: string) {
  return value.normalize("NFKD").replace(/[\p{M}ـ]/gu, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي")
    .toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}
