"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Character } from "@/components/brand/Character";
import { Glyph } from "@/components/ui/Glyph";
import { worlds } from "@/data/worlds";
import { HeroBanner } from "./HeroBanner";
import "./HeroSlider.css";

const duration = 8_000;
const count = worlds.length;

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [rotation, setRotation] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [filmOpen, setFilmOpen] = useState(false);
  const section = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const world = worlds[index];
  const playing = rotation && onScreen && tabVisible && !hovered && !filmOpen && !reducedMotion;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setReducedMotion(preference.matches);
      if (preference.matches) setRotation(false);
    };
    const syncVisibility = () => setTabVisible(!document.hidden);
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.intersectionRatio >= 0.4), { threshold: 0.4 });
    if (section.current) observer.observe(section.current);
    syncMotion();
    syncVisibility();
    preference.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty("--page", world.page);
    return () => void document.documentElement.style.removeProperty("--page");
  }, [world.page]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % count), duration);
    return () => window.clearInterval(timer);
  }, [playing]);

  function select(next: number) {
    setRotation(false);
    setIndex((next + count) % count);
  }

  function completeGesture(event: PointerEvent<HTMLElement>) {
    const start = gesture.current;
    gesture.current = null;
    if (!start || event.pointerType !== "touch") return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) >= 54 && Math.abs(dx) > Math.abs(event.clientY - start.y) * 1.4) {
      dragged.current = true;
      select(index + (dx > 0 ? 1 : -1));
    }
  }

  return (
    <section
      ref={section}
      className="jamool-hero"
      aria-roledescription="عارض شرائح"
      aria-label="عوالم أبطال جمّول"
      onFocusCapture={(event) => {
        if (!event.target.closest(".jamool-hero-rotate")) setRotation(false);
      }}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          select(index + (event.key === "ArrowLeft" ? 1 : -1));
        }
      }}
    >
      <h1 className="sr-only">جمّول، عالم صغير لمغامرات كبيرة</h1>
      <div className="jamool-hero-layout">
        <div
          className="jamool-hero-stage"
          aria-live={rotation ? "off" : "polite"}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onPointerDown={(event) => {
            dragged.current = false;
            if (event.pointerType === "touch" && event.isPrimary) gesture.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerUp={completeGesture}
          onPointerCancel={() => { gesture.current = null; }}
          onClickCapture={(event) => {
            if (!dragged.current || !event.detail) return;
            event.preventDefault();
            event.stopPropagation();
            dragged.current = false;
          }}
        >
          <HeroBanner key={world.hero} world={world} />
        </div>
        <div className="jamool-hero-navigation">
          <nav aria-label="اختر عالمًا" className="jamool-hero-worlds">
            {worlds.map((item, i) => (
              <button
                key={item.hero}
                type="button"
                aria-current={i === index ? "true" : undefined}
                aria-controls="home-hero-cover"
                onClick={() => select(i)}
                style={{ "--tab-pastel": item.light, "--tab-color": item.color } as CSSProperties}
              >
                <span className="jamool-hero-avatar">
                  <Character id={item.hero} decorative sizes="54px" />
                </span>
                {item.name}
              </button>
            ))}
          </nav>
          <div className="jamool-hero-controls">
            <button className="jamool-hero-film" type="button" onClick={() => { setRotation(false); setFilmOpen(true); dialog.current?.showModal(); }}>
              <Glyph name="play" size={17} /> فيديو الأصدقاء
            </button>
            <div className="jamool-hero-arrows">
              {!reducedMotion && (
                <button
                  className="jamool-hero-rotate"
                  aria-label={rotation ? "إيقاف تبديل الأغلفة تلقائيًا" : "تبديل الأغلفة تلقائيًا"}
                  title={rotation ? "إيقاف التبديل التلقائي" : "تشغيل التبديل التلقائي"}
                  type="button"
                  onClick={() => setRotation((current) => !current)}
                >
                  <Glyph name={rotation ? "stop" : "play"} size={16} />
                </button>
              )}
              <button aria-label="الغلاف السابق" type="button" onClick={() => select(index - 1)}><Glyph name="back" size={20} /></button>
              <button aria-label="الغلاف التالي" type="button" onClick={() => select(index + 1)}><Glyph name="forward" size={20} /></button>
            </div>
          </div>
        </div>
      </div>
      <dialog ref={dialog} className="jamool-hero-dialog" aria-labelledby="home-hero-film-title" onClose={() => setFilmOpen(false)} onKeyDown={(event) => event.stopPropagation()}>
        <div className="jamool-hero-dialog-top">
          <h2 id="home-hero-film-title">جمّول وأصدقاؤه</h2>
          <button type="button" autoFocus aria-label="إغلاق الفيديو" onClick={() => dialog.current?.close()}><Glyph name="close" /></button>
        </div>
        {filmOpen && (
          <video controls autoPlay playsInline poster="/assets/video/hero-friends-poster.webp" aria-label="جمّول يلوّح مع أصدقائه">
            <source src="/assets/video/hero-friends.webm" type="video/webm" />
            <source src="/assets/video/hero-friends.mp4" type="video/mp4" />
          </video>
        )}
      </dialog>
    </section>
  );
}
