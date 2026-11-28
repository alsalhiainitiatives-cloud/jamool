"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Character } from "@/components/brand/Character";
import { Glyph } from "@/components/ui/Glyph";
import { cn } from "@/lib/cn";

/* A three-page sample story; the child's name is woven into every page. */
const pages: { img: string; line: (n: string) => [string, string, string] }[] = [
  { img: "carpet", line: (n) => ["ركب ", n, " البساط الطائر نحو القمر…"] },
  { img: "cave", line: (n) => ["ووجد ", n, " كتابًا مضيئًا في كهف البلّورات."] },
  { img: "oasis", line: (n) => ["وعاد ", n, " إلى الواحة بطلًا للحكاية!"] },
];
const PAGE_MS = 5000;

/**
 * Zizou's world: "the story where you are the hero". A real-looking tablet
 * plays a short story in which the child is the hero; typing a name on the
 * book's label writes it into every page at once. The cast bubbles beside
 * the tablet hint that friends and family can join the story, and two
 * buttons open the two paths. Nothing typed here is stored or sent.
 */
export function ZizouStudio() {
  const [name, setName] = useState("");
  const [page, setPage] = useState(0);
  const [playing, setPlaying] = useState(true);
  const hero = name.trim() || "البطل";
  const initial = name.trim() ? name.trim()[0] : null;

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setPage((p) => (p + 1) % pages.length), PAGE_MS);
    return () => window.clearTimeout(t);
  }, [page, playing]);

  const [a, b, c] = pages[page].line(hero);

  return (
    <section aria-label="عالم زيزو" className="relative overflow-hidden bg-[var(--page)] py-10 transition-colors duration-1000 sm:py-14">
      {/* stage light behind the tablet */}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(55%_50%_at_50%_55%,rgb(150_210_255/0.28),transparent_70%)]" />

      <div className="container-page relative flex flex-col items-center">
        <h2 className="text-center text-[clamp(2rem,4.4vw,3.4rem)] font-bold leading-tight text-cream">
          قصتك <span className="text-saffron">بطلها أنت</span>
        </h2>

        <div className="relative mt-8 w-full max-w-[min(100%,calc((var(--stage)-21rem)*0.8))] sm:max-w-[min(58rem,calc((var(--stage)-19rem)*1.5))] sm:mt-10">
          {/* ---- cast: you, a friend, family ---- */}
          <ul aria-hidden className="absolute -start-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-4 sm:flex lg:-start-20">
            <li className="grid size-16 place-items-center rounded-full bg-[linear-gradient(135deg,#FFC43D,#F0563A)] font-display text-2xl font-bold text-white shadow-[0_0_0_4px_#fff,0_12px_24px_-8px_rgb(0_0_0/0.5)] animate-[hover-float_4s_ease-in-out_infinite] lg:size-20 lg:text-3xl">
              {initial ?? <Camera />}
            </li>
            <li className="grid size-12 place-items-center rounded-full border-2 border-dashed border-white/60 bg-white/10 text-white backdrop-blur animate-[hover-float_4s_ease-in-out_-1.3s_infinite] lg:size-14">
              <Glyph name="plus" size={22} />
            </li>
            <li className="grid size-12 place-items-center rounded-full border-2 border-dashed border-white/60 bg-white/10 text-white backdrop-blur animate-[hover-float_4s_ease-in-out_-2.6s_infinite] lg:size-14">
              <Glyph name="plus" size={22} />
            </li>
          </ul>

          {/* ---- Zizou peeking over the corner ---- */}
          <div className="absolute -end-2 -top-14 z-30 w-20 animate-[hover-float_3s_ease-in-out_infinite] sm:-top-20 sm:w-28 lg:-end-10 lg:w-32">
            <Character id="zizou" decorative sizes="140px" className="!h-auto !w-full drop-shadow-[0_10px_14px_rgb(0_0_0/0.35)]" />
          </div>

          {/* ---- the tablet ---- */}
          <div className="relative rounded-[2.2rem] bg-[linear-gradient(145deg,#2b2a3d,#121120)] p-2.5 shadow-[0_60px_90px_-35px_rgb(0_0_0/0.75),inset_0_0_0_1.5px_rgb(255_255_255/0.12)] sm:rounded-[2.8rem] sm:p-3.5">
            <span aria-hidden className="absolute start-1/2 top-1 size-1.5 -translate-x-1/2 rounded-full bg-white/25 sm:top-1.5" />
            <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[16/10] rounded-[1.7rem] bg-black sm:rounded-[2.1rem]">
              {pages.map((p, k) => (
                <div key={p.img} aria-hidden={k !== page} className={cn("absolute inset-0 transition-opacity duration-[1200ms]", k === page ? "opacity-100" : "opacity-0")}>
                  <Image
                    src={`/assets/hero-story/${p.img}.webp`}
                    alt=""
                    fill
                    priority={k === 0}
                    sizes="(min-width: 1024px) 58rem, 94vw"
                    className={cn("object-cover object-[70%_50%] transition-transform ease-out", k === page ? "scale-[1.12] duration-[5000ms]" : "scale-100 duration-0")}
                  />
                </div>
              ))}
              <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.75)_0%,rgb(0_0_0/0.15)_42%,transparent_60%),linear-gradient(to_bottom,rgb(0_0_0/0.35),transparent_22%)]" />

              {/* status + top controls */}
              <div className="absolute inset-x-4 top-2.5 flex items-center justify-between text-[0.65rem] font-bold text-white/85 sm:inset-x-6 sm:top-3 sm:text-xs">
                <span>9:41</span>
                <span className="flex items-center gap-1">
                  <Bars />
                </span>
              </div>
              <div className="absolute inset-x-4 top-8 flex items-center justify-between sm:inset-x-6 sm:top-11">
                <span className="grid size-9 place-items-center rounded-full bg-white/20 text-white backdrop-blur-md sm:size-11">
                  <Glyph name="back" size={18} />
                </span>
                <span className="rounded-full bg-white/20 px-4 py-1 font-display text-xs font-bold text-white backdrop-blur-md sm:text-sm">
                  صفحة {page + 1} / {pages.length}
                </span>
                <span className="grid size-9 place-items-center rounded-full bg-white/20 text-white backdrop-blur-md sm:size-11">
                  <Glyph name="volume" size={18} />
                </span>
              </div>

              {/* the story line */}
              <p
                key={`${page}-${hero}`}
                className="absolute inset-x-5 bottom-[4.2rem] animate-rise font-display text-[clamp(1.05rem,2.6vw,2rem)] font-bold leading-snug text-white [text-shadow:0_2px_10px_rgb(0_0_0/0.55)] sm:inset-x-8 sm:bottom-24"
              >
                {a}
                <span className="relative inline-block text-saffron">
                  {b}
                  <span aria-hidden className="absolute inset-x-0 -bottom-0.5 h-1 rounded-full bg-saffron/60" />
                </span>
                {c}
              </p>

              {/* bottom controls */}
              <div className="absolute inset-x-5 bottom-4 flex items-center justify-between sm:inset-x-8 sm:bottom-6">
                <button
                  type="button"
                  onClick={() => setPlaying(!playing)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 font-display text-sm font-bold text-navy shadow-lg transition-transform hover:scale-105 sm:min-h-12 sm:px-5 sm:text-base"
                >
                  {playing ? <Pause /> : <Glyph name="play" size={16} />}
                  {playing ? "إيقاف" : "استمع للقصة"}
                </button>
                <div className="flex gap-1.5">
                  {pages.map((_, k) => (
                    <button key={k} type="button" aria-label={`الصفحة ${k + 1}`} onClick={() => setPage(k)} className={cn("h-2 rounded-full transition-all duration-500", k === page ? "w-8 bg-saffron" : "w-2 bg-white/50")} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ---- the name label on the book's edge ---- */}
          <label className="absolute -bottom-7 left-1/2 z-20 w-[min(88%,24rem)] -translate-x-1/2">
            <span className="sr-only">اسم البطل</span>
            <span className="flex items-center gap-2 rounded-full bg-white p-1.5 pe-5 shadow-[0_14px_30px_-10px_rgb(0_0_0/0.6)] ring-4 ring-saffron/70 transition-shadow focus-within:ring-saffron">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#FFC43D,#F0563A)] font-display text-xl font-bold text-white">{initial ?? <Pen />}</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 14))}
                placeholder="اكتب اسم البطل"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent text-center font-display text-xl font-bold text-navy outline-none placeholder:text-navy/40"
              />
            </span>
          </label>
        </div>

        {/* ---- the two paths ---- */}
        <div className="mt-12 grid w-full max-w-[42rem] grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <PathButton href="/ai#personal" grad="from-[#FFD36A] to-[#F5A63A]" text="text-navy" icon={<Books />} title="حكايات مشهورة" sub={`بطلها ${name.trim() || "أنت"}`} />
          <PathButton href="/ai#create" grad="from-[#7FD3FF] via-[#5B8DEF] to-[#8D6BE8]" text="text-white" icon={<Wand />} title="حكاية جديدة" sub={`تُكتب لـ${name.trim() || "ك"}`} />
        </div>
      </div>
    </section>
  );
}

function PathButton({ href, grad, text, icon, title, sub }: { href: string; grad: string; text: string; icon: React.ReactNode; title: string; sub: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex min-h-[4.5rem] items-center gap-3 overflow-hidden rounded-full bg-linear-to-l p-2 pe-6 shadow-[0_8px_0_rgb(0_0_0/0.22),0_20px_30px_-14px_rgb(0_0_0/0.5)] transition-transform duration-300 ease-[var(--ease-bounce)] hover:-translate-y-1 active:translate-y-1",
        grad,
        text,
      )}
    >
      <span aria-hidden className="absolute inset-0 -translate-x-[120%] bg-[linear-gradient(100deg,transparent_20%,rgb(255_255_255/0.45)_50%,transparent_80%)] transition-transform duration-700 group-hover:translate-x-[120%]" />
      <span className="relative grid size-14 shrink-0 place-items-center rounded-full bg-white/90 text-navy transition-transform duration-500 group-hover:rotate-[-10deg] group-hover:scale-110">{icon}</span>
      <span className="relative min-w-0">
        <span className="block font-display text-xl font-bold leading-tight">{title}</span>
        <span className="block truncate text-sm font-bold opacity-80">{sub}</span>
      </span>
      <Glyph name="forward" size={22} className="relative ms-auto shrink-0 transition-transform duration-300 group-hover:-translate-x-1.5" />
    </Link>
  );
}

const Camera = () => (
  <svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
    <path d="M4 8h3l2-2.5h6L17 8h3v11H4z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
);
const Pen = () => (
  <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15.5 4.5l4 4L9 19l-5 1 1-5z" />
  </svg>
);
const Books = () => (
  <svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
    <rect x="3" y="4" width="4" height="16" rx="1" />
    <rect x="8.5" y="6" width="4" height="14" rx="1" opacity="0.8" />
    <path d="M14.5 7.2l3.6-1 3.3 12.4-3.6 1z" opacity="0.65" />
  </svg>
);
const Wand = () => (
  <svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
    <path d="M4 20 15 9" />
    <path d="M17 3v4M15 5h4M20 10v3M18.5 11.5h3M10 3v2M9 4h2" />
  </svg>
);
const Pause = () => (
  <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="5" width="4" height="14" rx="1.5" />
    <rect x="14" y="5" width="4" height="14" rx="1.5" />
  </svg>
);
const Bars = () => (
  <svg aria-hidden width="26" height="10" viewBox="0 0 26 10" fill="currentColor">
    <rect x="0" y="6" width="3" height="4" rx="1" />
    <rect x="5" y="4" width="3" height="6" rx="1" />
    <rect x="10" y="2" width="3" height="8" rx="1" />
    <rect x="16" y="1" width="10" height="8" rx="2" opacity="0.9" />
  </svg>
);
