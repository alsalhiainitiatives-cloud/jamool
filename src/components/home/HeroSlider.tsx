"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import Image from "next/image";
import { Character } from "@/components/brand/Character";
import { WorldIcon } from "@/components/ui/WorldIcon";
import { worlds } from "@/data/worlds";
import { illustrations } from "@/lib/brand-assets";
import { FriendsPortrait, HeroAction, HeroBanner } from "./HeroBanner";
import { HeroVideo } from "./HeroVideo";
import "./HeroSlider.css";

const slides = [
  { kind: "motion", label: "افتتاحية الأصدقاء" },
  { kind: "friends", label: "صورة الأصدقاء" },
  ...worlds.map((world) => ({ kind: "world" as const, label: world.name, world })),
] as const;
const duration = 8_000;

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [rotation, setRotation] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const section = useRef<HTMLElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const slide = slides[index];
  const rotating = rotation && onScreen && tabVisible && !hovered && !reducedMotion;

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
    if (!rotating) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % slides.length), duration);
    return () => window.clearInterval(timer);
  }, [rotating]);

  function select(next: number) {
    setRotation(false);
    setIndex((next + slides.length) % slides.length);
  }

  function completeGesture(event: PointerEvent<HTMLElement>) {
    const start = gesture.current;
    gesture.current = null;
    if (!start || event.pointerType !== "touch") return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) < 54 || Math.abs(dx) <= Math.abs(event.clientY - start.y) * 1.4) return;
    dragged.current = true;
    select(index + (dx > 0 ? 1 : -1));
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
          {slide.kind === "world" ? (
            <HeroBanner key={slide.label} world={slide.world} />
          ) : (
            <article id="home-hero-cover" className="jamool-opening" key={slide.kind} aria-labelledby="home-hero-title">
              <h2 id="home-hero-title">{slide.kind === "motion" ? "عالمٌ صغير، ومغامراتٌ كبيرة" : "معًا تبدأ المغامرة"}</h2>
              {slide.kind === "motion" ? (
                <HeroVideo cream paused={motionPaused || !onScreen || !tabVisible} className="jamool-opening-motion" />
              ) : (
                <FriendsPortrait />
              )}
              <HeroAction href="/#sections">اختر عالمك</HeroAction>
            </article>
          )}
        </div>
        <div className="jamool-hero-navigation">
          <button className="jamool-hero-control" aria-label="الشريحة السابقة" type="button" onClick={() => select(index - 1)}>
            <WorldIcon name="back" size={21} />
          </button>
          <nav aria-label="شرائح الهيرو" className="jamool-hero-worlds">
            {slides.map((item, i) => (
              <button
                key={item.label}
                type="button"
                aria-label={item.label}
                aria-current={i === index ? "true" : undefined}
                aria-controls="home-hero-cover"
                onClick={() => select(i)}
                style={{ "--tab-pastel": item.kind === "world" ? item.world.light : "#fff0bf" } as CSSProperties}
              >
                <span className={`jamool-hero-avatar jamool-hero-avatar--${item.kind === "world" ? item.world.hero : item.kind}`}>
                  {item.kind === "world" ? (
                    <Character id={item.world.hero} decorative sizes="95px" />
                  ) : (
                    <>
                      <Image {...illustrations.friendsGroup} alt="" sizes="95px" />
                      {item.kind === "motion" && <span className="jamool-hero-play"><WorldIcon name="play" size={13} /></span>}
                    </>
                  )}
                </span>
                <span className="jamool-hero-avatar-label">{item.kind === "motion" ? "الافتتاحية" : item.kind === "friends" ? "الأصدقاء" : item.label}</span>
              </button>
            ))}
          </nav>
          <button className="jamool-hero-control" aria-label="الشريحة التالية" type="button" onClick={() => select(index + 1)}>
            <WorldIcon name="forward" size={21} />
          </button>
        </div>
        {!reducedMotion && (
          <div className="jamool-hero-options">
            {slide.kind === "motion" && (
              <button className="jamool-hero-control" type="button" aria-label={motionPaused ? "تشغيل حركة الأصدقاء" : "إيقاف حركة الأصدقاء"} onClick={() => setMotionPaused((current) => !current)}>
                <WorldIcon name={motionPaused ? "play" : "stop"} size={17} />
              </button>
            )}
            <button
              className="jamool-hero-control jamool-hero-rotate"
              aria-label={rotation ? "إيقاف تبديل الأغلفة تلقائيًا" : "تبديل الأغلفة تلقائيًا"}
              type="button"
              onClick={() => setRotation((current) => !current)}
            >
              <WorldIcon name={rotation ? "stop" : "refresh"} size={17} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
