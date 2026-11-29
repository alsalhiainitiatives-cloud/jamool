"use client";

/* eslint-disable @next/next/no-img-element -- layered train sprites at fixed proportions */
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Icon } from "@/components/jamool/icons";
import { cn } from "@/lib/cn";

type Car = { id: "games" | "creative" | "culture"; title: string; phrase: string; href: string; img: string; w: number; h: number; tint: string };

/** The three carriages, in order behind the engine. Titles and links are editable here. */
const cars: Car[] = [
  { id: "games", title: "عالم الألعاب", phrase: "العب واكتشف", href: "/games", img: "/assets/thaloob/train/car-games.webp", w: 756, h: 492, tint: "#2FC4C8" },
  { id: "creative", title: "المسابقات الإبداعية", phrase: "أطلق موهبتك", href: "/competitions#creative", img: "/assets/thaloob/train/car-creative.webp", w: 738, h: 516, tint: "#FF7A6B" },
  { id: "culture", title: "المسابقات الثقافية والوطنية", phrase: "تحدَّ معرفتك", href: "/competitions#culture", img: "/assets/thaloob/train/car-culture.webp", w: 736, h: 525, tint: "#8A5CE0" },
];
const ENGINE = { img: "/assets/thaloob/train/engine-open.webp", w: 1180, h: 694 };
const WELCOME = "/assets/thaloob/train/welcome.mp3";
const LINE = "أهلًا بكم في عالم ثعلوب يا أطفال! عالمٌ مليءٌ بالفرح والمتعة والمنافسة!";

/**
 * Thaloob's World: a toy train with three carriages chugging slowly along
 * the rails, Thaloob driving from the open cab. The carriages carry no
 * words: their loads say what they are, and pointing at (or focusing) one
 * stops the train and shows its name with «اركب». On touch the first tap
 * stops it, the second enters. A wooden station sign names the world, and
 * Thaloob stands at the side as the guide and welcomes the children in a
 * child's voice (on load when the browser allows it, else on the first
 * touch; his speech bubble replays it). With reduced motion the train waits
 * at the station.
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

  // Thaloob's welcome, once per visit
  const voice = useRef<HTMLAudioElement | null>(null);
  const [talking, setTalking] = useState(false);
  const say = useCallback(() => {
    const a = voice.current ?? (voice.current = new Audio(WELCOME));
    a.currentTime = 0;
    a.onplay = () => setTalking(true);
    a.onended = a.onpause = () => setTalking(false);
    return a.play();
  }, []);
  useEffect(() => {
    let done = false;
    try {
      done = sessionStorage.getItem("jamool.thaloob.welcome") === "1";
    } catch {}
    if (done) return;
    const mark = () => {
      try {
        sessionStorage.setItem("jamool.thaloob.welcome", "1");
      } catch {}
    };
    const first = () => {
      off();
      say().then(mark).catch(() => {});
    };
    const off = () => ["pointerdown", "keydown"].forEach((e) => window.removeEventListener(e, first));
    const t = window.setTimeout(() => {
      say()
        .then(mark)
        .catch(() => ["pointerdown", "keydown"].forEach((e) => window.addEventListener(e, first, { once: true })));
    }, 900);
    return () => {
      window.clearTimeout(t);
      off();
      voice.current?.pause();
    };
  }, [say]);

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

      {/* the station sign */}
      <div className="tr-signpost">
        <img src="/assets/thaloob/train/sign.webp" alt="" className="tr-signpost-img" draggable={false} />
        <h1 className="tr-signpost-text">
          <span className="tr-sign-small">عالم</span>
          <span className="tr-sign-big">ثعلوب</span>
        </h1>
      </div>

      {/* Thaloob the guide */}
      <div className={cn("tr-guide", talking && "is-talking")}>
        <button type="button" className="tr-bubble" onClick={() => void say().catch(() => {})} aria-label="اسمع ترحيب ثعلوب">
          <span>{LINE}</span>
          <span className="tr-bubble-play" aria-hidden>
            <Icon name="speaker" size={26} />
          </span>
        </button>
        <img src="/assets/characters/thaloob.webp" alt="ثعلوب" className="tr-guide-fox" draggable={false} />
      </div>

      <div className="tr-line" aria-hidden />
      <div className="tr-track" onMouseLeave={() => !touch.current && !leaving && setHold(null)}>
        <div ref={train} className="tr-train" style={{ ["--engine" as string]: ENGINE.w / ENGINE.h } as CSSProperties}>
          {/* engine with Thaloob driving from the open cab, facing the way ahead */}
          <div className="tr-unit tr-engine" style={{ aspectRatio: `${ENGINE.w} / ${ENGINE.h}` }} aria-hidden>
            <span className="tr-cabwin">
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
              <span className="tr-ask" aria-hidden>
                <span>{c.title}</span>
                <b>اركب</b>
              </span>
            </a>
          ))}
        </div>
      </div>


    </div>
  );
}
