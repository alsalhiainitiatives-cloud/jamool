"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { cn } from "@/lib/cn";

type Door = {
  id: "games" | "creative" | "culture";
  title: string;
  phrase: string;
  href: string;
  accent: string;
  glow: string;
};

/** RTL order: the first entry sits on the right. Titles, phrases and links are editable here. */
const doors: Door[] = [
  { id: "games", title: "عالم الألعاب", phrase: "العب واكتشف", href: "/games", accent: "#5FE0E0", glow: "rgb(66 185 186 / 0.55)" },
  { id: "creative", title: "المسابقات الإبداعية", phrase: "أطلق موهبتك", href: "/competitions#creative", accent: "#FFB089", glow: "rgb(239 120 110 / 0.5)" },
  { id: "culture", title: "المسابقات الثقافية والوطنية", phrase: "تحدَّ معرفتك", href: "/competitions#culture", accent: "#F7C84C", glow: "rgb(247 200 76 / 0.5)" },
];

const art = (id: Door["id"], face: "front" | "back") => `/assets/thaloob/cards/${id}-${face}.webp`;

type Entering = { door: Door; rect: DOMRect; open: boolean };

/**
 * Thaloob's World gateway: three collectible cards. Hover or focus lifts and
 * flips a card to its back, and its title rises underneath. On touch the
 * first tap turns the card and shows a clear "enter" button. Choosing a card
 * grows it to fill the screen with its own entry effect, then opens the
 * destination. With reduced motion the link simply opens.
 */
export function ThaloobGateway() {
  const router = useRouter();
  const [active, setActive] = useState<Door["id"] | null>(null);
  const [entering, setEntering] = useState<Entering | null>(null);
  const touch = useRef(false);
  const armed = useRef<Door["id"] | null>(null);

  useEffect(() => {
    doors.forEach((d) => router.prefetch(d.href.split("#")[0]));
  }, [router]);

  const enter = (door: Door, el: HTMLElement) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(door.href);
      return;
    }
    setEntering({ door, rect: el.getBoundingClientRect(), open: false });
    requestAnimationFrame(() => requestAnimationFrame(() => setEntering((e) => (e ? { ...e, open: true } : e))));
    window.setTimeout(() => router.push(door.href), 900);
  };

  const onCardClick = (door: Door) => (ev: MouseEvent<HTMLAnchorElement>) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return; // let new-tab clicks through
    ev.preventDefault();
    if (entering) return;
    // touch: the first tap turns the card, the enter button (or a second tap) goes in
    if (touch.current && armed.current !== door.id) {
      armed.current = door.id;
      setActive(door.id);
      return;
    }
    enter(door, ev.currentTarget.querySelector<HTMLElement>("[data-card]") ?? ev.currentTarget);
  };

  return (
    <div className="tg-stage relative isolate min-h-[calc(100svh-4.5rem)] overflow-hidden bg-[#141936] text-[#FFF3DC]">
      {/* atmosphere: soft light pools behind the cards, very restrained */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(70%_55%_at_50%_58%,#26306A_0%,#1A2048_45%,#121633_100%)]" />
        <div className="tg-aura absolute left-1/2 top-[56%] h-[60%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-[50%]" style={{ background: `radial-gradient(closest-side, ${active ? doors.find((d) => d.id === active)!.glow : "rgb(128 98 206 / 0.28)"}, transparent)` }} />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,#0E1230,transparent)]" />
      </div>

      <div className="mx-auto flex max-w-[86rem] flex-col items-center px-4 pb-10 pt-8 sm:px-8 sm:pt-12">
        <header className="tg-rise relative w-fit text-center">
          {/* Thaloob, the approved artwork, greets from beside the title */}
          <span aria-hidden className="tg-guide pointer-events-none">
            <Image src="/assets/characters/thaloob.webp" alt="" width={681} height={960} sizes="160px" priority className="h-full w-auto" />
          </span>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#FFF3DC] sm:text-6xl">عالم ثعلوب</h1>
          <p className="mt-2 text-lg font-bold text-[#FFF3DC]/70 sm:text-2xl">اختر تحدّيك القادم</p>
        </header>

        <ul
          className="tg-deck mt-8 sm:mt-12"
          onPointerDown={(e) => (touch.current = e.pointerType !== "mouse")}
          onMouseLeave={() => !touch.current && setActive(null)}
        >
          {doors.map((d, k) => {
            const on = active === d.id;
            return (
              <li key={d.id} className={cn("tg-slot", active && !on && "tg-dim")} style={{ ["--accent" as string]: d.accent, ["--glow" as string]: d.glow, ["--i" as string]: k } as CSSProperties}>
                <a
                  href={d.href}
                  onClick={onCardClick(d)}
                  onMouseEnter={() => !touch.current && setActive(d.id)}
                  onFocus={() => !touch.current && setActive(d.id)}
                  onBlur={() => setActive((a) => (a === d.id ? null : a))}
                  aria-label={`${d.title}: ${d.phrase}`}
                  className={cn("tg-card group block outline-none", on && "is-on", entering?.door.id === d.id && "is-leaving")}
                >
                  <span data-card className="tg-tilt block">
                    <span className="tg-flip block">
                      <span className="tg-face tg-front">
                        <Image src={art(d.id, "front")} alt="" fill priority unoptimized className="object-cover" draggable={false} />
                        <span className="tg-sheen" aria-hidden />
                      </span>
                      <span className="tg-face tg-back">
                        <Image src={art(d.id, "back")} alt="" fill unoptimized className="object-cover" draggable={false} />
                        <span className="tg-back-copy">
                          <span className="tg-phrase">{d.phrase}</span>
                          <span className="tg-enter" aria-hidden>
                            ادخل
                            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M14 6l-6 6 6 6" />
                            </svg>
                          </span>
                        </span>
                      </span>
                    </span>
                  </span>
                  <span className="tg-title">
                    <span>{d.title}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>

      </div>

      {entering ? <EnterFx e={entering} /> : null}
    </div>
  );
}

/** The chosen card grows from its place to the whole screen, with its own effect on top. */
function EnterFx({ e }: { e: Entering }) {
  const { door, rect, open } = e;
  const box: CSSProperties = open
    ? { left: 0, top: 0, width: "100vw", height: "100vh", borderRadius: 0 }
    : { left: rect.left, top: rect.top, width: rect.width, height: rect.height, borderRadius: "1.6rem" };
  return (
    <div className={cn("tg-enterfx fixed inset-0 z-[200]", `fx-${door.id}`, open && "is-open")} aria-hidden>
      <div className="tg-grow fixed overflow-hidden" style={box}>
        <Image src={art(door.id, "back")} alt="" fill unoptimized className="object-cover" />
        <div className="tg-grow-tint absolute inset-0" />
      </div>
      {door.id === "games" ? (
        <div className="tg-shards">
          {Array.from({ length: 12 }, (_, k) => {
            const a = (k / 12) * Math.PI * 2;
            return <span key={k} style={{ ["--dx" as string]: `${Math.cos(a) * 46}vmax`, ["--dy" as string]: `${Math.sin(a) * 46}vmax`, ["--r" as string]: `${(k % 2 ? 1 : -1) * (90 + k * 25)}deg`, ["--d" as string]: `${0.12 + (k % 4) * 0.04}s`, backgroundImage: `url(${art("games", "back")})`, backgroundPosition: `${(k * 37) % 100}% ${(k * 53) % 100}%` } as CSSProperties} className={k % 3 ? "is-tri" : "is-sq"} />;
          })}
        </div>
      ) : null}
      {door.id === "creative" ? <div className="tg-sweep" /> : null}
      {door.id === "culture" ? (
        <div className="tg-gold">
          {Array.from({ length: 14 }, (_, k) => (
            <img key={k} src="/assets/maha3d/fx/sparkle.webp" alt="" style={{ left: `${8 + ((k * 61) % 84)}%`, ["--d" as string]: `${0.15 + (k % 5) * 0.06}s`, ["--s" as string]: `${0.8 + (k % 3) * 0.5}rem` } as CSSProperties} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
