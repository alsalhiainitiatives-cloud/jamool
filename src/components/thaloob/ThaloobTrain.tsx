"use client";

/* eslint-disable @next/next/no-img-element -- layered train sprites at fixed proportions */
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";

type Car = { id: "games" | "creative" | "culture"; title: string; phrase: string; href: string; img: string; w: number; h: number; tint: string };

/** The three carriages, in order behind the engine. Titles and links are editable here. */
const cars: Car[] = [
  { id: "games", title: "عالم الألعاب", phrase: "العب واكتشف", href: "/games", img: "/assets/thaloob/train/car-games.webp", w: 756, h: 492, tint: "#2FC4C8" },
  { id: "creative", title: "المسابقات الإبداعية", phrase: "أطلق موهبتك", href: "/competitions#creative", img: "/assets/thaloob/train/car-creative.webp", w: 738, h: 516, tint: "#FF7A6B" },
  { id: "culture", title: "المسابقات الثقافية والوطنية", phrase: "تحدَّ معرفتك", href: "/competitions#culture", img: "/assets/thaloob/train/car-culture.webp", w: 736, h: 525, tint: "#8A5CE0" },
];
const ENGINE = { img: "/assets/thaloob/train/engine.webp", w: 791, h: 510 };

/**
 * Thaloob's World: a toy train with three carriages chugging slowly along
 * the rails, Thaloob at the controls. Pointing at (or focusing) a carriage
 * stops the train so it can be chosen; on touch the first tap stops it and
 * shows «اركب», the second tap enters. The station signs under the rails are
 * a calm, always-available way in. With reduced motion the train waits at
 * the station.
 */
export function ThaloobTrain() {
  const router = useRouter();
  const [hold, setHold] = useState<Car["id"] | null>(null);
  const [leaving, setLeaving] = useState<Car | null>(null);
  const touch = useRef(false);
  const train = useRef<HTMLDivElement>(null);

  useEffect(() => {
    cars.forEach((c) => router.prefetch(c.href.split("#")[0]));
  }, [router]);

  const go = (c: Car) => {
    if (leaving) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return router.push(c.href);
    setHold(c.id);
    setLeaving(c);
    // the whistle blows and the train pulls away with the child aboard
    const t = train.current;
    if (t) {
      const now = getComputedStyle(t).transform;
      t.style.animation = "none";
      t.style.transform = now === "none" ? "" : now;
      void t.offsetWidth;
      t.classList.add("is-departing");
      t.style.transition = "transform 1.1s cubic-bezier(.55,0,.85,.4)";
      t.style.transform = "translateX(calc(-100% - 12vw))";
    }
    window.setTimeout(() => router.push(c.href), 1000);
  };
  const tapCar = (c: Car) => {
    if (touch.current && hold !== c.id) return setHold(c.id);
    go(c);
  };

  return (
    <div className={cn("tr-stage relative isolate min-h-[calc(100svh-4.5rem)] overflow-hidden", hold && "is-held", leaving && `is-leaving fx-${leaving.id}`)} onPointerDown={(e) => (touch.current = e.pointerType !== "mouse")}>
      {/* sky, hills and rails */}
      <div className="tr-sky" aria-hidden>
        <img src="/assets/thaloob/train/bg.webp" alt="" className="tr-bg" />
      </div>

      <header className="relative z-10 mx-auto pt-6 text-center sm:pt-9">
        <h1 className="tr-title font-display text-5xl font-extrabold sm:text-7xl">عالم ثعلوب</h1>
        <p className="tr-sub mt-1 font-display text-xl font-extrabold sm:text-2xl">اركب قطار ثعلوب واختر محطتك!</p>
      </header>

      <div className="tr-line" aria-hidden />
      <div className="tr-track" onMouseLeave={() => !touch.current && !leaving && setHold(null)}>
        <div ref={train} className="tr-train" style={{ ["--engine" as string]: ENGINE.w / ENGINE.h } as CSSProperties}>
          {/* engine with Thaloob in the cab (he shows through the cab window) */}
          <div className="tr-unit tr-engine" style={{ aspectRatio: `${ENGINE.w} / ${ENGINE.h}` }} aria-hidden>
            <span className="tr-cab">
              <img src="/assets/characters/thaloob.webp" alt="" className="tr-driver" />
            </span>
            <img src={ENGINE.img} alt="" className="tr-body" />
            <span className="tr-steam">
              <span />
              <span />
              <span />
            </span>
          </div>
          {cars.map((c, k) => (
            <a
              key={c.id}
              href={c.href}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey) return;
                e.preventDefault();
                tapCar(c);
              }}
              onMouseEnter={() => !touch.current && !leaving && setHold(c.id)}
              onFocus={() => !touch.current && !leaving && setHold(c.id)}
              aria-label={`${c.title}: ${c.phrase}`}
              className={cn("tr-unit tr-car", hold === c.id && "is-on", leaving?.id === c.id && "is-chosen")}
              style={{ aspectRatio: `${c.w} / ${c.h}`, ["--tint" as string]: c.tint, ["--k" as string]: k } as CSSProperties}
            >
              <span className="tr-coupler" aria-hidden />
              <img src={c.img} alt="" className="tr-body" draggable={false} />
              <span className="tr-plate">{c.title}</span>
              <span className="tr-ask" aria-hidden>
                <span>{c.phrase}</span>
                <b>اركب</b>
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* station signs: a calm way in that never moves */}
      <nav className="tr-stations" aria-label="محطات عالم ثعلوب">
        {cars.map((c) => (
          <a key={c.id} href={c.href} onClick={(e) => { e.preventDefault(); go(c); }} onMouseEnter={() => !leaving && setHold(c.id)} onMouseLeave={() => !leaving && setHold(null)} className={cn("tr-sign", hold === c.id && "is-on")} style={{ ["--tint" as string]: c.tint } as CSSProperties}>
            <span className="tr-sign-post" aria-hidden />
            {c.title}
          </a>
        ))}
      </nav>

    </div>
  );
}
