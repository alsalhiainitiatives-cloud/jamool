"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type RefObject } from "react";
import { ZizouIcon } from "./ZizouIcon";
import { routes } from "./journey";
import type { ZizouMode } from "@/lib/zizou/types";
import "./LaunchPad.css";

const destinations = {
  original: { icon: "imagination", note: "ابتكر حكاية جديدة" },
  adaptation: { icon: "story", note: "كن بطل إحدى حكايات المكتبة" },
  film: { icon: "storyFilm", note: "حوّل خيالك إلى مشاهد" },
} as const;

export function LaunchPad({ heading, onGreet, onDepart, onArrive }: {
  heading: RefObject<HTMLHeadingElement | null>;
  onGreet: () => void;
  onDepart: (mode: ZizouMode, anchor: string) => void;
  onArrive: (mode: ZizouMode, anchor: string) => void;
}) {
  const [flight, setFlight] = useState<ZizouMode>();
  const timer = useRef<number>(null);

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  return (
    <section id="paths" className="zz-launch" aria-labelledby="zizou-title" data-flight={flight}>
      <span className="zz-space-globe zz-space-globe-blue" aria-hidden="true" />
      <span className="zz-space-globe zz-space-globe-gold" aria-hidden="true" />
      <div className="zz-launch-shell">
        <div className="zz-launch-cockpit" aria-hidden="true">
          <span className="zz-flight-ring" />
          <div className="zz-pilot-landing">
            <div className="zz-pilot-vessel">
              <div className="zz-pilot-glass"><Image src="/assets/characters/zizou.webp" alt="" width={230} height={318} priority sizes="(max-width: 680px) 130px, 200px" /></div>
              <div className="zz-pilot-wing" />
              <div className="zz-pilot-hull"><i /><i /><i /></div>
              <div className="zz-pilot-engine" />
            </div>
          </div>
        </div>
        <div className="zz-launch-copy">
          <h1 id="zizou-title" ref={heading} tabIndex={-1}>عالم <span>زيزو</span></h1>
          <div className="zz-launch-question">
            <p>إلى أين تريد أن ننطلق؟</p>
            <button type="button" className="zz-launch-listen" onClick={onGreet} aria-label="استمع إلى ترحيب زيزو"><ZizouIcon name="volume" size={22} /></button>
          </div>
        </div>
        <nav className="zz-launch-destinations" aria-label="وجهات الرحلة">
          {routes.map((route) => {
            const destination = destinations[route.mode];
            return (
              <a href={`#${route.anchor}`} key={route.mode} data-mode={route.mode} className="zz-mini-route" onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                if (timer.current !== null) return;
                onDepart(route.mode, route.anchor);
                setFlight(route.mode);
                const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 640;
                timer.current = window.setTimeout(() => onArrive(route.mode, route.anchor), delay);
              }}>
                <span className="zz-mini-vessel" aria-hidden="true"><span className="zz-mini-wing" /><span className="zz-mini-body"><ZizouIcon name={destination.icon} size={25} /></span><span className="zz-mini-engine" /></span>
                <strong>{route.label}</strong>
                <small>{destination.note}</small>
              </a>
            );
          })}
        </nav>
        <Link className="zz-launch-library" href="/stories"><ZizouIcon name="story" size={19} /> مكتبة جمّول للقصص</Link>
      </div>
      {flight && <div className="zz-space-warp" aria-hidden="true" />}
    </section>
  );
}
