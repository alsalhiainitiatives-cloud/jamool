/**
 * Every texture is painted at runtime on a small canvas: nothing to download,
 * no third-party art, and each world gets its own path, ground and horizon.
 * Painting uses a seeded random so the art is the same on every visit.
 */
import * as THREE from "three";
import { makeRng, type Rng } from "@/lib/thaaloob-run/rng";
import type { WorldId } from "@/lib/thaaloob-run/worlds";

const cache = new Map<string, THREE.Texture>();

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function toTexture(c: HTMLCanvasElement, repeat = true, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function memo(key: string, make: () => THREE.Texture) {
  let t = cache.get(key);
  if (!t) {
    t = make();
    cache.set(key, t);
  }
  return t;
}

const shade = (hex: string, k: number) => {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l * k)));
  return `#${c.getHexString()}`;
};

function speckle(g: CanvasRenderingContext2D, rng: Rng, w: number, h: number, colors: string[], n: number, r: [number, number], alpha = 0.5) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * rng.range(0.4, 1);
    g.fillStyle = rng.pick(colors);
    g.beginPath();
    g.ellipse(rng.range(0, w), rng.range(0, h), rng.range(r[0], r[1]), rng.range(r[0], r[1]) * rng.range(0.5, 1), rng.range(0, Math.PI), 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

/** Soft painterly grain, multiplied over the character and props. */
export function grainTexture() {
  return memo("grain", () => {
    const [c, g] = canvas(256, 256);
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 256, 256);
    const rng = makeRng(11);
    g.lineCap = "round";
    for (let i = 0; i < 1400; i++) {
      const x = rng.range(0, 256);
      const y = rng.range(0, 256);
      const a = rng.range(-0.5, 0.5) + Math.PI / 2;
      const l = rng.range(3, 9);
      g.strokeStyle = rng.chance(0.5) ? "rgba(120,70,30,0.10)" : "rgba(255,255,255,0.22)";
      g.lineWidth = rng.range(0.8, 1.8);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    return toTexture(c);
  });
}

/** Thaloob's bandana: a colour with round dots. */
export function dotsTexture(color: string, dot: string) {
  return memo(`dots-${color}-${dot}`, () => {
    const [c, g] = canvas(128, 128);
    g.fillStyle = color;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = dot;
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++) {
        g.beginPath();
        g.arc(16 + x * 32 + (y % 2) * 16, 16 + y * 32, 5.5, 0, Math.PI * 2);
        g.fill();
      }
    return toTexture(c);
  });
}

/** Radial soft spot: blob shadows, glows and particles. */
export function softTexture() {
  return memo("soft", () => {
    const [c, g] = canvas(128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.45, "rgba(255,255,255,0.55)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    return toTexture(c, false);
  });
}

/** Four-point sparkle. */
export function sparkleTexture() {
  return memo("sparkle", () => {
    const [c, g] = canvas(128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 40);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#fff";
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 9 : 62;
      const a = (i / 8) * Math.PI * 2;
      g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
    }
    g.fill();
    return toTexture(c, false);
  });
}

/** Fluffy cloud sprite. */
export function cloudTexture() {
  return memo("cloud", () => {
    const [c, g] = canvas(256, 128);
    const rng = makeRng(5);
    for (let i = 0; i < 14; i++) {
      const x = rng.range(50, 206);
      const y = rng.range(55, 85);
      const r = rng.range(22, 40);
      const gr = g.createRadialGradient(x, y - r * 0.3, r * 0.2, x, y, r);
      gr.addColorStop(0, "rgba(255,255,255,1)");
      gr.addColorStop(0.7, "rgba(250,250,255,0.95)");
      gr.addColorStop(1, "rgba(230,236,255,0)");
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    return toTexture(c, false);
  });
}

/* ------------------------------------------------------------ the paths */

export function pathTexture(world: WorldId, base: string, edge: string) {
  return memo(`path-${world}`, () => {
    const S = 256;
    const [c, g] = canvas(S, S);
    const rng = makeRng(world.length * 31 + 7);
    g.fillStyle = base;
    g.fillRect(0, 0, S, S);
    if (world === "forest") {
      // Packed earth with pebbles and a few roots.
      speckle(g, rng, S, S, [shade(base, 0.85), shade(base, 1.12)], 260, [3, 14], 0.45);
      speckle(g, rng, S, S, ["#e8d4b0", "#9c7a54", "#b7a58a"], 70, [2, 5], 0.9);
      g.strokeStyle = shade(edge, 0.9);
      g.lineWidth = 3;
      g.globalAlpha = 0.35;
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        let x = rng.range(0, S);
        let y = rng.range(0, S);
        g.moveTo(x, y);
        for (let k = 0; k < 4; k++) {
          x += rng.range(-30, 30);
          y += rng.range(10, 30);
          g.lineTo(x, y);
        }
        g.stroke();
      }
      g.globalAlpha = 1;
    } else if (world === "desert") {
      // Wind ripples in the sand.
      for (let y = 0; y < S; y += 9) {
        g.strokeStyle = y % 18 ? shade(base, 1.07) : shade(base, 0.9);
        g.lineWidth = 2.5;
        g.globalAlpha = 0.55;
        g.beginPath();
        for (let x = 0; x <= S; x += 8) g.lineTo(x, y + Math.sin((x / S) * Math.PI * 4 + y * 0.3) * 3);
        g.stroke();
      }
      g.globalAlpha = 1;
      speckle(g, rng, S, S, [shade(base, 0.8), "#fff1cf"], 220, [0.8, 2], 0.7);
    } else if (world === "village") {
      // Cobblestones.
      g.fillStyle = shade(edge, 0.8);
      g.fillRect(0, 0, S, S);
      const rows = 8;
      for (let r = 0; r < rows; r++) {
        let x = r % 2 ? -16 : 0;
        while (x < S) {
          const w = rng.range(26, 44);
          const y = (r * S) / rows;
          g.fillStyle = shade(base, rng.range(0.88, 1.1));
          roundRect(g, x + 2, y + 2, w - 4, S / rows - 4, 7);
          g.fill();
          g.fillStyle = "rgba(255,255,255,0.18)";
          roundRect(g, x + 5, y + 4, w - 14, 6, 3);
          g.fill();
          x += w;
        }
      }
    } else if (world === "crystal") {
      // Stone tiles with glowing seams.
      g.fillStyle = shade(edge, 0.7);
      g.fillRect(0, 0, S, S);
      const n = 4;
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          g.fillStyle = shade(base, rng.range(0.85, 1.08));
          roundRect(g, x * 64 + 3, y * 64 + 3, 58, 58, 6);
          g.fill();
        }
      g.strokeStyle = "#9ffbf0";
      g.globalAlpha = 0.7;
      g.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        let x = rng.range(0, S);
        let y = rng.range(0, S);
        g.moveTo(x, y);
        for (let k = 0; k < 3; k++) {
          x += rng.range(-18, 18);
          y += rng.range(-18, 18);
          g.lineTo(x, y);
        }
        g.stroke();
      }
      g.globalAlpha = 1;
    } else {
      // Sky road: pearly tiles with golden seams.
      g.fillStyle = "#F2C75C";
      g.fillRect(0, 0, S, S);
      for (let y = 0; y < 2; y++)
        for (let x = 0; x < 2; x++) {
          const gr = g.createLinearGradient(x * 128, y * 128, x * 128 + 128, y * 128 + 128);
          gr.addColorStop(0, "#FFFFFF");
          gr.addColorStop(1, base);
          g.fillStyle = gr;
          roundRect(g, x * 128 + 4, y * 128 + 4, 120, 120, 18);
          g.fill();
        }
      speckle(g, rng, S, S, ["#ffffff", "#e9e2ff"], 40, [3, 9], 0.6);
    }
    return toTexture(c);
  });
}

export function groundTexture(world: WorldId, base: string, deep: string) {
  return memo(`ground-${world}`, () => {
    const S = 256;
    const [c, g] = canvas(S, S);
    const rng = makeRng(world.length * 17 + 3);
    g.fillStyle = base;
    g.fillRect(0, 0, S, S);
    if (world === "sky") {
      // A sea of soft clouds below the floating road.
      for (let i = 0; i < 90; i++) {
        const x = rng.range(0, S);
        const y = rng.range(0, S);
        const r = rng.range(14, 34);
        const gr = g.createRadialGradient(x, y - r * 0.3, r * 0.1, x, y, r);
        gr.addColorStop(0, "#FFFFFF");
        gr.addColorStop(1, deep + "00");
        g.fillStyle = gr;
        for (const [dx, dy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) {
          g.beginPath();
          g.arc(x + dx, y + dy, r, 0, Math.PI * 2);
          g.fill();
        }
      }
      return toTexture(c);
    }
    speckle(g, rng, S, S, [deep, shade(base, 1.12), shade(base, 0.92)], 420, [4, 16], 0.35);
    if (world === "forest") {
      // Little grass strokes.
      g.lineCap = "round";
      for (let i = 0; i < 700; i++) {
        const x = rng.range(0, S);
        const y = rng.range(0, S);
        g.strokeStyle = rng.chance(0.5) ? shade(base, 1.2) : shade(deep, 1.05);
        g.globalAlpha = 0.6;
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + rng.range(-2, 2), y - rng.range(4, 8));
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    if (world === "desert") speckle(g, rng, S, S, ["#fff3d4"], 300, [0.6, 1.6], 0.8);
    return toTexture(c);
  });
}

/** Water, quicksand, chasms and cloud gaps under the "holes". */
export function holeTexture(world: WorldId) {
  return memo(`hole-${world}`, () => {
    const S = 128;
    const [c, g] = canvas(S, S);
    const rng = makeRng(99);
    const look: Record<WorldId, [string, string, string]> = {
      forest: ["#2E8FD0", "#5FC3F0", "#E8FBFF"],
      desert: ["#C9893F", "#E2AE62", "#F6D69B"],
      village: ["#2B2A3A", "#3D3B52", "#5C5878"],
      crystal: ["#2A1C5C", "#4B2F9A", "#8CF7E9"],
      sky: ["#9CC7FF", "#D6E8FF", "#FFFFFF"],
    };
    const [a, b, hi] = look[world];
    const gr = g.createLinearGradient(0, 0, 0, S);
    gr.addColorStop(0, a);
    gr.addColorStop(1, b);
    g.fillStyle = gr;
    g.fillRect(0, 0, S, S);
    g.strokeStyle = hi;
    g.lineCap = "round";
    for (let i = 0; i < 26; i++) {
      g.globalAlpha = rng.range(0.25, 0.7);
      g.lineWidth = rng.range(1.5, 3.5);
      const x = rng.range(0, S);
      const y = rng.range(0, S);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 8, y + rng.range(-4, 4), x + rng.range(10, 22), y);
      g.stroke();
    }
    g.globalAlpha = 1;
    return toTexture(c);
  });
}

/** Distant horizon silhouettes for each world (drawn with transparency). */
export function horizonTexture(world: WorldId, colors: { far: string; near: string; accent: string }) {
  return memo(`horizon-${world}`, () => {
    const W = 2048;
    const H = 512;
    const [c, g] = canvas(W, H);
    const rng = makeRng(world.length * 101);
    const ridge = (base: number, amp: number, color: string, bumps: number, jag = 0) => {
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W; x += 16) {
        let y = base;
        for (let k = 1; k <= 3; k++) y -= Math.sin((x / W) * Math.PI * 2 * bumps * k + k * 1.7) * (amp / k);
        if (jag) y -= Math.abs(((x / 64) % 2) - 1) * jag;
        g.lineTo(x, y);
      }
      g.lineTo(W, H);
      g.fill();
    };
    if (world === "forest") {
      ridge(300, 60, colors.far, 3);
      // Tree-top bumps.
      g.fillStyle = colors.near;
      for (let x = 0; x < W; x += 34) {
        const r = rng.range(26, 54);
        g.beginPath();
        g.arc(x, 380 - r * 0.6 + rng.range(-10, 10), r, 0, Math.PI * 2);
        g.fill();
      }
      g.fillRect(0, 380, W, H);
    } else if (world === "desert") {
      ridge(330, 50, colors.far, 2);
      ridge(390, 34, colors.near, 3);
    } else if (world === "village") {
      ridge(360, 40, colors.far, 2);
      // A far skyline of mud houses and towers.
      g.fillStyle = colors.near;
      let x = 0;
      while (x < W) {
        const w = rng.range(50, 120);
        const h = rng.range(40, 110);
        g.fillRect(x, 420 - h, w, h + 100);
        for (let k = x + 4; k < x + w - 8; k += 14) {
          g.beginPath();
          g.moveTo(k, 420 - h);
          g.lineTo(k + 5, 420 - h - 9);
          g.lineTo(k + 10, 420 - h);
          g.fill();
        }
        if (rng.chance(0.25)) g.fillRect(x + w * 0.35, 420 - h - 60, w * 0.3, 70);
        x += w + rng.range(0, 30);
      }
    } else if (world === "crystal") {
      ridge(260, 80, colors.far, 2, 60);
      ridge(350, 50, colors.near, 3, 40);
      g.fillStyle = colors.accent;
      g.globalAlpha = 0.6;
      for (let i = 0; i < 30; i++) {
        const x = rng.range(0, W);
        const y = rng.range(300, 420);
        const h = rng.range(20, 50);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 7, y - h);
        g.lineTo(x + 14, y);
        g.fill();
      }
      g.globalAlpha = 1;
    } else {
      // Floating islands far away: earthy undersides, green tops.
      for (let i = 0; i < 9; i++) {
        const x = rng.range(0, W);
        const y = rng.range(180, 360);
        const w = rng.range(80, 200);
        g.fillStyle = "#C9B6A8";
        g.beginPath();
        g.moveTo(x - w / 2, y);
        g.quadraticCurveTo(x, y + w * 0.7, x + w / 2, y);
        g.fill();
        g.fillStyle = "#A9DDA0";
        g.beginPath();
        g.ellipse(x, y, w / 2, 12, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = "rgba(255,255,255,0.9)";
      for (let x = 0; x < W; x += 40) {
        g.beginPath();
        g.arc(x, 470 + rng.range(-10, 10), rng.range(30, 60), 0, Math.PI * 2);
        g.fill();
      }
    }
    return toTexture(c, true);
  });
}

/** Hint arrows above upcoming obstacles for the little explorer. */
export function hintTexture(kind: "up" | "down" | "side") {
  return memo(`hint-${kind}`, () => {
    const [c, g] = canvas(128, 128);
    g.fillStyle = "#FFFFFF";
    g.beginPath();
    g.arc(64, 64, 58, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = kind === "up" ? "#2F7BEA" : kind === "down" ? "#8D6BE8" : "#E2473D";
    g.beginPath();
    g.arc(64, 64, 50, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#FFFFFF";
    g.save();
    g.translate(64, 64);
    if (kind === "down") g.rotate(Math.PI);
    if (kind === "side") {
      // Two arrows: left and right.
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(s * 34, 0);
        g.lineTo(s * 12, -18);
        g.lineTo(s * 12, 18);
        g.fill();
      }
      g.fillRect(-14, -6, 28, 12);
    } else {
      g.beginPath();
      g.moveTo(0, -34);
      g.lineTo(26, -4);
      g.lineTo(9, -4);
      g.lineTo(9, 30);
      g.lineTo(-9, 30);
      g.lineTo(-9, -4);
      g.lineTo(-26, -4);
      g.fill();
    }
    g.restore();
    return toTexture(c, false);
  });
}

/** Striped cloth (awnings, banners, tents). */
export function stripeTexture(a: string, b: string) {
  return memo(`stripe-${a}-${b}`, () => {
    const [c, g] = canvas(64, 64);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? b : a;
      g.fillRect(i * 16, 0, 16, 64);
    }
    return toTexture(c);
  });
}

/** Najdi door: painted wood with a geometric pattern. */
export function doorTexture(base: string) {
  return memo(`door-${base}`, () => {
    const [c, g] = canvas(128, 256);
    g.fillStyle = base;
    g.fillRect(0, 0, 128, 256);
    g.strokeStyle = "#FFF4DE";
    g.lineWidth = 4;
    g.strokeRect(10, 10, 108, 236);
    const colors = ["#E2473D", "#F7C84C", "#1E9E96", "#FFF4DE"];
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 2; x++) {
        const cx = 38 + x * 52;
        const cy = 40 + y * 44;
        g.fillStyle = colors[(x + y) % colors.length];
        g.beginPath();
        g.moveTo(cx, cy - 16);
        g.lineTo(cx + 16, cy);
        g.lineTo(cx, cy + 16);
        g.lineTo(cx - 16, cy);
        g.fill();
        g.fillStyle = "#FFF4DE";
        g.beginPath();
        g.arc(cx, cy, 4, 0, Math.PI * 2);
        g.fill();
      }
    return toTexture(c, false);
  });
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function disposeTextures() {
  for (const t of cache.values()) t.dispose();
  cache.clear();
}
