"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Character } from "@/components/brand/Character";
import { filters, library, type LibraryFilter, type LibraryItem } from "@/data/jamool-library";
import { cn } from "@/lib/cn";
import { KidIcon } from "./KidIcons";

const kindIcon: Record<LibraryItem["kind"], LibraryFilter> = { story: "story", video: "video", audio: "audio", photos: "photos" };

/**
 * Jamool's world: stories, videos, read-aloud tales and pictures in one
 * friendly library. Big drawn icons filter the shelf, a search box finds
 * things by name, and videos, tales and pictures open in a player.
 */
export function JamoolWorld() {
  const [filter, setFilter] = useState<LibraryFilter>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<LibraryItem | null>(null);

  const shown = useMemo(() => {
    const q = query.trim();
    return library.filter((it) => (filter === "all" || it.kind === filter) && (!q || it.title.includes(q)));
  }, [filter, query]);

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#FFF8EC] pb-20">
      {/* search + Jamool */}
      <div className="container-page flex items-center gap-4 pt-6 sm:gap-6 sm:pt-8">
        <span className="relative size-14 shrink-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_30%,#FFE7BD,#F5A63A)] ring-4 ring-white shadow-[0_6px_18px_-6px_rgb(184_101_14/0.6)] sm:size-20">
          <span className="absolute left-1/2 top-[6%] h-[270%] -translate-x-1/2">
            <Character id="jamool" decorative sizes="200px" className="!h-full !w-auto" />
          </span>
        </span>
        <form role="search" onSubmit={(e) => e.preventDefault()} className="mx-auto flex h-14 w-full max-w-3xl overflow-hidden rounded-full bg-[#F1ECE2] shadow-[inset_0_2px_6px_rgb(0_0_0/0.06)] sm:h-16">
          <label htmlFor="jamool-search" className="sr-only">ابحث في عالم جمّول</label>
          <input
            id="jamool-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في عالم جمّول"
            className="min-w-0 flex-1 bg-transparent px-6 text-lg font-medium text-ink outline-none placeholder:text-ink/40 sm:text-xl"
          />
          <button type="submit" aria-label="بحث" className="grid w-16 shrink-0 place-items-center bg-[#F5A63A] text-white transition-colors hover:bg-[#E6922A] sm:w-24">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="M15.5 15.5L21 21" />
            </svg>
          </button>
        </form>
        <span className="hidden size-20 shrink-0 sm:block" aria-hidden />
      </div>

      {/* drawn filter icons */}
      <nav aria-label="أقسام عالم جمّول" className="container-page mt-6 sm:mt-8">
        <ul className="flex items-start justify-center gap-3 sm:gap-10">
          {filters.map((f) => {
            const on = f.id === filter;
            return (
              <li key={f.id}>
                <button
                  type="button"
                  data-on={on}
                  aria-pressed={on}
                  aria-label={f.label}
                  title={f.label}
                  onClick={() => setFilter(f.id)}
                  className="kid-tab group flex w-[3.9rem] flex-col items-center outline-none sm:w-28"
                >
                  <span className={cn("block size-[3.6rem] transition-transform duration-300 ease-[var(--ease-bounce)] group-hover:-translate-y-1 group-active:scale-90 sm:size-24", on && "scale-110")}>
                    <KidIcon id={f.id} on={on} />
                  </span>
                  <span className={cn("mt-2 whitespace-nowrap text-sm font-bold transition-all duration-300 sm:text-xl", on ? "text-[#E0562A] opacity-100" : "translate-y-1 text-ink/50 opacity-0 group-hover:translate-y-0 group-hover:opacity-100")}>{f.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* the shelf */}
      <div className="container-page mt-8 sm:mt-10">
        {shown.length ? (
          <ul key={filter + query} className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
            {shown.map((it, k) => (
              <li key={it.id} className="animate-rise" style={{ animationDelay: `${Math.min(k, 10) * 50}ms` }}>
                <Card item={it} onOpen={() => setOpen(it)} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center py-16 text-center">
            <Character id="jamool" decorative sizes="200px" className="!h-48 !w-auto animate-[hover-float_3s_ease-in-out_infinite]" />
            <p className="mt-4 text-2xl font-bold text-ink">لم نجد شيئًا بهذا الاسم</p>
            <button type="button" onClick={() => { setQuery(""); setFilter("all"); }} className="mt-4 rounded-full bg-[#F5A63A] px-6 py-2.5 text-lg font-bold text-white">
              اعرض كل شيء
            </button>
          </div>
        )}
      </div>

      {open ? <Player item={open} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}

/* ---------------------------------------------------------------- cards */

function Thumb({ item, className }: { item: LibraryItem; className?: string }) {
  if ("src" in item.thumb) {
    return (
      <div className={cn("relative overflow-hidden bg-[#F1ECE2]", className)}>
        <Image src={item.thumb.src} alt="" fill sizes="(min-width: 1280px) 22rem, (min-width: 768px) 30vw, 46vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
      </div>
    );
  }
  return (
    <div className={cn("relative overflow-hidden", className)} style={{ background: `radial-gradient(110% 90% at 50% 10%, ${item.thumb.from} 0%, ${item.thumb.to} 100%)` }}>
      <span aria-hidden className="absolute left-1/2 top-[62%] aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/25" />
      <div className="absolute inset-x-0 bottom-0 top-[8%] flex justify-center transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-105">
        <Character id={item.hero} decorative sizes="240px" className="!h-full !w-auto drop-shadow-[0_8px_10px_rgb(0_0_0/0.2)]" />
      </div>
    </div>
  );
}

function Card({ item, onOpen }: { item: LibraryItem; onOpen: () => void }) {
  const body = (
    <>
      <div className="relative">
        <Thumb item={item} className="aspect-[16/10] rounded-t-[1.25rem]" />
        <span dir="ltr" className="absolute bottom-2 left-2 rounded-md bg-black/75 px-2 py-0.5 text-sm font-bold text-white">{item.badge}</span>
        <span className="absolute right-2 top-2 grid size-11 place-items-center rounded-full bg-white/95 p-1.5 shadow-md transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110">
          <span className="block size-full">
            <KidIcon id={kindIcon[item.kind]} on />
          </span>
        </span>
        {item.kind === "video" || item.kind === "audio" ? (
          <span aria-hidden className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <span className="grid size-16 place-items-center rounded-full bg-white/95 text-[#E0562A] shadow-xl">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M17 4.5v15L5.5 12z" /></svg>
            </span>
          </span>
        ) : null}
      </div>
      <p className="line-clamp-2 min-h-[3.4rem] px-4 py-3 text-base font-bold leading-snug text-ink sm:text-lg">{item.title}</p>
    </>
  );
  const cls = "kid-tab group block overflow-hidden rounded-[1.25rem] bg-white text-right shadow-[0_6px_18px_-8px_rgb(60_40_10/0.25)] ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_30px_-12px_rgb(60_40_10/0.35)] w-full";
  return item.href ? (
    <Link href={item.href} className={cls}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onOpen} className={cls}>
      {body}
    </button>
  );
}

/* --------------------------------------------------------------- player */

function Player({ item, onClose }: { item: LibraryItem; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(64rem,94vw)] overflow-visible bg-transparent p-0 backdrop:bg-[#2a1a06]/75 backdrop:backdrop-blur-sm"
      aria-label={item.title}
    >
      <div className="relative animate-pop overflow-hidden rounded-[1.75rem] bg-white shadow-2xl">
        <button type="button" onClick={onClose} aria-label="إغلاق" className="absolute left-3 top-3 z-10 grid size-11 place-items-center rounded-full bg-white/90 text-ink shadow-lg transition-transform hover:scale-110">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        {item.kind === "video" && item.video ? (
          <video className="aspect-video w-full bg-black" controls autoPlay playsInline poster={item.video.poster}>
            <source src={item.video.webm} type="video/webm" />
            <source src={item.video.mp4} type="video/mp4" />
          </video>
        ) : null}
        {item.kind === "audio" && item.pages ? <AudioTale item={item} /> : null}
        {item.kind === "photos" && item.photos ? <Album photos={item.photos} /> : null}
        <p className="px-6 py-4 text-xl font-bold text-ink">{item.title}</p>
      </div>
    </dialog>
  );
}

function AudioTale({ item }: { item: LibraryItem }) {
  const pages = item.pages!;
  const [page, setPage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const pick = () => setVoice(speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("ar")) ?? null);
    pick();
    speechSynthesis.addEventListener("voiceschanged", pick);
    return () => {
      speechSynthesis.removeEventListener("voiceschanged", pick);
      speechSynthesis.cancel();
    };
  }, []);

  // Read the current page; when it ends, move on. Without a voice, turn pages on a timer.
  useEffect(() => {
    if (!playing) return;
    const next = () => (page < pages.length - 1 ? setPage(page + 1) : setPlaying(false));
    if (voice) {
      const u = new SpeechSynthesisUtterance(pages[page]);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 0.85;
      u.onend = next;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
      return () => {
        u.onend = null;
        speechSynthesis.cancel();
      };
    }
    const t = window.setTimeout(next, 4500);
    return () => window.clearTimeout(t);
  }, [playing, page, pages, voice]);

  const bg = "from" in item.thumb ? `radial-gradient(110% 90% at 50% 10%, ${item.thumb.from} 0%, ${item.thumb.to} 100%)` : "#F5A63A";
  return (
    <div className="relative grid gap-6 p-6 pt-14 sm:grid-cols-[16rem_1fr] sm:items-center sm:p-10" style={{ background: bg }}>
      <div className="relative mx-auto h-56 sm:h-72">
        <Character id={item.hero} decorative sizes="300px" className={cn("!h-full !w-auto drop-shadow-[0_14px_16px_rgb(0_0_0/0.25)]", playing && "animate-[hover-float_2.4s_ease-in-out_infinite]")} />
      </div>
      <div className="rounded-[1.5rem] bg-white/90 p-6 shadow-lg backdrop-blur">
        <p key={page} className="min-h-[7.5rem] animate-rise text-xl font-bold leading-loose text-ink sm:text-2xl">{pages[page]}</p>
        <div className="mt-5 flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              if (!playing && page === pages.length - 1) setPage(0);
              setPlaying(!playing);
            }}
            aria-label={playing ? "إيقاف" : "استمع"}
            className="grid size-16 shrink-0 place-items-center rounded-full bg-[#F5A63A] text-white shadow-[0_6px_0_#B8650E] transition-transform active:translate-y-1"
          >
            {playing ? (
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.5" /><rect x="14" y="5" width="4" height="14" rx="1.5" /></svg>
            ) : (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M17 4.5v15L5.5 12z" /></svg>
            )}
          </button>
          <span aria-hidden className="flex h-10 items-end gap-1">
            {[0, 1, 2, 3, 4, 5, 6].map((b) => (
              <span key={b} className="w-1.5 origin-bottom rounded-full bg-[#F5A63A]" style={{ height: "100%", transform: "scaleY(0.3)", animation: playing ? `eq 0.9s ease-in-out ${b * 0.12}s infinite` : "none" }} />
            ))}
          </span>
          <div className="ms-auto flex gap-1.5">
            {pages.map((_, k) => (
              <button key={k} type="button" aria-label={`الصفحة ${k + 1}`} onClick={() => setPage(k)} className={cn("h-2.5 rounded-full transition-all", k === page ? "w-7 bg-[#F5A63A]" : "w-2.5 bg-ink/20")} />
            ))}
          </div>
        </div>
        {!voice ? <p className="mt-3 text-sm text-ink/50">لا يتوفر صوت عربي في هذا الجهاز، فستتقلب الصفحات وحدها.</p> : null}
      </div>
    </div>
  );
}

function Album({ photos }: { photos: { src: string; caption: string }[] }) {
  const [k, setK] = useState(0);
  const go = (d: number) => setK((x) => (x + d + photos.length) % photos.length);
  return (
    <div className="bg-[#1d1a2b]">
      <div className="relative aspect-[16/10] w-full">
        {photos.map((p, i) => (
          <Image key={p.src} src={p.src} alt={p.caption} fill sizes="64rem" className={cn("object-contain transition-opacity duration-500", i === k ? "opacity-100" : "opacity-0")} />
        ))}
        <span className="absolute bottom-3 right-1/2 translate-x-1/2 rounded-full bg-black/60 px-4 py-1 text-lg font-bold text-white">{photos[k].caption}</span>
        {photos.length > 1 ? (
          <>
            <button type="button" aria-label="السابقة" onClick={() => go(-1)} className="absolute right-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-lg transition-transform hover:scale-110">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7-7 7" /></svg>
            </button>
            <button type="button" aria-label="التالية" onClick={() => go(1)} className="absolute left-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-lg transition-transform hover:scale-110">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
          </>
        ) : null}
      </div>
      <div className="flex justify-center gap-2 bg-white p-3">
        {photos.map((p, i) => (
          <button key={p.src} type="button" onClick={() => setK(i)} aria-label={p.caption} className={cn("relative h-14 w-20 overflow-hidden rounded-lg ring-2 transition-all", i === k ? "ring-[#F5A63A]" : "opacity-60 ring-transparent hover:opacity-100")}>
            <Image src={p.src} alt="" fill sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
