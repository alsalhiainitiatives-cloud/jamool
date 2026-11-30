"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Character } from "@/components/brand/Character";
import { filters, library, type LibraryFilter, type LibraryItem } from "@/data/jamool-library";
import { libraryGuideEvent } from "@/data/world-guides";
import { cn } from "@/lib/cn";
import { inProgress, useReading } from "@/lib/reading";
import { Icon } from "./icons";
import { KidIcon } from "./KidIcons";
import { listPublishedBooks } from "@/lib/zizou/books";
import { VoiceMic } from "./VoiceMic";
import "./kid-tabs.css";

const kindIcon: Record<LibraryItem["kind"], LibraryFilter> = { story: "story", video: "video", audio: "audio", photos: "photos" };

/**
 * Jamool's world: stories, videos, read-aloud tales and pictures in one
 * friendly library. Big drawn icons filter the shelf, a search box finds
 * things by name, and videos, tales and pictures open in a player.
 */
export function JamoolWorld() {
  const [filter, setFilter] = useState<LibraryFilter>("all");
  const [query, setQuery] = useState("");
  const [community, setCommunity] = useState<LibraryItem[]>([]);
  useEffect(() => {
    let stale = false;
    listPublishedBooks().then((books) => {
      if (stale) return;
      setCommunity(books.map((book) => ({
        id: `community-${book.id}`, kind: "story", title: book.title, badge: `${book.pages.toLocaleString("ar-SA")} مشاهد`,
        hero: "zizou", href: `/stories/community/${book.id}`,
        thumb: book.cover ? { src: book.cover } : { from: "#f4e2ff", to: "#9b7ed1" },
      })));
    }).catch(() => { /* The existing library remains available during a submissions service outage. */ });
    return () => { stale = true; };
  }, []);

  const shown = useMemo(() => {
    const q = query.trim();
    return [...community, ...library].filter((it) => (filter === "all" || it.kind === filter) && (!q || it.title.includes(q)));
  }, [community, filter, query]);

  return (
    <div className="min-h-[calc(100svh-5rem)] pb-20">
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
          <VoiceMic onText={(t) => setQuery(t.replace(/[.،؟!]/g, ""))} label="ابحث بصوتك" className="mx-1 size-12 self-center bg-white shadow-sm sm:size-14" />
          <button type="submit" aria-label="بحث" className="grid w-16 shrink-0 place-items-center bg-[#F5A63A] text-white transition-colors hover:bg-[#E6922A] sm:w-24">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="M15.5 15.5L21 21" />
            </svg>
          </button>
        </form>
        <span className="hidden size-20 shrink-0 sm:block" aria-hidden />
      </div>

      <nav aria-label="أقسام عالم جمّول" className="container-page mt-6 sm:mt-8">
        <ul className="mx-auto grid max-w-[45rem] grid-cols-5 gap-1.5 sm:gap-6 lg:gap-10">
          {filters.map(({ id, label }) => {
            const on = id === filter;
            return (
              <li key={id}>
                <button
                  type="button"
                  data-on={on}
                  aria-pressed={on}
                  aria-label={label}
                  title={label}
                  onClick={() => {
                    setFilter(id);
                    window.dispatchEvent(new CustomEvent(libraryGuideEvent, { detail: id }));
                  }}
                  className="kid-tab group flex w-full flex-col items-center rounded-xl focus-visible:outline-[#a64c27]"
                >
                  <span className={cn(
                    "block aspect-square w-full max-w-[3.6rem] transition-transform duration-300 ease-[var(--ease-bounce)] group-hover:-translate-y-1 group-active:scale-90 motion-reduce:transform-none motion-reduce:transition-none sm:max-w-24",
                    on && "scale-110",
                  )}>
                    <KidIcon id={id} on={on} />
                  </span>
                  <span className={cn(
                    "mt-2 min-h-8 text-center text-xs font-bold leading-tight transition-all duration-300 motion-reduce:transition-none sm:text-lg",
                    on ? "text-[#a64425]" : "translate-y-1 text-ink-soft opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100",
                  )}>{label}</span>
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
                <Card item={it} />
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

    </div>
  );
}

/* ---------------------------------------------------------------- cards */

function Thumb({ item, className }: { item: LibraryItem; className?: string }) {
  if ("src" in item.thumb) {
    return (
      <div className={cn("relative overflow-hidden bg-[#F1ECE2]", className)}>
        <Image src={item.thumb.src} alt="" fill unoptimized={item.href.startsWith("/stories/community/")} sizes="(min-width: 1280px) 22rem, (min-width: 768px) 30vw, 46vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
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

function Card({ item }: { item: LibraryItem }) {
  const marks = useReading();
  const slug = item.kind === "story" ? item.href.split("/").pop()! : "";
  const mark = slug ? marks[slug] : undefined;
  const unfinished = inProgress(mark);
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
            <span className="grid size-[4.5rem] place-items-center rounded-full border-[4px] border-[#26213f] bg-[#FFD866] shadow-[0_5px_0_#26213f]">
              <Icon name="play" size={38} />
            </span>
          </span>
        ) : null}
        {/* an unfinished story keeps its bookmark and shows how far the child got */}
        {unfinished ? (
          <>
            <span aria-hidden className="absolute -top-1 left-5 w-9 drop-shadow-[0_3px_2px_rgb(0_0_0/0.3)]">
              <svg viewBox="0 0 40 70"><path d="M4 0 H36 V62 L20 50 L4 62z" fill="#F0563A" stroke="#26213f" strokeWidth="3" strokeLinejoin="round" /><path d="M20 16 l3 6 6.5 1 -4.7 4.6 1.1 6.4 -5.9 -3 -5.9 3 1.1 -6.4 -4.7 -4.6 6.5 -1z" fill="#FFC43D" stroke="#26213f" strokeWidth="2" strokeLinejoin="round" /></svg>
            </span>
            <span className="absolute inset-x-0 bottom-0 h-2.5 bg-black/25">
              <span className="absolute inset-y-0 right-0 bg-[#FFD866]" style={{ width: `${(mark!.page / mark!.total) * 100}%` }} />
            </span>
          </>
        ) : mark?.done ? (
          <span className="absolute bottom-2 right-2 grid size-10 place-items-center rounded-full border-[3px] border-[#26213f] bg-white">
            <Icon name="check" size={24} />
          </span>
        ) : null}
      </div>
      <p className="line-clamp-2 min-h-[3.4rem] px-4 py-3 text-base font-bold leading-snug text-ink sm:text-lg">{item.title}</p>
    </>
  );
  const cls = "kid-tab group block overflow-hidden rounded-[1.25rem] bg-white text-right shadow-[0_6px_18px_-8px_rgb(60_40_10/0.25)] ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_30px_-12px_rgb(60_40_10/0.35)] w-full";
  return (
    <Link href={item.href} className={cls}>
      {body}
    </Link>
  );
}
