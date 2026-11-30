"use client";

import Image from "next/image";
import { useRef, useState, type RefObject } from "react";
import { ZizouIcon } from "./ZizouIcon";
import { routes } from "./journey";
import type { ZizouMode } from "@/lib/zizou/types";
import "./LaunchPad.css";

const portals = {
  original: { icon: "imagination", note: "ابتكر عالمًا من خيالك" },
  adaptation: { icon: "story", note: "ادخل إحدى حكايات المكتبة" },
  film: { icon: "storyFilm", note: "حوّل حكايتك إلى مشاهد" },
} as const;

export function LaunchPad({ heading, onGreet, onChoose }: {
  heading: RefObject<HTMLHeadingElement | null>;
  onGreet: () => void;
  onChoose: (mode: ZizouMode, anchor: string) => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const destinations = useRef<HTMLElement>(null);

  function greet() {
    onGreet();
    if (revealed) return;
    setRevealed(true);
    requestAnimationFrame(() => destinations.current?.focus({ preventScroll: true }));
  }

  return (
    <section id="paths" className="zz-launch zz-width" aria-labelledby="zizou-title" data-revealed={revealed}>
      <header className="zz-launch-heading">
        <h1 id="zizou-title" ref={heading} tabIndex={-1}>عالم <span>زيزو</span></h1>
        <p>{revealed ? "إلى أين تريدنا أن ننطلق؟" : "مركبة زيزو هبطت عندك!"}</p>
      </header>
      <div className="zz-landing">
        <span className="zz-nebula zz-nebula-small" aria-hidden="true" />
        <span className="zz-nebula zz-nebula-large" aria-hidden="true" />
        <span className="zz-landing-pad" aria-hidden="true" />
        <button type="button" className="zz-ship-button" aria-label={revealed ? "استمع إلى زيزو مرة أخرى" : "اضغط على مركبة زيزو"} aria-expanded={revealed} aria-controls="zz-destinations" onClick={greet}>
          <span className="zz-ship" aria-hidden="true">
            <span className="zz-ship-thrust" />
            <span className="zz-canopy">
              <Image src="/assets/characters/zizou.webp" alt="" width={120} height={166} priority sizes="108px" />
            </span>
            <span className="zz-ship-rim">
              <span /><span /><span /><span /><span />
            </span>
            <span className="zz-ship-keel" />
          </span>
          <span className="zz-ship-label"><ZizouIcon name={revealed ? "volume" : "sparkle"} size={19} />{revealed ? "اسمع زيزو" : "اضغط على المركبة"}</span>
        </button>
      </div>
      <nav id="zz-destinations" ref={destinations} tabIndex={-1} hidden={!revealed} aria-label="وجهات الرحلة">
        <div className="zz-destination-grid">
          {routes.map((route) => {
            const portal = portals[route.mode];
            return (
              <a href={`#${route.anchor}`} key={route.mode} data-mode={route.mode} className="zz-destination" onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                onChoose(route.mode, route.anchor);
              }}>
                <span className="zz-portal-orbit"><ZizouIcon name={portal.icon} size={30} /></span>
                <span><strong>{route.label}</strong><small>{portal.note}</small></span>
                <ZizouIcon name="forward" size={18} />
              </a>
            );
          })}
        </div>
      </nav>
    </section>
  );
}
