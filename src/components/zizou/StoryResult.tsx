"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ZizouIcon } from "@/components/zizou/ZizouIcon";
import { filmFormat, renderFilm } from "@/lib/zizou/film";
import { BookActions } from "./BookActions";
import "./StoryReader.css";
import type { PageLayout } from "./LookPicker";
import type { SceneMedia, ZizouMode, ZizouStory } from "@/lib/zizou/types";

export function StoryResult({ story, media, mode, layout, demo, readOnly = false, onRetry }: {
  story: ZizouStory;
  media: SceneMedia[];
  mode: ZizouMode;
  layout: PageLayout;
  demo: boolean;
  readOnly?: boolean;
  onRetry?: (index: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const [opened, setOpened] = useState(false);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [speaking, setSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState(false);
  const [exporting, setExporting] = useState<number | null>(null);
  const [film, setFilm] = useState<{ url: string; extension: string }>();
  const [filmError, setFilmError] = useState(false);
  const controller = useRef<AbortController>(null);
  const [supported, setSupported] = useState(false);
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
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    setSpeechError(false);
    setDirection(next < index ? "back" : "forward");
    setIndex(next);
  }

  function readSample() {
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
    speech.onend = () => setSpeaking(false);
    speech.onerror = () => setSpeaking(false);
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
    <article className="zz-result">
      {!demo && active && <div className="zz-status" role="status"><span className="zz-spinner" /> نرسم المشاهد ونسجّل الرواية ({ready.toLocaleString("ar-SA")} من {media.length.toLocaleString("ar-SA")})</div>}
      {opened ? (
        <div className="zz-reader">
          <header className="zz-reader-heading">
            <button type="button" className="zz-reader-return" onClick={() => { turn(0); setOpened(false); }}><ZizouIcon name="back" size={17} /> الغلاف</button>
            <h2>{story.title}</h2>
          </header>
          <div key={index} className="zz-book" data-layout={layout} data-turn={direction}>
            <div className="zz-book-picture">
              {sceneMedia.image ? (
                <Image unoptimized src={sceneMedia.image} alt={`رسم مشهد ${scene.title}`} fill sizes="(max-width: 760px) 95vw, 54vw" />
              ) : (
                <div className="zz-book-placeholder" role="status"><ZizouIcon name="brush" size={34} />{sceneMedia.loading ? "نرسم هذا المشهد الآن…" : "بانتظار رسم المشهد"}</div>
              )}
              <span className="zz-reader-page-number">{(index + 1).toLocaleString("ar-SA")}</span>
            </div>
            <div className="zz-book-text">
              <span className="zz-reader-bookmark" aria-hidden="true"><ZizouIcon name="star" size={17} /></span>
              <h3>{scene.title}</h3>
              <p>{scene.text}</p>
              {sceneMedia.audio && <audio key={index} src={sceneMedia.audio} controls aria-label="رواية المشهد" />}
              {(demo || readOnly) && <button className="zz-btn zz-btn-light" type="button" onClick={readSample}><ZizouIcon name={speaking ? "stop" : "volume"} />{speaking ? "إيقاف القراءة" : "اسمع المشهد"}</button>}
              {speechError && <small role="status">لم نجد صوتًا عربيًا على هذا الجهاز.</small>}
              {onRetry && !demo && !sceneMedia.loading && (!sceneMedia.image || !sceneMedia.audio) && <button className="zz-btn zz-btn-light" type="button" onClick={() => onRetry(index)}><ZizouIcon name="refresh" /> أعد إنشاء وسائط المشهد</button>}
            </div>
          </div>
          <nav className="zz-page-nav" aria-label="مشاهد القصة">
            <button className="zz-reader-arrow" type="button" onClick={() => turn(index - 1)} disabled={index === 0} aria-label="السابق"><ZizouIcon name="back" size={26} /></button>
            <div className="zz-reader-progress">
              <div className="zz-dots">
                {story.scenes.map((item, i) => <button key={i} type="button" onClick={() => turn(i)} aria-label={item.title} aria-current={i === index ? "step" : undefined} />)}
              </div>
              <span aria-live="polite">المشهد {(index + 1).toLocaleString("ar-SA")} من {story.scenes.length.toLocaleString("ar-SA")}</span>
            </div>
            <button className="zz-reader-arrow zz-reader-next" type="button" onClick={() => turn(index + 1)} disabled={index === story.scenes.length - 1} aria-label="التالي"><ZizouIcon name="forward" size={26} /></button>
          </nav>
        </div>
      ) : (
        <div className="zz-cover-spread">
          <div className="zz-cover-art">
            {media[0]?.image && <Image unoptimized src={media[0].image} alt="" fill sizes="(max-width: 760px) 95vw, 54vw" />}
            <div className="zz-cover-title">
              <span>{demo ? "معاينة · عالم زيزو" : "حكايات جمّول · عالم زيزو"}</span>
              <h2>{story.title}</h2>
            </div>
          </div>
          <div className="zz-cover-page">
            <ZizouIcon name="sparkle" size={35} />
            <p>{story.summary}</p>
            {story.attribution && <p className="zz-credit">عن «{story.attribution.title}» بقلم {story.attribution.author}</p>}
            <button className="zz-reader-open" type="button" onClick={() => setOpened(true)}>افتح الكتاب <ZizouIcon name="forward" size={21} /></button>
          </div>
        </div>
      )}
      <BookActions story={story} media={media} layout={layout} demo={demo} readOnly={readOnly} />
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
