"use client";

import { useEffect, useRef, useState } from "react";
import { Character } from "@/components/brand/Character";
import { library, type LibraryItem } from "@/data/jamool-library";
import { cn } from "@/lib/cn";
import { Icon } from "./icons";
import { Celebration, RoundBtn, useReward, type RewardResult } from "./Reward";
import { Social } from "./Social";
import { ViewerLayout } from "./ViewerLayout";

const digits = (s: string) => s.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);
const clock = (s: number) => (Number.isFinite(s) ? digits(`${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`) : "٠:٠٠");

/**
 * Watching a video, the YouTube Kids way: the player fills the screen's
 * height, chunky icon controls fade away while it plays, "up next" stands
 * beside it, and a reward waits at the end.
 */
export function VideoWatch({ item }: { item: LibraryItem }) {
  const v = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const reward = useReward();
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const [idle, setIdle] = useState(false);
  const [done, setDone] = useState<RewardResult | null>(null);
  const next = library.find((it) => it.id !== item.id && it.kind !== "photos")!;

  useEffect(() => {
    if (!playing) return setIdle(false);
    const h = window.setTimeout(() => setIdle(true), 2500);
    return () => window.clearTimeout(h);
  }, [playing, t]);

  const toggle = () => {
    const el = v.current;
    if (!el) return;
    if (el.paused) {
      setDone(null);
      void el.play();
    } else el.pause();
  };

  const width = "lg:w-[min(100%,calc((var(--stage)-2rem)*16/9))]";

  const media = (
    <div
      ref={box}
      className={cn("group relative mx-auto aspect-video w-full overflow-hidden rounded-[1.75rem] bg-black shadow-[0_30px_60px_-24px_rgb(0_0_0/0.6)]", width, idle && "cursor-none")}
      onPointerMove={() => setIdle(false)}
    >
      <video
        ref={v}
        className="size-full"
        poster={item.video?.poster}
        playsInline
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
        onEnded={() => {
          setPlaying(false);
          setDone(reward(`watch:${item.id}`, 3));
        }}
      >
        {item.video ? (
          <>
            <source src={item.video.webm} type="video/webm" />
            <source src={item.video.mp4} type="video/mp4" />
          </>
        ) : null}
      </video>

      <div className={cn("absolute right-4 top-4 transition-opacity duration-300", idle ? "opacity-0" : "opacity-100")}>
        <RoundBtn label="عالم جمّول" href="/stories" tone="dark">
          <Icon name="home" />
        </RoundBtn>
      </div>

      {!playing && !done ? (
        <button type="button" onClick={toggle} aria-label="تشغيل" className="absolute inset-0 grid place-items-center bg-black/15">
          <span className="grid size-28 animate-pop place-items-center rounded-full bg-[#F5A63A] text-white shadow-[0_8px_0_#B8650E] transition-transform hover:scale-110 sm:size-36">
            <Icon name="play" size={64} />
          </span>
        </button>
      ) : null}

      <div className={cn("absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/75 to-transparent px-4 pb-4 pt-14 transition-opacity duration-300 sm:gap-4 sm:px-6 sm:pb-5", idle ? "opacity-0" : "opacity-100")}>
        <RoundBtn label={playing ? "إيقاف مؤقت" : "تشغيل"} onClick={toggle} tone="dark" big>
          <Icon name={playing ? "pause" : "play"} size={32} />
        </RoundBtn>
        <input
          type="range"
          aria-label="الموضع"
          min={0}
          max={dur || 1}
          step={0.1}
          value={t}
          onChange={(e) => {
            if (v.current) v.current.currentTime = +e.target.value;
          }}
          className="kid-range h-4 min-w-0 flex-1 cursor-pointer"
          style={{ ["--p" as string]: `${dur ? (t / dur) * 100 : 0}%` }}
          dir="ltr"
        />
        <span className="hidden text-lg font-bold tabular-nums text-white sm:block" dir="ltr">
          {clock(t)} / {clock(dur)}
        </span>
        <RoundBtn
          label={muted ? "تشغيل الصوت" : "كتم الصوت"}
          tone="dark"
          onClick={() => {
            if (v.current) v.current.muted = !muted;
            setMuted(!muted);
          }}
        >
          <Icon name={muted ? "mute" : "speaker"} />
        </RoundBtn>
        <RoundBtn label="ملء الشاشة" tone="dark" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen())}>
          <Icon name="full" />
        </RoundBtn>
      </div>
    </div>
  );

  const below = (
    <div className={cn("mx-auto", width)}>
      <div className="flex items-center gap-4">
        <span className="relative size-16 shrink-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_30%,#FFE7BD,#F5A63A)]">
          <span className="absolute left-1/2 top-[6%] h-[270%] -translate-x-1/2">
            <Character id={item.hero} decorative sizes="160px" className="!h-full !w-auto" />
          </span>
        </span>
        <h1 className="text-3xl font-extrabold text-[#2a1d0c] sm:text-4xl">{item.title}</h1>
      </div>
      <div className="mt-4">
        <Social id={item.id} />
      </div>
      {done ? (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#2a1a06]/80 p-4 backdrop-blur-sm">
          <div className="w-[min(36rem,100%)] animate-pop overflow-hidden rounded-[1.75rem] bg-white">
            <Celebration
              hero={item.hero}
              result={done}
              actions={
                <>
                  <RoundBtn label="إغلاق" onClick={() => setDone(null)} big>
                    <Icon name="close" size={28} />
                  </RoundBtn>
                  <RoundBtn label="شاهد مرة أخرى" onClick={toggle} big>
                    <Icon name="replay" size={30} />
                  </RoundBtn>
                  <RoundBtn label={`التالي: ${next.title}`} href={next.href} tone="brand" big>
                    <Icon name="next" size={30} />
                  </RoundBtn>
                </>
              }
            />
          </div>
        </div>
      ) : null}
    </div>
  );

  return <ViewerLayout current={item.id} media={media} below={below} className="bg-[#FFF8EC]" />;
}
