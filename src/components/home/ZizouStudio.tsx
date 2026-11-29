"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Character } from "@/components/brand/Character";
import { Glyph } from "@/components/ui/Glyph";
import { cn } from "@/lib/cn";
import { useInView } from "./fx";

const pages = [
  { img: "forest", line: "وقف البطل في الغابة السحرية…" },
  { img: "dragons", line: "والتقى بتنّين صغير ودود." },
  { img: "boat", line: "وأبحر تحت ضوء القمر." },
  { img: "cave", line: "حتى وجد كهف الكنوز!" },
];
const PAGE_MS = 4800;

/**
 * Zizou's world: "the story where you are the hero". A tablet plays a
 * short illustrated story, and cartoon buttons open the three formats:
 * original stories, adaptations and short films.
 */
export function ZizouStudio() {
  const [page, setPage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [preview, seen] = useInView<HTMLDivElement>("0px");

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPlaying(!preference.matches);
    const stop = () => {
      if (preference.matches) setPlaying(false);
    };
    preference.addEventListener("change", stop);
    return () => preference.removeEventListener("change", stop);
  }, []);

  useEffect(() => {
    if (!playing || !seen) return;
    const t = window.setTimeout(() => setPage((p) => (p + 1) % pages.length), PAGE_MS);
    return () => window.clearTimeout(t);
  }, [page, playing, seen]);

  return (
    <section id="zizou-studio" aria-label="عالم زيزو" className="relative overflow-hidden py-10 sm:py-14">
      <div className="container-page relative flex flex-col items-center">
        <h2 className="text-center text-[clamp(2rem,4.4vw,3.4rem)] font-bold leading-tight text-navy-deep">
          قصتك <span className="text-[#1a4fa6]">بطلها أنت</span>
        </h2>

        <div className="relative mt-6 flex w-full items-end justify-center gap-4 lg:gap-8">
          {/* Zizou presenting the tablet */}
          <div className="relative hidden shrink-0 lg:block">
            <span aria-hidden className="absolute bottom-0 left-1/2 h-6 w-40 -translate-x-1/2 rounded-[50%] bg-cyan-200/30 blur-xl" />
            <Character id="zizou" decorative sizes="300px" className="relative !h-[clamp(11rem,calc(var(--stage)-20rem),24rem)] !w-auto motion-safe:animate-[hover-float_3s_ease-in-out_infinite]" />
          </div>

          {/* the tablet */}
          <div ref={preview} className="relative w-full min-w-0 max-w-[30rem] sm:max-w-[clamp(25rem,calc((var(--stage)-23rem)*1.25),54rem)]">
            <div className="relative rounded-[2.2rem] bg-[linear-gradient(145deg,#2b2a3d,#121120)] p-2.5 shadow-[0_60px_90px_-35px_rgb(0_0_0/0.75),inset_0_0_0_1.5px_rgb(255_255_255/0.12)] sm:rounded-[2.8rem] sm:p-3.5">
              <span aria-hidden className="absolute start-1/2 top-1 size-1.5 -translate-x-1/2 rounded-full bg-white/25 sm:top-1.5" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1.7rem] bg-black sm:aspect-[5/4] sm:rounded-[2.1rem]">
                {pages.map((p, k) => (
                  <div key={p.img} aria-hidden={k !== page} className={cn("absolute inset-0 transition-opacity duration-[1200ms]", k === page ? "opacity-100" : "opacity-0")}>
                    <Image
                      src={`/assets/zizou-story/${p.img}.webp`}
                      alt=""
                      fill
                      priority={k === 0}
                      sizes="(min-width: 1024px) 54rem, 94vw"
                      className={cn("object-cover transition-transform ease-out", k === page ? "scale-[1.08] duration-[4800ms]" : "scale-100 duration-0")}
                    />
                  </div>
                ))}
                <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.65)_0%,transparent_38%),linear-gradient(to_bottom,rgb(0_0_0/0.3),transparent_20%)]" />

                <div aria-hidden="true" className="absolute inset-x-4 top-3 flex items-center justify-between sm:inset-x-6 sm:top-4">
                  <span className="grid size-9 place-items-center rounded-full bg-white/20 text-white backdrop-blur-md sm:size-11">
                    <Glyph name="back" size={18} />
                  </span>
                  <span className="rounded-full bg-white/20 px-4 py-1 font-display text-xs font-bold text-white backdrop-blur-md sm:text-sm">
                    {page + 1} / {pages.length}
                  </span>
                  <span className="grid size-9 place-items-center rounded-full bg-white/20 text-white backdrop-blur-md sm:size-11">
                    <Glyph name="volume" size={18} />
                  </span>
                </div>

                <p key={page} className="absolute inset-x-5 bottom-16 animate-rise font-display text-[clamp(.98rem,2.6vw,2rem)] font-bold leading-snug text-white [text-shadow:0_2px_10px_rgb(0_0_0/0.55)] sm:inset-x-8 sm:bottom-20">
                  {pages[page].line}
                </p>

                <div className="absolute inset-x-5 bottom-4 flex items-center justify-between sm:inset-x-8 sm:bottom-5">
                  <button
                    type="button"
                    onClick={() => setPlaying((current) => !current)}
                    aria-label={playing ? "إيقاف" : "تشغيل"}
                    className="grid size-11 place-items-center rounded-full bg-white text-navy shadow-lg transition-transform hover:scale-105"
                  >
                    {playing ? <Pause /> : <Glyph name="play" size={18} />}
                  </button>
                  <div className="flex" role="group" aria-label="مشاهد الحكاية">
                    {pages.map((scene, k) => (
                      <button
                        key={scene.img}
                        type="button"
                        aria-label={`الصفحة ${k + 1}`}
                        aria-current={k === page ? "step" : undefined}
                        onClick={() => {
                          setPlaying(false);
                          setPage(k);
                        }}
                        className="grid h-11 w-9 place-items-center rounded-lg focus-visible:outline-offset-0 sm:w-11"
                      >
                        <span aria-hidden="true" className={cn("h-2 rounded-full transition-all duration-500", k === page ? "w-8 bg-saffron" : "w-2 bg-white/65")} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* the three formats */}
        <div className="mt-8 flex flex-wrap justify-center gap-5 sm:gap-8">
          <ToonButton href="/ai#personal" label="أنت البطل" face="#FFC43D" deep="#C98A12" icon={<CrownBook />} tilt="-rotate-2" />
          <ToonButton href="/ai#create" label="قصة من خيالك" face="#7FD3FF" deep="#2F7BEA" icon={<MagicWand />} tilt="rotate-2" />
          <ToonButton href="/ai#film" label="فيلمك القصصي" face="#D9CCFF" deep="#875ED2" icon={<Glyph name="play" size={27} className="text-navy" />} tilt="-rotate-1" />
        </div>
      </div>
    </section>
  );
}

function ToonButton({ href, label, face, deep, icon, tilt }: { href: string; label: string; face: string; deep: string; icon: React.ReactNode; tilt: string }) {
  return (
    <Link
      href={href}
      className={cn("group relative inline-flex items-center gap-3 rounded-[2rem] border-[3px] border-navy-deep py-2.5 pe-7 ps-2.5 transition-transform duration-300 ease-[var(--ease-bounce)] hover:-translate-y-1.5 hover:rotate-0 active:translate-y-1", tilt)}
      style={{ background: face, boxShadow: `0 7px 0 ${deep}, 0 7px 0 3px #151d45, 0 22px 30px -12px rgb(0 0 0 / 0.55)` }}
    >
      <span className="grid size-16 shrink-0 place-items-center rounded-full border-[3px] border-navy-deep bg-white transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:rotate-[-12deg] group-hover:scale-110">{icon}</span>
      <span className="font-display text-xl font-extrabold text-navy-deep sm:text-2xl">{label}</span>
      <span aria-hidden className="absolute start-6 top-1.5 h-2.5 w-10 rounded-full bg-white/60" />
    </Link>
  );
}

const CrownBook = () => (
  <svg aria-hidden width="38" height="38" viewBox="0 0 48 48">
    <path d="M8 16c5-3 11-3 16 0v24c-5-3-11-3-16 0z" fill="#FFC43D" stroke="#151d45" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M40 16c-5-3-11-3-16 0v24c5-3 11-3 16 0z" fill="#F0563A" stroke="#151d45" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M15 12l3-6 6 5 6-5 3 6z" fill="#FFC43D" stroke="#151d45" strokeWidth="2.5" strokeLinejoin="round" />
  </svg>
);
const MagicWand = () => (
  <svg aria-hidden width="38" height="38" viewBox="0 0 48 48">
    <rect x="6" y="28" width="30" height="7" rx="3.5" transform="rotate(-40 21 31.5)" fill="#8D6BE8" stroke="#151d45" strokeWidth="2.5" />
    <path d="M34 4l2.6 5.4 6 .8-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6-4.3-4.2 6-.8z" fill="#FFC43D" stroke="#151d45" strokeWidth="2.5" strokeLinejoin="round" />
    <circle cx="10" cy="12" r="2.5" fill="#7FD3FF" />
    <circle cx="42" cy="30" r="2" fill="#F0563A" />
  </svg>
);
const Pause = () => (
  <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="5" width="4" height="14" rx="1.5" />
    <rect x="14" y="5" width="4" height="14" rx="1.5" />
  </svg>
);
