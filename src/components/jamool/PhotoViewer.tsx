"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { LibraryItem } from "@/data/jamool-library";
import { cn } from "@/lib/cn";
import { Icon } from "./icons";
import { Celebration, RoundBtn, useReward, type RewardResult } from "./Reward";
import { Social } from "./Social";
import { UpNext } from "./UpNext";

/**
 * A picture album: one large picture drifting gently, arrows and a strip of
 * thumbnails, a slideshow, and a reward once every picture has been seen.
 */
export function PhotoViewer({ item }: { item: LibraryItem }) {
  const photos = item.photos ?? [];
  const reward = useReward();
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  const [show, setShow] = useState(false);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));
  const [done, setDone] = useState<RewardResult | null>(null);

  const go = (d: number) => setK((x) => (x + d + photos.length) % photos.length);

  useEffect(() => {
    setSeen((s) => (s.has(k) ? s : new Set(s).add(k)));
  }, [k]);

  useEffect(() => {
    if (!done && seen.size === photos.length && photos.length) setDone(reward(`photos:${item.id}`, 3));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen]);

  useEffect(() => {
    if (!show) return;
    const h = window.setInterval(() => go(1), 3500);
    return () => window.clearInterval(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(1);
      if (e.key === "ArrowRight") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#1d1a2b] pb-16">
      <div className="container-page grid gap-8 pt-5 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between">
            <RoundBtn label="عالم جمّول" href="/stories">
              <Icon name="home" />
            </RoundBtn>
            <div className="flex gap-3">
              <RoundBtn label={show ? "أوقف العرض" : "عرض تلقائي"} tone={show ? "brand" : "light"} onClick={() => setShow(!show)}>
                <Icon name={show ? "pause" : "slides"} />
              </RoundBtn>
              <RoundBtn label="ملء الشاشة" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen())}>
                <Icon name="full" />
              </RoundBtn>
            </div>
          </div>

          <div ref={box} className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem] bg-black shadow-[0_24px_60px_-20px_rgb(0_0_0/0.8)]">
            {photos.map((p, i) => (
              <div key={p.src} aria-hidden={i !== k} className={cn("absolute inset-0 transition-opacity duration-700", i === k ? "opacity-100" : "opacity-0")}>
                <Image src={p.src} alt={p.caption} fill priority={i === 0} sizes="(min-width: 1024px) 60rem, 100vw" className={cn("object-cover transition-transform ease-out", i === k ? "scale-110 duration-[6000ms]" : "scale-100 duration-0")} />
              </div>
            ))}
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-6 pb-5 pt-16 text-center text-2xl font-extrabold text-white sm:text-3xl">{photos[k]?.caption}</span>
            <div className="absolute inset-y-0 right-3 flex items-center">
              <RoundBtn label="السابقة" onClick={() => go(-1)} tone="dark" big>
                <Icon name="prev" size={30} />
              </RoundBtn>
            </div>
            <div className="absolute inset-y-0 left-3 flex items-center">
              <RoundBtn label="التالية" onClick={() => go(1)} tone="dark" big>
                <Icon name="next" size={30} />
              </RoundBtn>
            </div>
          </div>

          {/* thumbnails, with a tick for each one seen */}
          <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
            {photos.map((p, i) => (
              <button key={p.src} type="button" onClick={() => setK(i)} aria-label={p.caption} className={cn("relative h-20 w-32 shrink-0 overflow-hidden rounded-xl ring-4 transition-all", i === k ? "ring-[#F5A63A]" : "opacity-60 ring-transparent hover:opacity-100")}>
                <Image src={p.src} alt="" fill sizes="128px" className="object-cover" />
                {seen.has(i) ? (
                  <span className="absolute left-1 top-1 grid size-6 place-items-center rounded-full bg-[#5DAA3A] text-white">
                    <Icon name="check" size={14} />
                  </span>
                ) : null}
              </button>
            ))}
          </div>

          <h1 className="mt-5 text-3xl font-extrabold text-white">{item.title}</h1>

          {done ? (
            <div className="mt-6 w-[min(36rem,100%)] animate-pop overflow-hidden rounded-[1.75rem] bg-white">
              <Celebration
                hero={item.hero}
                result={done}
                actions={
                  <RoundBtn label="عالم جمّول" href="/stories" tone="brand" big>
                    <Icon name="home" size={30} />
                  </RoundBtn>
                }
              />
            </div>
          ) : null}

          <div className="mt-6">
            <Social id={item.id} dark />
          </div>
        </div>
        <aside aria-label="شاهد أيضًا">
          <UpNext current={item.id} dark />
        </aside>
      </div>
    </div>
  );
}
