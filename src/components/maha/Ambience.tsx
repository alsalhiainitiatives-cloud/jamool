/* eslint-disable @next/next/no-img-element -- tiny decorative sprites, already sized */
import type { CSSProperties } from "react";

const FX = "/assets/maha3d/fx";
type Glint = [x: number, y: number];

/**
 * A living layer over a painted scene: butterflies drift along soft paths,
 * petals or leaves fall now and then, sunlight breathes and dew glints.
 * Purely decorative (no pointer events, hidden from assistive tech) and
 * switched off when the device asks for reduced motion.
 */
export function Ambience({ butterflies = 2, fall = "blossom", glints = [], sun = 82, count = 5 }: { butterflies?: number; fall?: "rose" | "blossom" | "leaf" | null; glints?: Glint[]; sun?: number | null; count?: number }) {
  const flyers = [
    { src: "butterfly-pink", path: "fly-a", dur: 28, delay: -4 },
    { src: "butterfly-blue", path: "fly-b", dur: 34, delay: -15 },
    { src: "butterfly-yellow", path: "fly-c", dur: 30, delay: -9 },
  ].slice(0, butterflies);
  const petals = fall ? Array.from({ length: count }, (_, k) => ({ left: 12 + ((k * 37) % 84), dur: 15 + (k % 3) * 4, delay: -k * 3.3, size: 1.4 + (k % 3) * 0.35 })) : [];
  return (
    <div className="fx-layer z-[25]" aria-hidden>
      {sun !== null ? <span className="fx-sun" style={{ ["--sx" as string]: `${sun}%` } as CSSProperties} /> : null}
      {glints.map(([x, y], k) => (
        <img key={`g${k}`} src={`${FX}/sparkle.webp`} alt="" className="fx-glint" style={{ left: `${x}%`, top: `${y}%`, ["--delay" as string]: `${k * 0.9}s`, ["--dur" as string]: `${3 + (k % 3) * 0.7}s` } as CSSProperties} />
      ))}
      {petals.map((p, k) => (
        <span key={`p${k}`} className="fx-petal" style={{ left: `${p.left}%`, width: `${p.size}cqw`, ["--dur" as string]: `${p.dur}s`, ["--delay" as string]: `${p.delay}s` } as CSSProperties}>
          <img src={`${FX}/${fall === "leaf" ? "leaf" : k % 2 && fall === "rose" ? "petal-blossom" : fall === "rose" ? "petal-rose" : k % 3 ? "petal-blossom" : "petal-rose"}.webp`} alt="" />
        </span>
      ))}
      {flyers.map((f) => (
        <span key={f.src} className="fx-fly" style={{ ["--path" as string]: f.path, ["--dur" as string]: `${f.dur}s`, ["--delay" as string]: `${f.delay}s` } as CSSProperties}>
          <span className="fx-bob block">
            <img src={`${FX}/${f.src}.webp`} alt="" className="fx-flap" />
          </span>
        </span>
      ))}
    </div>
  );
}

/** Leaves, petals and sparkles bursting out of a plant as it grows. */
export function GrowBurst() {
  const bits = Array.from({ length: 14 }, (_, k) => {
    const a = (k / 14) * Math.PI * 2 - Math.PI / 2;
    const d = 9 + (k % 3) * 3;
    return { src: ["sparkle", "leaf", "petal-blossom", "sparkle", "leaf", "petal-rose"][k % 6], dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.8 - 2, r: (k % 2 ? 1 : -1) * (160 + k * 20), s: k % 3 === 0 ? 1.6 : 2.2, delay: (k % 4) * 0.04 };
  });
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden>
      <span className="fx-halo" />
      <span className="fx-burst">
        {bits.map((b, k) => (
          <img key={k} src={`${FX}/${b.src}.webp`} alt="" style={{ ["--dx" as string]: `${b.dx}cqw`, ["--dy" as string]: `${b.dy}cqw`, ["--r" as string]: `${b.r}deg`, ["--s" as string]: `${b.s}cqw`, ["--delay" as string]: `${b.delay}s` } as CSSProperties} />
        ))}
      </span>
    </span>
  );
}

/** Soil crumbs thrown up by the trowel, or a few leaves shaken off a plant. */
export function Crumbs({ src = "soil", n = 8, delay = 0, spread = 8 }: { src?: string; n?: number; delay?: number; spread?: number }) {
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden>
      {Array.from({ length: n }, (_, k) => (
        <img key={k} src={`${FX}/${src}.webp`} alt="" className="fx-crumb" style={{ left: "50%", top: "50%", ["--dx" as string]: `${((k / (n - 1)) * 2 - 1) * spread}cqw`, ["--up" as string]: `${6 + (k % 3) * 3}cqh`, ["--s" as string]: `${1 + (k % 3) * 0.4}cqw`, ["--delay" as string]: `${delay + (k % 4) * 0.05}s` } as CSSProperties} />
      ))}
    </span>
  );
}
