"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type ReactNode } from "react";

/** The company's welcome tour, ported as-is: four slides, big animated scene, short words, a green button. */
const WORLDS = ["stories", "surahs", "games", "art", "learn", "values"];

const Stars = ({ n }: { n: number }) => <span className="ob-stars">{Array.from({ length: n }, (_, i) => <i key={i} />)}</span>;

const Orbit = () => (
  <div className="ob-orbit">
    <div className="ob-ring">
      {WORLDS.map((name, i) => {
        const a = (i / WORLDS.length) * Math.PI * 2 - Math.PI / 2;
        return (
          <span key={name} className="ob-planet" style={{ left: `${(50 + 41 * Math.cos(a)).toFixed(2)}%`, top: `${(50 + 41 * Math.sin(a)).toFixed(2)}%`, ["--i" as string]: i }}>
            <i><img src={`/assets/icons/${name}.webp`} alt="" draggable={false} /></i>
          </span>
        );
      })}
    </div>
    <img className="ob-hero" src="/assets/characters/jamool-alt.webp" alt="" draggable={false} />
  </div>
);

const badgeIcons: ReactNode[] = [
  <svg key="c" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  <svg key="s" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 4.5 3.4 7.8 8 9 4.6-1.2 8-4.5 8-9V6z" /><path d="m9 12 2.2 2.2L15 10" /></svg>,
  <svg key="t" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></svg>,
];
const Guard = () => (
  <div className="ob-guard">
    <svg viewBox="0 0 100 100"><circle className="ob-track" cx="50" cy="50" r="42" /><circle className="ob-fill" cx="50" cy="50" r="42" pathLength={100} /></svg>
    <img className="ob-hero" src="/assets/maha3d/poses/maha-wave.webp" alt="" draggable={false} />
    {badgeIcons.map((ic, i) => <span key={i} className="ob-badge" style={{ ["--i" as string]: i }}>{ic}</span>)}
  </div>
);

const SLIDES: { key: string; title: string; text: string; art: ReactNode }[] = [
  { key: "hello", title: "نلعب… فنتعلّم", text: "للأطفال من ٣ إلى ١٥ سنة", art: <><img className="ob-pan" src="/assets/illustrations/oasis-scene.webp" alt="" draggable={false} /><Stars n={5} /></> },
  { key: "play", title: "كل يوم مغامرة", text: "قصص وقرآن وحروف وألعاب", art: <><Stars n={8} /><Orbit /></> },
  { key: "parents", title: "وأنتم معهم", text: "تتابعون تقدّمهم وتحدّدون وقتهم", art: <Guard /> },
  { key: "start", title: "هيا نبدأ!", text: "", art: <><Stars n={8} /><div className="ob-logo"><img src="/assets/brand/jamool-logo.webp" alt="" draggable={false} /></div></> },
];

export function Welcome({ onDone }: { onDone: () => void }) {
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const last = SLIDES.length - 1;
  const down = useRef<{ x: number; y: number } | null>(null);

  const show = (i: number) => {
    const n = Math.max(0, Math.min(last, i));
    if (n === at) return;
    setDir(n > at ? "next" : "prev");
    setAt(n);
  };

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") show(at + 1);
      if (e.key === "ArrowRight") show(at - 1);
    };
    document.addEventListener("keydown", keys);
    return () => document.removeEventListener("keydown", keys);
  });

  return (
    <section className="ob" data-dir={dir} aria-roledescription="جولة" aria-label="جولة تعريفية في التطبيق">
      <header className="ob-top">
        <button type="button" className="ob-back" aria-label="الخطوة السابقة" hidden={at === 0} onClick={() => show(at - 1)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 5 7 7-7 7" /></svg>
        </button>
        <button type="button" className="ob-skip" hidden={at === last} onClick={onDone}>تخطي</button>
      </header>

      <div
        className="ob-slides"
        onPointerDown={(e) => { down.current = { x: e.clientX, y: e.clientY }; }}
        onPointerCancel={() => { down.current = null; }}
        onPointerUp={(e) => {
          const s = down.current; down.current = null;
          if (!s) return;
          const dx = e.clientX - s.x, dy = e.clientY - s.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) show(at + (dx > 0 ? 1 : -1));
        }}
      >
        {SLIDES.map((s, i) => (
          <article key={s.key} className={`ob-slide ob-s-${s.key}`} aria-label={`${i + 1} من ${SLIDES.length}`} {...(i === at ? { "data-on": "" } : { inert: true })}>
            <div className="ob-art" aria-hidden="true">{s.art}</div>
            <div className="ob-copy">
              <h1>{s.title.split(" ").map((w, k) => <span key={k} style={{ ["--i" as string]: k }}>{w} </span>)}</h1>
              {s.text ? <p>{s.text}</p> : null}
            </div>
          </article>
        ))}
      </div>

      <footer className="ob-foot">
        <div className="ob-dots">
          {SLIDES.map((s, i) => (
            <button key={s.key} type="button" aria-label={`الخطوة ${i + 1}: ${s.title}`} {...(i === at ? { "aria-current": "step" } : {})} onClick={() => show(i)}><i /></button>
          ))}
        </div>
        {at < last ? <button type="button" className="ob-main" onClick={() => show(at + 1)}>التالي</button> : <button type="button" className="ob-main" onClick={onDone}>هيا نبدأ</button>}
      </footer>
    </section>
  );
}
