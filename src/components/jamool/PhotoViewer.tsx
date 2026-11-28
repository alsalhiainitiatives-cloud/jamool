"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { LibraryItem } from "@/data/jamool-library";
import { cn } from "@/lib/cn";
import { Icon } from "./icons";
import { Celebration, RoundBtn, useReward, type RewardResult } from "./Reward";
import { Social } from "./Social";
import { ViewerLayout } from "./ViewerLayout";

/**
 * A picture album that fills the screen: the whole picture shown large over
 * a soft blurred copy of itself, a slow drift, big arrows, a strip of
 * thumbnails with a tick for each one seen, a slideshow, and a reward.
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

  const media = (
    <div ref={box} className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] bg-black shadow-[0_30px_70px_-24px_rgb(0_0_0/0.85)] sm:aspect-[16/10] lg:aspect-auto lg:h-[calc(var(--stage)-2rem)]">
      {photos.map((p, i) => (
        <div key={p.src} aria-hidden={i !== k} className={cn("absolute inset-0 transition-opacity duration-700", i === k ? "opacity-100" : "opacity-0")}>
          <Image src={p.src} alt="" fill sizes="40vw" className="scale-110 object-cover opacity-60 blur-2xl" />
          <Image src={p.src} alt={p.caption} fill priority={i === 0} sizes="(min-width: 1024px) 75vw, 100vw" className={cn("object-contain transition-transform ease-out", i === k ? "scale-[1.04] duration-[6000ms]" : "scale-100 duration-0")} />
        </div>
      ))}

      {/* top controls */}
      <div className="absolute inset-x-4 top-4 flex items-center justify-between">
        <RoundBtn label="عالم جمّول" href="/stories" tone="dark">
          <Icon name="home" />
        </RoundBtn>
        <div className="flex gap-3">
          <RoundBtn label={show ? "أوقف العرض" : "عرض تلقائي"} tone={show ? "brand" : "dark"} onClick={() => setShow(!show)}>
            <Icon name={show ? "pause" : "slides"} />
          </RoundBtn>
          <RoundBtn label="ملء الشاشة" tone="dark" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen())}>
            <Icon name="full" />
          </RoundBtn>
        </div>
      </div>

      {/* arrows */}
      <div className="absolute inset-y-0 right-4 flex items-center">
        <RoundBtn label="السابقة" onClick={() => go(-1)} tone="dark" big>
          <Icon name="prev" size={32} />
        </RoundBtn>
      </div>
      <div className="absolute inset-y-0 left-4 flex items-center">
        <RoundBtn label="التالية" onClick={() => go(1)} tone="brand" big>
          <Icon name="next" size={32} />
        </RoundBtn>
      </div>

      {/* caption + thumbnails */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 pb-4 pt-20 sm:px-6">
        <p className="mb-3 text-center text-2xl font-extrabold text-white sm:text-4xl">{photos[k]?.caption}</p>
        <div className="no-scrollbar flex justify-center gap-3 overflow-x-auto">
          {photos.map((p, i) => (
            <button key={p.src} type="button" onClick={() => setK(i)} aria-label={p.caption} className={cn("relative h-16 w-24 shrink-0 overflow-hidden rounded-xl ring-4 transition-all duration-300 sm:h-20 sm:w-32", i === k ? "scale-110 ring-[#F5A63A]" : "opacity-60 ring-white/20 hover:opacity-100")}>
              <Image src={p.src} alt="" fill sizes="128px" className="object-cover" />
              {seen.has(i) ? (
                <span className="absolute left-1 top-1 grid size-6 place-items-center rounded-full bg-[#5DAA3A] text-white">
                  <Icon name="check" size={14} />
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const below = (
    <>
      <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{item.title}</h1>
      <div className="mt-4">
        <Social id={item.id} dark />
      </div>
      {done ? (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-[min(36rem,100%)] animate-pop overflow-hidden rounded-[1.75rem] bg-white">
            <Celebration
              hero={item.hero}
              result={done}
              actions={
                <>
                  <RoundBtn label="إغلاق" onClick={() => setDone(null)} big>
                    <Icon name="close" size={28} />
                  </RoundBtn>
                  <RoundBtn label="عالم جمّول" href="/stories" tone="brand" big>
                    <Icon name="home" size={30} />
                  </RoundBtn>
                </>
              }
            />
          </div>
        </div>
      ) : null}
    </>
  );

  return <ViewerLayout current={item.id} media={media} below={below} dark className="bg-[#1d1a2b]" />;
}
