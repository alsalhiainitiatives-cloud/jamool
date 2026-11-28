"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { Character } from "@/components/brand/Character";
import { library, type LibraryItem } from "@/data/jamool-library";
import { cn } from "@/lib/cn";
import { Icon } from "./icons";
import { KidIcon } from "./KidIcons";

export function MiniThumb({ item, className }: { item: LibraryItem; className?: string }) {
  return (
    <span className={cn("relative block overflow-hidden", className)} style={"from" in item.thumb ? { background: `radial-gradient(110% 90% at 50% 10%, ${item.thumb.from} 0%, ${item.thumb.to} 100%)` } : undefined}>
      {"src" in item.thumb ? (
        <Image src={item.thumb.src} alt="" fill sizes="(min-width: 1024px) 20rem, 70vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
      ) : (
        <>
          <span aria-hidden className="absolute left-1/2 top-[62%] aspect-square w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/25" />
          <span className="absolute inset-x-0 bottom-0 top-[8%] flex justify-center transition-transform duration-500 group-hover:scale-105">
            <Character id={item.hero} decorative sizes="260px" className="!h-full !w-auto" />
          </span>
        </>
      )}
      <span dir="ltr" className="absolute bottom-2 left-2 rounded-md bg-black/75 px-2 py-0.5 text-sm font-bold text-white">
        {item.badge}
      </span>
    </span>
  );
}

/**
 * "Up next": big cards, three in view at a time. On wide screens a tall
 * rail beside the player, on phones a row under it; either way it snaps
 * card by card and can be dragged, swiped or stepped with the arrows.
 */
export function UpNext({ current, dark }: { current: string; dark?: boolean }) {
  const items = library.filter((it) => it.id !== current);
  const rail = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null);

  const step = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const card = el.querySelector("li");
    const vertical = el.scrollHeight > el.clientHeight + 4;
    const size = card ? (vertical ? card.getBoundingClientRect().height : card.getBoundingClientRect().width) + 16 : 300;
    // RTL rows scroll toward negative x
    el.scrollBy(vertical ? { top: dir * size, behavior: "smooth" } : { left: -dir * size, behavior: "smooth" });
  };

  const arrow = cn("grid size-12 place-items-center rounded-full transition-transform duration-300 ease-[var(--ease-bounce)] hover:scale-110 active:scale-90", dark ? "bg-white/15 text-white hover:bg-white/25" : "bg-white text-[#3a2a12] shadow-[0_4px_14px_-4px_rgb(0_0_0/0.25)]");

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-center justify-between">
        <span className={cn("flex items-center gap-2 text-2xl font-extrabold", dark ? "text-white" : "text-[#2a1d0c]")}>
          <span className="size-9">
            <KidIcon id="all" on />
          </span>
          التالي
        </span>
        <div className="flex gap-2">
          <button type="button" aria-label="السابق" onClick={() => step(-1)} className={arrow}>
            <span className="max-lg:hidden"><Icon name="prev" size={22} className="-rotate-90" /></span>
            <span className="lg:hidden"><Icon name="prev" size={22} /></span>
          </button>
          <button type="button" aria-label="التالي" onClick={() => step(1)} className={arrow}>
            <span className="max-lg:hidden"><Icon name="next" size={22} className="-rotate-90" /></span>
            <span className="lg:hidden"><Icon name="next" size={22} /></span>
          </button>
        </div>
      </div>

      <ul
        ref={rail}
        className="no-scrollbar flex min-h-0 flex-1 snap-x snap-mandatory gap-4 overflow-x-auto overscroll-contain pb-1 lg:flex-col lg:snap-y lg:overflow-x-hidden lg:overflow-y-auto"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || !rail.current) return;
          drag.current = { x: e.clientX, y: e.clientY, left: rail.current.scrollLeft, top: rail.current.scrollTop, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          const el = rail.current;
          if (!d || !el) return;
          const dx = e.clientX - d.x;
          const dy = e.clientY - d.y;
          if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true;
          el.style.scrollSnapType = "none";
          el.scrollLeft = d.left - dx;
          el.scrollTop = d.top - dy;
        }}
        onPointerUp={() => {
          if (rail.current) rail.current.style.scrollSnapType = "";
          window.setTimeout(() => (drag.current = null), 0);
        }}
        onPointerLeave={() => {
          if (rail.current) rail.current.style.scrollSnapType = "";
          drag.current = null;
        }}
        onClickCapture={(e) => {
          if (drag.current?.moved) e.preventDefault();
        }}
      >
        {items.map((it) => (
          <li key={it.id} className="w-[72vw] shrink-0 snap-start sm:w-[22rem] lg:h-[calc((var(--stage)-8.5rem)/3)] lg:w-full">
            <Link
              href={it.href}
              draggable={false}
              className={cn(
                "kid-tab group flex h-full flex-col overflow-hidden rounded-[1.5rem] transition-all duration-300 hover:-translate-y-1",
                dark ? "bg-white/10 hover:bg-white/15" : "bg-white shadow-[0_8px_22px_-12px_rgb(0_0_0/0.35)] ring-1 ring-black/5",
              )}
            >
              <MiniThumb item={it} className="aspect-[16/10] w-full shrink-0 lg:aspect-auto lg:min-h-0 lg:flex-1" />
              <span className="flex items-center gap-2 px-4 py-3">
                <span className="size-9 shrink-0">
                  <KidIcon id={it.kind} on />
                </span>
                <span className={cn("line-clamp-1 text-lg font-extrabold", dark ? "text-white" : "text-[#2a1d0c]")}>{it.title}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
