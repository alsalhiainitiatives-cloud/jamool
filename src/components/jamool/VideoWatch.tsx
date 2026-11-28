"use client";

import { useEffect, useRef, useState } from "react";
import { Character } from "@/components/brand/Character";
import { library, type LibraryItem } from "@/data/jamool-library";
import { cn } from "@/lib/cn";
import { Icon } from "./icons";
import { Celebration, RoundBtn, useReward, type RewardResult } from "./Reward";
import { Social } from "./Social";
import { UpNext } from "./UpNext";

const clock = (s: number) => {
  if (!Number.isFinite(s)) return "٠:٠٠";
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m.toLocaleString("ar-EG")}:${r.toString().padStart(2, "0").replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d])}`;
};

/**
 * Watching a video, the YouTube Kids way: a big player with chunky
 * icon controls, likes and stickers under it, "up next" beside it, and a
 * reward when the video is watched to the end.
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

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#FFF8EC] pb-16">
      <div className="container-page grid gap-8 pt-5 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0">
          <div className="mb-4 flex items-center gap-3">
            <RoundBtn label="عالم جمّول" href="/stories">
              <Icon name="home" />
            </RoundBtn>
          </div>

          {/* the player */}
          <div ref={box} className={cn("group relative aspect-video overflow-hidden rounded-[1.75rem] bg-black shadow-[0_24px_50px_-20px_rgb(0_0_0/0.6)]", idle && "cursor-none")} onPointerMove={() => setIdle(false)}>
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

            {/* big centre button */}
            {!playing && !done ? (
              <button type="button" onClick={toggle} aria-label="تشغيل" className="absolute inset-0 grid place-items-center bg-black/15">
                <span className="grid size-24 animate-pop place-items-center rounded-full bg-[#F5A63A] text-white shadow-[0_8px_0_#B8650E] transition-transform hover:scale-110 sm:size-28">
                  <Icon name="play" size={48} />
                </span>
              </button>
            ) : null}

            {/* the bar */}
            <div className={cn("absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/70 to-transparent px-4 pb-4 pt-10 transition-opacity duration-300 sm:gap-4 sm:px-6", idle ? "opacity-0" : "opacity-100")}>
              <RoundBtn label={playing ? "إيقاف مؤقت" : "تشغيل"} onClick={toggle} tone="dark">
                <Icon name={playing ? "pause" : "play"} />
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
                className="kid-range h-3 min-w-0 flex-1 cursor-pointer"
                style={{ ["--p" as string]: `${dur ? (t / dur) * 100 : 0}%` }}
                dir="ltr"
              />
              <span className="hidden text-sm font-bold tabular-nums text-white sm:block" dir="ltr">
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

            {/* the end: a reward and what's next */}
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

          {/* title and reactions */}
          <div className="mt-5 flex items-center gap-4">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_30%,#FFE7BD,#F5A63A)]">
              <span className="absolute left-1/2 top-[6%] h-[270%] -translate-x-1/2">
                <Character id={item.hero} decorative sizes="140px" className="!h-full !w-auto" />
              </span>
            </span>
            <h1 className="text-2xl font-extrabold text-[#2a1d0c] sm:text-3xl">{item.title}</h1>
          </div>
          <div className="mt-5">
            <Social id={item.id} />
          </div>
        </div>

        <aside aria-label="شاهد بعد ذلك">
          <div className="mb-3 flex items-center gap-3 text-[#2a1d0c]">
            <Icon name="next" size={22} />
            <span className="text-xl font-extrabold">التالي</span>
          </div>
          <UpNext current={item.id} />
        </aside>
      </div>
    </div>
  );
}
