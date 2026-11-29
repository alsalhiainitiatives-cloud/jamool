"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export function HeroVideo({ className, cream = false, paused = false }: { className?: string; cream?: boolean; paused?: boolean }) {
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const path = cream ? "/assets/video/hero-friends-cream" : "/assets/video/hero-friends";
  const poster = `${path}-poster.webp`;

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setEnabled(!calm.matches);
      if (calm.matches) setPlaying(false);
    };
    update();
    calm.addEventListener("change", update);
    return () => calm.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (paused) element.pause();
    else void element.play().catch(() => {});
  }, [enabled, paused]);

  return (
    <div
      role="img"
      aria-label="جمّول يلوّح محاطًا بأصدقائه: مها وثعلوب ونور وزيزو"
      className={cn("relative aspect-[1280/756] bg-cover bg-center", className)}
      style={{ backgroundImage: `url(${poster})` }}
    >
      <link rel="preload" as="image" href={poster} fetchPriority="high" />
      {enabled && (
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
          className={cn("absolute inset-0 size-full object-cover transition-opacity duration-300", playing ? "opacity-100" : "opacity-0")}
        >
          <source src={`${path}.webm`} type="video/webm" />
          <source src={`${path}.mp4`} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
