"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Character } from "@/components/brand/Character";
import { Glyph } from "@/components/ui/Glyph";
import type { CharacterId } from "@/lib/brand-assets";
import { cn } from "@/lib/cn";
import { useInView } from "./fx";

/* A tiny sample story that rewrites itself around the child's name. */
const pages: { scene: string; friend: CharacterId; line: (n: string) => [string, string, string] }[] = [
  { scene: "jamool", friend: "jamool", line: (n) => ["وجد ", n, " كتابًا سحريًا عند الواحة…"] },
  { scene: "noor", friend: "noor", line: (n) => ["طار ", n, " مع نور بين النجوم والكواكب."] },
  { scene: "thaloob", friend: "thaloob", line: (n) => ["وحلّ ", n, " لغز الوادي الأحمر مع ثعلوب!"] },
  { scene: "maha", friend: "maha", line: (n) => ["ورسم ", n, " أجمل لوحة في حديقة مها."] },
];

const PAGE_MS = 4200;

/**
 * Zizou's world on the home page: "the story where you are the hero".
 * A tablet plays a little story; the child types a name and it is written
 * into every page as they type. Two doors lead to the two paths: famous
 * stories retold with the child as the hero, and brand-new stories.
 * Nothing typed here leaves the device or is stored.
 */
export function ZizouStudio() {
  const [ref, seen] = useInView<HTMLDivElement>();
  const [name, setName] = useState("");
  const [page, setPage] = useState(0);
  const [playing, setPlaying] = useState(true);
  const hero = name.trim() || "أنت";

  useEffect(() => {
    if (!playing || !seen) return;
    const t = window.setTimeout(() => setPage((p) => (p + 1) % pages.length), PAGE_MS);
    return () => window.clearTimeout(t);
  }, [page, playing, seen]);

  const [a, b, c] = pages[page].line(hero);

  return (
    <section aria-label="عالم زيزو" className="relative overflow-hidden bg-[var(--page)] py-16 transition-colors duration-1000 sm:py-24">
      {/* soft glow + floating sparkles */}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_55%_at_30%_55%,rgb(120_200_255/0.22),transparent_70%)]" />
      {Array.from({ length: 16 }, (_, i) => (
        <span key={i} aria-hidden className="absolute size-1.5 rounded-full bg-cyan-100 animate-twinkle" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, animationDelay: `${i * 0.3}s` }} />
      ))}

      <div ref={ref} className="container-page relative grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-16">
        {/* ---------------- the studio: name + two doors ---------------- */}
        <div className={cn("relative z-10 min-w-0 transition-all duration-1000 ease-[var(--ease-soft)]", seen ? "translate-x-0 opacity-100" : "translate-x-10 opacity-0")}>
          <div className="flex items-center gap-3">
            <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-[#2F7BEA] ring-4 ring-white/80 sm:size-16">
              <Character id="zizou" decorative sizes="64px" className="!h-[135%] !w-auto translate-y-[20%]" />
            </span>
            <h2 className="text-[clamp(2.2rem,5vw,3.8rem)] font-bold leading-tight text-cream">قصتك بطلها أنت</h2>
          </div>

          {/* name field, written into the tablet as you type */}
          <label className="mt-8 block">
            <span className="sr-only">اكتب اسمك</span>
            <div className="group relative flex items-center gap-3 rounded-full bg-white p-2 pe-6 shadow-[0_10px_30px_-10px_rgb(0_0_0/0.5)] ring-4 ring-cyan-200/40 transition-shadow focus-within:ring-cyan-200">
              <span className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-[linear-gradient(135deg,#FFC43D,#F0563A)] font-display text-2xl font-bold text-white">
                {name.trim() ? name.trim()[0] : <CameraIcon />}
                <span aria-hidden className="absolute inset-0 rounded-full ring-4 ring-white/40 motion-safe:animate-ping [animation-duration:2.4s]" />
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 14))}
                placeholder="اكتب اسمك…"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent font-display text-2xl font-bold text-navy outline-none placeholder:text-navy/35"
              />
              <Glyph name="sparkle" size={22} className="shrink-0 text-saffron transition-transform duration-500 group-focus-within:rotate-180 group-focus-within:scale-125" />
            </div>
          </label>

          {/* the two paths */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Door
              href="/ai#personal"
              tone="from-[#FFC43D] to-[#F5A63A]"
              icon={<BookIcon />}
              title="قصص مشهورة"
              hint={`بطلها ${hero}`}
            />
            <Door
              href="/ai#create"
              tone="from-[#8FE3F5] to-[#2F7BEA]"
              icon={<WandIcon />}
              title="قصة جديدة"
              hint={`تُكتب لـ${hero}`}
            />
          </div>
        </div>

        {/* ---------------- the tablet ---------------- */}
        <div className={cn("relative mx-auto w-full max-w-[44rem] transition-all duration-[1200ms] ease-[var(--ease-soft)]", seen ? "translate-y-0 opacity-100" : "translate-y-16 opacity-0")} style={{ perspective: "1600px" }}>
          {/* Zizou peeking over the tablet */}
          <div className="absolute -top-16 end-[6%] z-20 w-24 animate-[hover-float_3s_ease-in-out_infinite] sm:-top-24 sm:w-36">
            <Character id="zizou" decorative sizes="160px" className="!h-auto !w-full" />
          </div>

          <div className="relative rounded-[2.4rem] bg-[#1d1b2e] p-3 shadow-[0_50px_80px_-30px_rgb(0_0_0/0.7),inset_0_0_0_2px_rgb(255_255_255/0.08)] transition-transform duration-700 [transform:rotateY(-8deg)_rotateX(4deg)] hover:[transform:rotateY(0deg)_rotateX(0deg)] sm:p-4">
            {/* camera dot */}
            <span aria-hidden className="absolute end-1.5 top-1/2 size-2 -translate-y-1/2 rounded-full bg-white/20 sm:end-2" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.8rem] bg-navy-deep">
              {pages.map((p, k) => (
                <div key={p.scene} aria-hidden={k !== page} className={cn("absolute inset-0 transition-opacity duration-1000", k === page ? "opacity-100" : "opacity-0")}>
                  <Image src={`/assets/scenes/${p.scene}.webp`} alt="" fill sizes="(min-width: 1024px) 44rem, 92vw" className={cn("object-cover transition-transform ease-linear", k === page ? "scale-110 duration-[4200ms]" : "scale-100 duration-0")} />
                  <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />
                  {/* the friend in the scene, and the child's photo bubble */}
                  <div className={cn("absolute bottom-[18%] start-[8%] h-[58%] transition-all delay-300 duration-700 ease-[var(--ease-bounce)]", k === page ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0")}>
                    <Character id={p.friend} decorative sizes="300px" className="!h-full !w-auto drop-shadow-[0_10px_10px_rgb(0_0_0/0.4)]" />
                  </div>
                  <div className={cn("absolute bottom-[30%] end-[12%] grid size-[22%] place-items-center rounded-full border-4 border-white bg-[linear-gradient(135deg,#FFC43D,#F0563A)] font-display text-[clamp(1.5rem,5vw,3rem)] font-bold text-white shadow-[0_0_0_8px_rgb(255_255_255/0.2),0_16px_30px_rgb(0_0_0/0.4)] transition-all delay-500 duration-700 ease-[var(--ease-bounce)]", k === page ? "scale-100 opacity-100" : "scale-50 opacity-0")}>
                    {name.trim() ? name.trim()[0] : <CameraIcon big />}
                    <span className="absolute -bottom-3 rounded-full bg-white px-3 py-0.5 text-xs font-bold text-navy shadow sm:text-sm">{hero}</span>
                  </div>
                </div>
              ))}

              {/* status bar */}
              <div className="absolute inset-x-5 top-3 flex items-center justify-between text-[0.7rem] font-bold text-white/80">
                <span>9:41</span>
                <span className="rounded-full bg-white/20 px-3 py-0.5 backdrop-blur">
                  {page + 1} / {pages.length}
                </span>
                <span>●●●</span>
              </div>

              {/* the line, with the name in gold */}
              <p key={`${page}-${hero}`} className="absolute inset-x-[6%] bottom-[11%] animate-rise text-center font-display text-[clamp(1rem,2.4vw,1.6rem)] font-bold leading-snug text-white [text-shadow:0_2px_8px_rgb(0_0_0/0.6)]">
                {a}
                <span className="text-saffron">{b}</span>
                {c}
              </p>

              {/* controls */}
              <div className="absolute inset-x-5 bottom-3 flex items-center justify-between">
                <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "إيقاف" : "تشغيل"} className="grid size-9 place-items-center rounded-full bg-white text-navy shadow">
                  {playing ? <PauseIcon /> : <Glyph name="play" size={16} />}
                </button>
                <div className="flex gap-1.5">
                  {pages.map((_, k) => (
                    <button key={k} type="button" aria-label={`الصفحة ${k + 1}`} onClick={() => setPage(k)} className={cn("h-2 rounded-full transition-all", k === page ? "w-7 bg-saffron" : "w-2 bg-white/50")} />
                  ))}
                </div>
              </div>
            </div>
          </div>
          {/* reflection on the "table" */}
          <span aria-hidden className="mx-auto mt-4 block h-6 w-3/4 rounded-[50%] bg-black/30 blur-xl" />
        </div>
      </div>
    </section>
  );
}

function Door({ href, tone, icon, title, hint }: { href: string; tone: string; icon: React.ReactNode; title: string; hint: string }) {
  return (
    <Link href={href} className="group relative block overflow-hidden rounded-[1.8rem] bg-white/10 p-4 ring-2 ring-white/15 backdrop-blur-sm transition-all duration-500 ease-[var(--ease-bounce)] hover:-translate-y-1.5 hover:bg-white/15 hover:ring-white/40">
      <span aria-hidden className="absolute inset-0 -translate-x-full bg-[linear-gradient(100deg,transparent,rgb(255_255_255/0.25),transparent)] transition-transform duration-700 group-hover:translate-x-full" />
      <span className="flex items-center gap-3">
        <span className={cn("grid size-14 shrink-0 place-items-center rounded-2xl bg-linear-to-br text-white shadow-[0_6px_0_rgb(0_0_0/0.2)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110", tone)}>{icon}</span>
        <span className="min-w-0">
          <span className="block font-display text-xl font-bold text-cream">{title}</span>
          <span className="block truncate text-sm font-bold text-saffron">{hint}</span>
        </span>
        <Glyph name="forward" size={22} className="ms-auto shrink-0 text-cream transition-transform duration-300 group-hover:-translate-x-1.5" />
      </span>
    </Link>
  );
}

function CameraIcon({ big }: { big?: boolean }) {
  return (
    <svg aria-hidden width={big ? 40 : 26} height={big ? 40 : 26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
      <path d="M4 8h3l2-2.5h6L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}
function BookIcon() {
  return (
    <svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
      <path d="M4 5.5C6.5 4 9.5 4 12 5.5V19c-2.5-1.5-5.5-1.5-8 0zM20 5.5C17.5 4 14.5 4 12 5.5V19c2.5-1.5 5.5-1.5 8 0z" />
    </svg>
  );
}
function WandIcon() {
  return (
    <svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <path d="M4 20 15 9" />
      <path d="M17 3v4M15 5h4M20 10v3M18.5 11.5h3M10 3v2M9 4h2" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="5" width="4" height="14" rx="1.5" />
      <rect x="14" y="5" width="4" height="14" rx="1.5" />
    </svg>
  );
}
