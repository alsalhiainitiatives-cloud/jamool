/**
 * Every prop in the five worlds, modelled from soft primitives and merged
 * into single vertex-coloured meshes. Obstacles are built in a lane-sized
 * box: centred on x = 0, front edge at z = 0, extending to z = -len, so the
 * renderer can drop them straight onto the track. Heights follow the
 * gameplay rules in lib/thaaloob-run/config.ts so what a child sees is what
 * collides: low props stay under the jump line, high props leave a clear
 * gap to slide under, blocks are tall and solid.
 */
import * as THREE from "three";
import { makeRng } from "@/lib/thaaloob-run/rng";
import { blob, box, cone, cyl, extrude, lathe, merge, paint, rbox, sphere, star, torus, tube, xf, type Part } from "./geo";

export type PropGeo = { solid: Part; glow?: Part };

const P = (g: Part, c: string, t: Parameters<typeof xf>[1] = {}, ao?: number) => paint(xf(g, t), c, ao);

/* ------------------------------------------------------------- pieces */

function trunk(h: number, r: number, color = "#8A5A33", seed = 1): Part {
  const rng = makeRng(seed);
  const pts: [number, number][] = [];
  for (let i = 0; i <= 6; i++) {
    const k = i / 6;
    pts.push([r * (1.5 - 0.6 * k + (i === 0 ? 0.35 : 0)) * (1 + rng.range(-0.04, 0.04)), k * h]);
  }
  pts.push([0.001, h]);
  return P(lathe(pts, 12), color, {}, 0.35);
}

function canopy(r: number, colors: string[], seed: number, n = 4, detail = 1): Part[] {
  const rng = makeRng(seed);
  const out: Part[] = [];
  for (let i = 0; i < n; i++) {
    const rr = r * rng.range(0.6, 1);
    out.push(P(blob(rr, detail, 0.16, seed * 7 + i), rng.pick(colors), { p: [rng.range(-r * 0.6, r * 0.6), rng.range(-r * 0.15, r * 0.45), rng.range(-r * 0.6, r * 0.6)], s: [1, 0.85, 1] }, 0.3));
  }
  return out;
}

function palm(h: number, seed: number, frond = "#3E9E45"): Part[] {
  const rng = makeRng(seed);
  const parts: Part[] = [];
  const bend = rng.range(0.2, 0.45);
  const segs = 7;
  for (let i = 0; i < segs; i++) {
    const k = i / segs;
    const x = Math.sin(k * 1.2) * bend * h * 0.4;
    parts.push(P(cyl(0.12 - k * 0.03, 0.15 - k * 0.03, h / segs + 0.02, 8), i % 2 ? "#A87442" : "#93633A", { p: [x, (i + 0.5) * (h / segs), 0], r: [0, 0, -bend * 0.4 * k] }, 0.1));
  }
  const topX = Math.sin(1.2) * bend * h * 0.4;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + rng.range(-0.2, 0.2);
    const leaf = extrude(
      [
        [0, 0],
        [0.5, 0.16],
        [1.2, 0.12],
        [1.7, -0.25],
        [1.1, -0.02],
        [0.5, -0.06],
      ],
      0.03,
      0.0,
    );
    parts.push(P(leaf, rng.chance(0.5) ? frond : "#57B552", { p: [topX, h, 0], r: [0, a, -0.35 - rng.range(0, 0.3)], s: 0.9 }, 0.1));
  }
  for (let i = 0; i < 3; i++) parts.push(P(sphere(0.09, 8, 6), "#7A4A1E", { p: [topX + Math.cos(i * 2) * 0.12, h - 0.12, Math.sin(i * 2) * 0.12] }));
  return parts;
}

function flower(color: string, seed: number): Part[] {
  const rng = makeRng(seed);
  const h = rng.range(0.25, 0.45);
  const parts = [P(cyl(0.015, 0.015, h, 4), "#4E9A3A", { p: [0, h / 2, 0] })];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    parts.push(P(sphere(0.055, 8, 6), color, { p: [Math.cos(a) * 0.06, h, Math.sin(a) * 0.06], s: [1, 0.5, 1] }));
  }
  parts.push(P(sphere(0.045, 8, 6), "#FFD34E", { p: [0, h + 0.02, 0] }));
  return parts;
}

function mudBlock(w: number, h: number, d: number, color = "#C98F57", crenel = true): Part[] {
  const parts = [P(rbox(w, h, d, 0.06), color, { p: [0, h / 2, 0] }, 0.25)];
  if (crenel) {
    const n = Math.max(2, Math.round(w / 0.42));
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (i + 0.5) * (w / n);
      parts.push(P(extrude([[-0.13, 0], [0.13, 0], [0, 0.26]], 0.12, 0.01), color, { p: [x, h, -d / 2 + 0.06] }));
      parts.push(P(extrude([[-0.13, 0], [0.13, 0], [0, 0.26]], 0.12, 0.01), color, { p: [x, h, d / 2 - 0.06] }));
    }
    // Triangle windows, a Najdi signature.
    for (let i = 0; i < Math.max(1, Math.floor(w / 1.2)); i++) {
      const x = -w / 2 + (i + 0.5) * (w / Math.max(1, Math.floor(w / 1.2)));
      parts.push(P(extrude([[-0.09, 0], [0.09, 0], [0, 0.15]], 0.04, 0), "#5A3A22", { p: [x, h * 0.72, -d / 2 - 0.005] }));
    }
  }
  return parts;
}

function crystal(h: number, color: string, seed: number): Part[] {
  const rng = makeRng(seed);
  const parts: Part[] = [];
  const n = rng.int(3, 5);
  for (let i = 0; i < n; i++) {
    const hh = h * rng.range(0.5, 1);
    const r = hh * 0.18;
    const g = merge([paint(cyl(r, r, hh * 0.75, 6), color), paint(xf(cone(r, hh * 0.25, 6), { p: [0, hh * 0.5, 0] }), color)]);
    parts.push(xf(g, { p: [rng.range(-h * 0.25, h * 0.25), hh * 0.35, rng.range(-h * 0.2, h * 0.2)], r: [rng.range(-0.4, 0.4), rng.range(0, 3), rng.range(-0.4, 0.4)] }));
  }
  return parts;
}

function cloud(r: number, seed: number, color = "#FFFFFF"): Part[] {
  const rng = makeRng(seed);
  return Array.from({ length: 5 }, (_, i) => P(blob(r * rng.range(0.55, 0.9), 1, 0.08, seed + i), color, { p: [(i - 2) * r * 0.55, rng.range(0, r * 0.3), rng.range(-r * 0.3, r * 0.3)], s: [1, 0.8, 1] }, 0.12));
}

function lantern(color = "#FFB347"): { solid: Part[]; glow: Part[] } {
  return {
    solid: [P(cyl(0.11, 0.13, 0.04, 8), "#6B4423", { p: [0, 0.2, 0] }), P(cone(0.13, 0.12, 8), "#6B4423", { p: [0, 0.48, 0] }), P(torus(0.04, 0.012, 6, 10), "#6B4423", { p: [0, 0.57, 0] })],
    glow: [P(cyl(0.1, 0.1, 0.24, 8), color, { p: [0, 0.33, 0] }, 0)],
  };
}

function wheel(r: number, color = "#6B4423"): Part[] {
  const parts = [P(torus(r, r * 0.16, 6, 18), color, { r: [0, Math.PI / 2, 0] })];
  for (let i = 0; i < 3; i++) parts.push(P(box(0.04, r * 1.9, 0.04), color, { r: [(i / 3) * Math.PI, 0, 0] }));
  return parts;
}

/* ----------------------------------------------------------- obstacles */

const LEN: Record<string, number> = { low: 1.1, high: 0.9, block: 1.6, gap: 2.3, mover: 2.2 };

export function obstacleGeo(name: string, role: "low" | "high" | "block" | "gap" | "mover", span: number, variant: number): PropGeo {
  const W = span * 2.4 - 0.7;
  const len = LEN[role];
  const zc = -len / 2;
  const rng = makeRng(variant + 13);
  const solid: Part[] = [];
  const glow: Part[] = [];
  const posts = (h: number, color: string, r = 0.11) => {
    for (const s of [-1, 1]) solid.push(P(cyl(r, r * 1.15, h, 10), color, { p: [s * (W / 2 + 0.05), h / 2, zc] }, 0.3));
  };
  switch (name) {
    /* forest */
    case "log": {
      const r = 0.38;
      solid.push(P(cyl(r, r, W, 16), "#9A6338", { p: [0, r, zc], r: [0, 0, Math.PI / 2] }, 0.1));
      for (const s of [-1, 1]) {
        solid.push(P(cyl(r * 0.92, r * 0.92, 0.03, 16), "#E3B57A", { p: [s * (W / 2 + 0.01), r, zc], r: [0, 0, Math.PI / 2] }, 0));
        solid.push(P(torus(r * 0.5, 0.02, 4, 16), "#B5834F", { p: [s * (W / 2 + 0.02), r, zc], r: [0, Math.PI / 2, 0] }, 0));
      }
      for (let i = 0; i < span * 2; i++) solid.push(P(blob(0.12, 1, 0.2, i + variant), "#5DAA3A", { p: [rng.range(-W / 2, W / 2), r * 1.85, zc + rng.range(-0.15, 0.15)], s: [1.4, 0.6, 1] }));
      break;
    }
    case "stump": {
      for (let i = 0; i < span; i++) {
        const x = -W / 2 + (i + 0.5) * (W / span);
        solid.push(trunk(0.62, 0.32, "#8F5B34", variant + i));
        xf(solid[solid.length - 1], { p: [x, 0, zc] });
        solid.push(P(cyl(0.44, 0.44, 0.04, 16), "#E3B57A", { p: [x, 0.63, zc] }, 0));
        solid.push(P(torus(0.25, 0.018, 4, 16), "#B5834F", { p: [x, 0.655, zc], r: [Math.PI / 2, 0, 0] }, 0));
      }
      break;
    }
    case "mushrooms": {
      for (let i = 0; i < span * 2 + 1; i++) {
        const x = -W / 2 + (i + 0.5) * (W / (span * 2 + 1));
        const h = rng.range(0.4, 0.62);
        solid.push(P(cyl(0.09, 0.12, h, 10), "#FFF4DE", { p: [x, h / 2, zc + rng.range(-0.25, 0.25)] }));
        solid.push(P(new THREE.SphereGeometry(0.3, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), i % 2 ? "#E2473D" : "#F07A2A", { p: [x, h - 0.04, zc], s: [1, 0.7, 1] }, 0));
        for (let d = 0; d < 4; d++) solid.push(P(sphere(0.045, 6, 4), "#FFFFFF", { p: [x + Math.cos(d * 1.6) * 0.17, h + 0.11, zc + Math.sin(d * 1.6) * 0.17] }));
      }
      break;
    }
    case "branch":
    case "vineArch": {
      posts(2.9, "#8A5A33", 0.17);
      solid.push(P(cyl(0.2, 0.22, W + 0.4, 12), "#9A6338", { p: [0, 1.4 + 0.4, zc], r: [0, 0, Math.PI / 2 + 0.03] }, 0.1));
      // Leaves on top and vines hanging (above the slide line).
      solid.push(...canopy(0.42, ["#4FA83D", "#6CC04A", "#3E8F33"], variant, Math.max(3, span * 3)).map((g, i) => xf(g, { p: [-W / 2 + (i + 0.5) * (W / Math.max(3, span * 3)), 2.15, zc] })));
      if (name === "vineArch") {
        for (let i = 0; i < span * 3; i++) {
          const x = -W / 2 + (i + 0.5) * (W / (span * 3));
          solid.push(P(tube([[x, 1.62, zc], [x + 0.06, 1.35, zc - 0.05], [x - 0.04, 1.12, zc]], 0.03, 8), "#3E8F33"));
          solid.push(P(sphere(0.07, 8, 6), "#F58BB4", { p: [x - 0.04, 1.1, zc] }));
        }
      }
      break;
    }
    case "bigTree": {
      solid.push(trunk(2.6, 0.48, "#7E4F2C", variant));
      xf(solid[0], { p: [0, 0, zc] });
      solid.push(...canopy(1.25, ["#4FA83D", "#6CC04A", "#3E8F33", "#7FCB5A"], variant, 6).map((g) => xf(g, { p: [0, 3.1, zc] })));
      for (let i = 0; i < 3; i++) solid.push(P(cyl(0.08, 0.16, 0.6, 6), "#7E4F2C", { p: [Math.cos(i * 2.1) * 0.6, 0.15, zc + Math.sin(i * 2.1) * 0.6], r: [Math.sin(i * 2.1) * 0.9, 0, -Math.cos(i * 2.1) * 0.9] }));
      break;
    }
    case "boulder": {
      solid.push(P(blob(1.0, 2, 0.15, variant), "#9AA3A8", { p: [0, 0.95, zc], s: [1.05, 1.3, 0.9] }, 0.35));
      solid.push(P(blob(0.6, 2, 0.2, variant + 1), "#6CC04A", { p: [0.1, 2.05, zc], s: [1.2, 0.35, 1] }));
      break;
    }
    /* desert */
    case "sandRock":
    case "rockLow": {
      const c = name === "rockLow" ? "#7D6AC8" : "#D49A5A";
      for (let i = 0; i < span; i++) solid.push(P(blob(0.5, 1, 0.22, variant + i), c, { p: [-W / 2 + (i + 0.5) * (W / span), 0.38, zc], s: [1.5, 0.85, 1] }, 0.3));
      break;
    }
    case "jars": {
      for (let i = 0; i < span * 2; i++) {
        const x = -W / 2 + (i + 0.5) * (W / (span * 2));
        solid.push(P(lathe([[0.001, 0], [0.22, 0.02], [0.32, 0.25], [0.28, 0.55], [0.14, 0.68], [0.17, 0.78], [0.001, 0.78]], 14), i % 2 ? "#C2703D" : "#D98A4E", { p: [x, 0, zc] }, 0.2));
        solid.push(P(torus(0.26, 0.02, 4, 16), "#F2D2A2", { p: [x, 0.42, zc], r: [Math.PI / 2, 0, 0] }, 0));
      }
      break;
    }
    case "cactusLow": {
      // A low desert shrub with dry wood (no cacti in Arabian deserts).
      for (let i = 0; i < span * 2; i++) solid.push(P(blob(0.38, 1, 0.3, variant + i), i % 2 ? "#8FA95A" : "#A7B86A", { p: [-W / 2 + (i + 0.5) * (W / (span * 2)), 0.35, zc], s: [1.3, 0.9, 1] }, 0.3));
      break;
    }
    case "tentBanner":
    case "marketAwning": {
      posts(2.75, "#6B4423", 0.08);
      const cloth = name === "tentBanner" ? ["#B23A2E", "#F2D2A2"] : ["#1E9E96", "#FFF4DE"];
      const stripes = Math.max(4, span * 5);
      for (let i = 0; i < stripes; i++) {
        const x = -W / 2 + (i + 0.5) * (W / stripes);
        solid.push(P(box(W / stripes + 0.01, 0.75, 0.06), cloth[i % 2], { p: [x, 1.75, zc] }, 0.05));
        solid.push(P(extrude([[-W / stripes / 2, 0], [W / stripes / 2, 0], [0, -0.22]], 0.06, 0), cloth[i % 2], { p: [x, 1.38, zc] }));
      }
      solid.push(P(cyl(0.05, 0.05, W + 0.3, 8), "#6B4423", { p: [0, 2.15, zc], r: [0, 0, Math.PI / 2] }));
      break;
    }
    case "palmArch": {
      posts(2.6, "#93633A", 0.15);
      solid.push(P(cyl(0.18, 0.18, W + 0.3, 10), "#A87442", { p: [0, 1.75, zc], r: [0, 0, Math.PI / 2] }, 0.1));
      for (let i = 0; i < span * 4; i++) solid.push(P(extrude([[0, 0], [0.4, 0.1], [0.8, -0.2], [0.4, -0.05]], 0.02, 0), "#3E9E45", { p: [-W / 2 + (i + 0.5) * (W / (span * 4)), 1.95, zc], r: [0, i * 1.3, -0.5] }));
      break;
    }
    case "bigRock":
    case "caveRock": {
      const c = name === "caveRock" ? "#5E4FA8" : "#C98B4F";
      solid.push(P(blob(1.0, 2, 0.18, variant), c, { p: [0, 1.0, zc], s: [1.0, 1.45, 0.85] }, 0.4));
      solid.push(P(blob(0.55, 1, 0.2, variant + 3), c, { p: [0.45, 0.4, zc + 0.25] }, 0.3));
      break;
    }
    case "archWall":
    case "doorWall": {
      solid.push(...mudBlock(W + 0.3, 3.0, 0.9, name === "doorWall" ? "#C98F57" : "#D7A266"));
      for (const g of solid) xf(g, { p: [0, 0, zc] });
      if (name === "doorWall") solid.push(P(rbox(1.0, 1.8, 0.1, 0.04), "#2E7D8A", { p: [0, 0.9, zc - 0.46] }, 0.1));
      else solid.push(P(extrude([[-0.5, 0], [0.5, 0], [0.5, 1.4], [0, 1.9], [-0.5, 1.4]], 0.1, 0), "#9A6338", { p: [0, 0, zc - 0.46] }));
      break;
    }
    case "quicksand":
    case "stream":
    case "well":
    case "chasm":
    case "skyGap": {
      // The hole itself is drawn by the track; here are its banks.
      const bank = { stream: "#8A6236", quicksand: "#B97E3A", well: "#8E6E4B", chasm: "#4B3A8F", skyGap: "#F2C75C" }[name]!;
      for (const z of [0, -len]) solid.push(P(rbox(W + 0.5, 0.16, 0.24, 0.06), bank, { p: [0, 0.04, z] }, 0.2));
      if (name === "stream") for (let i = 0; i < span * 2; i++) solid.push(P(blob(0.14, 1, 0.2, i), "#9AA3A8", { p: [-W / 2 + rng.range(0, W), 0.05, zc + rng.range(-0.6, 0.6)], s: [1, 0.5, 1] }));
      break;
    }
    case "rollingLog": {
      solid.push(P(cyl(0.5, 0.5, 1.7, 16), "#9A6338", { r: [0, 0, Math.PI / 2], p: [0, 0.5, zc] }, 0.1));
      for (const s of [-1, 1]) solid.push(P(cyl(0.46, 0.46, 0.03, 16), "#E3B57A", { r: [0, 0, Math.PI / 2], p: [s * 0.86, 0.5, zc] }, 0));
      break;
    }
    case "cart":
    case "handcart":
    case "minecart": {
      const body = name === "minecart" ? "#6E5BB8" : name === "cart" ? "#A8743F" : "#2E7D8A";
      solid.push(P(rbox(1.5, 0.75, 1.9, 0.06), body, { p: [0, 0.75, zc] }, 0.2));
      solid.push(P(rbox(1.56, 0.1, 1.96, 0.04), "#6B4423", { p: [0, 1.13, zc] }, 0));
      for (const sx of [-1, 1]) for (const sz of [-0.6, 0.6]) solid.push(...wheel(0.32, "#5A3A22").map((g) => xf(g, { p: [sx * 0.78, 0.32, zc + sz] })));
      if (name === "cart") for (let i = 0; i < 5; i++) solid.push(P(blob(0.28, 1, 0.15, i), i % 2 ? "#7A4A1E" : "#A0612C", { p: [rng.range(-0.4, 0.4), 1.25, zc + rng.range(-0.6, 0.6)], s: [1, 0.6, 1] }));
      if (name === "minecart") glow.push(...crystal(0.6, "#5EF2E1", variant).map((g) => xf(g, { p: [0, 1.1, zc] })));
      if (name === "handcart") for (let i = 0; i < 4; i++) solid.push(P(blob(0.25, 1, 0.2, i), ["#F2B630", "#E2473D", "#5DAA3A", "#F07A2A"][i], { p: [rng.range(-0.4, 0.4), 1.25, zc + rng.range(-0.5, 0.5)] }));
      break;
    }
    /* village */
    case "crate": {
      for (let i = 0; i < span; i++) {
        const x = -W / 2 + (i + 0.5) * (W / span);
        solid.push(P(rbox(1.25, 0.78, 0.9, 0.05), "#B5834F", { p: [x, 0.39, zc] }, 0.2));
        for (const y of [0.12, 0.66]) solid.push(P(box(1.28, 0.08, 0.93), "#8A5A33", { p: [x, y, zc] }, 0));
        solid.push(P(box(0.08, 0.6, 0.93), "#8A5A33", { p: [x, 0.39, zc], r: [0, 0, 0.6] }, 0));
      }
      break;
    }
    case "sacks": {
      for (let i = 0; i < span * 3; i++) solid.push(P(blob(0.3, 2, 0.08, i + variant), i % 2 ? "#E6CFA0" : "#D4B47C", { p: [-W / 2 + (i + 0.5) * (W / (span * 3)), 0.3 + (i % 2) * 0.12, zc + rng.range(-0.2, 0.2)], s: [1, 1.15, 0.9] }, 0.25));
      break;
    }
    case "dallah": {
      // A big friendly coffee pot (Arabic hospitality), on a tray.
      for (let i = 0; i < span; i++) {
        const x = -W / 2 + (i + 0.5) * (W / span);
        solid.push(P(cyl(0.6, 0.6, 0.06, 20), "#C9A15B", { p: [x, 0.03, zc] }));
        solid.push(P(lathe([[0.001, 0], [0.3, 0.02], [0.34, 0.25], [0.16, 0.45], [0.12, 0.55], [0.2, 0.62], [0.001, 0.78]], 16), "#E0B04A", { p: [x, 0.05, zc] }, 0.15));
        solid.push(P(tube([[x + 0.3, 0.3, zc], [x + 0.5, 0.45, zc], [x + 0.55, 0.7, zc]], 0.035, 8), "#E0B04A"));
        solid.push(P(tube([[x - 0.22, 0.5, zc], [x - 0.4, 0.4, zc], [x - 0.28, 0.15, zc]], 0.025, 8), "#B98A2E"));
      }
      break;
    }
    case "lanternLine": {
      posts(2.7, "#6B4423", 0.08);
      solid.push(P(tube([[-W / 2, 2.55, zc], [0, 2.1, zc], [W / 2, 2.55, zc]], 0.025, 16), "#6B4423"));
      const n = span * 3;
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + (i + 0.5) * (W / n);
        const y = 2.1 + Math.pow(x / (W / 2), 2) * 0.45 - 0.6;
        const l = lantern(["#FFB347", "#FF7A59", "#FFD34E"][i % 3]);
        solid.push(...l.solid.map((g) => xf(g, { p: [x, y, zc] })));
        glow.push(...l.glow.map((g) => xf(g, { p: [x, y, zc] })));
      }
      // A cloth valance so the bar reads clearly above the slide line.
      solid.push(P(box(W, 0.35, 0.05), "#E2473D", { p: [0, 1.25 + 0.05, zc] }, 0));
      break;
    }
    case "mudTower": {
      solid.push(...mudBlock(1.7, 3.4, 1.4, "#C98F57"));
      for (const g of solid) xf(g, { p: [0, 0, zc] });
      solid.push(P(rbox(0.6, 1.1, 0.08, 0.03), "#1E9E96", { p: [0, 0.55, zc - 0.72] }, 0));
      break;
    }
    /* crystal */
    case "crystalCluster": {
      for (let i = 0; i < span; i++) glow.push(...crystal(0.85, i % 2 ? "#8CF7E9" : "#E59CFF", variant + i).map((g) => xf(g, { p: [-W / 2 + (i + 0.5) * (W / span), 0, zc], s: [1.2, 0.85, 1] })));
      solid.push(P(blob(0.45, 1, 0.2, variant), "#5A4AA8", { p: [0, 0.1, zc], s: [W, 0.35, 1.2] }, 0.2));
      break;
    }
    case "crystalArch":
    case "stalactites": {
      posts(2.9, "#6E5BB8", 0.2);
      solid.push(P(rbox(W + 0.6, 0.5, 0.7, 0.15), "#6E5BB8", { p: [0, 2.0, zc] }, 0.2));
      for (let i = 0; i < span * 3; i++) {
        const x = -W / 2 + (i + 0.5) * (W / (span * 3));
        glow.push(P(cone(0.12, 0.42, 6), i % 2 ? "#8CF7E9" : "#E59CFF", { p: [x, 1.55, zc], r: [Math.PI, 0, 0] }, 0));
        if (name === "crystalArch") glow.push(P(cone(0.1, 0.4, 6), "#FFFFFF", { p: [x, 2.4, zc] }, 0));
      }
      break;
    }
    case "crystalPillar": {
      solid.push(P(blob(0.8, 1, 0.15, variant), "#5A4AA8", { p: [0, 0.3, zc], s: [1, 0.5, 1] }, 0.3));
      glow.push(...crystal(3.1, "#B98CFF", variant).map((g) => xf(g, { p: [0, 0.2, zc] })));
      break;
    }
    /* sky */
    case "cloudPuff": {
      for (let i = 0; i < span; i++) solid.push(...cloud(0.45, variant + i).map((g) => xf(g, { p: [-W / 2 + (i + 0.5) * (W / span), 0.42, zc], s: [1.05, 0.9, 0.8] })));
      break;
    }
    case "starBlock": {
      for (let i = 0; i < span; i++) {
        const x = -W / 2 + (i + 0.5) * (W / span);
        solid.push(P(rbox(1.1, 0.75, 0.8, 0.12), "#FFC43D", { p: [x, 0.38, zc] }, 0.15));
        glow.push(P(extrude(star(5, 0.25, 0.11), 0.06, 0.02), "#FFFFFF", { p: [x, 0.42, zc + 0.42] }, 0));
      }
      break;
    }
    case "rainbowArch": {
      const colors = ["#FF6B6B", "#FFA94D", "#FFD43B", "#69DB7C", "#4DABF7", "#9775FA"];
      colors.forEach((c, i) => solid.push(P(torus(W / 2 + 0.55 - i * 0.12, 0.07, 6, 32, Math.PI), c, { p: [0, 1.25, zc], s: [1, 0.8, 1] }, 0)));
      for (const s of [-1, 1]) solid.push(...cloud(0.42, s + 5).map((g) => xf(g, { p: [s * (W / 2 + 0.45), 0.6, zc], s: 0.8 })));
      solid.push(P(box(W + 0.3, 0.3, 0.06), "#FFFFFF", { p: [0, 1.2 + 0.05, zc] }, 0));
      break;
    }
    case "balloonLine": {
      posts(2.75, "#C5B9F2", 0.08);
      solid.push(P(box(W + 0.2, 0.32, 0.06), "#FF8FB1", { p: [0, 1.25 + 0.05, zc] }, 0));
      for (let i = 0; i < span * 4; i++) {
        const x = -W / 2 + (i + 0.5) * (W / (span * 4));
        solid.push(P(sphere(0.22, 12, 10), ["#FF6B6B", "#4DABF7", "#FFD43B", "#69DB7C"][i % 4], { p: [x, 2.05 + (i % 2) * 0.25, zc], s: [1, 1.2, 1] }, 0.05));
        solid.push(P(cyl(0.008, 0.008, 0.6, 3), "#FFFFFF", { p: [x, 1.6, zc] }));
      }
      break;
    }
    case "cloudTower":
    case "skyPillar": {
      if (name === "cloudTower") solid.push(...[0.6, 1.5, 2.4, 3.1].flatMap((y, i) => cloud(0.6 - i * 0.05, variant + i).map((g) => xf(g, { p: [0, y, zc], s: [0.75, 0.9, 0.75] }))));
      else {
        solid.push(P(cyl(0.6, 0.7, 3.2, 14), "#F4F1FF", { p: [0, 1.6, zc] }, 0.2));
        for (const y of [0.2, 3.1]) solid.push(P(rbox(1.6, 0.25, 1.6, 0.08), "#F2C75C", { p: [0, y, zc] }, 0.1));
      }
      break;
    }
    case "floatPlatform": {
      // A little hot-air balloon basket gliding towards you.
      solid.push(P(rbox(1.3, 0.8, 1.3, 0.12), "#C98B4F", { p: [0, 0.55, zc] }, 0.2));
      solid.push(P(sphere(0.85, 16, 12), "#FF6B6B", { p: [0, 2.4, zc], s: [1, 1.15, 1] }, 0.1));
      for (let i = 0; i < 4; i++) solid.push(P(cyl(0.015, 0.015, 1.2, 3), "#6B4423", { p: [Math.cos(i * 1.57 + 0.78) * 0.5, 1.45, zc + Math.sin(i * 1.57 + 0.78) * 0.5] }));
      solid.push(P(torus(0.86, 0.06, 6, 24), "#FFD43B", { p: [0, 2.4, zc], r: [Math.PI / 2, 0, 0] }, 0));
      break;
    }
    default:
      solid.push(P(rbox(W, 0.8, len, 0.1), "#ff00ff", { p: [0, 0.4, zc] }));
  }
  return { solid: merge(solid), glow: glow.length ? merge(glow) : undefined };
}

/* ------------------------------------------------------------ scenery */

export type SceneryKind = {
  name: string;
  geo: PropGeo;
  /** Distance from the track centre, as a range (metres). */
  side: [number, number];
  weight: number;
  scale: [number, number];
  sway?: boolean;
  /** Placement band: near props every few metres, far ones sparse. */
  band: "near" | "far";
};

const K = (name: string, parts: Part[] | { solid: Part[]; glow?: Part[] }, side: [number, number], weight: number, scale: [number, number] = [0.85, 1.2], band: "near" | "far" = "near", sway = false): SceneryKind => {
  const solid = Array.isArray(parts) ? parts : parts.solid;
  const glow = Array.isArray(parts) ? undefined : parts.glow;
  return { name, geo: { solid: merge(solid), glow: glow?.length ? merge(glow) : undefined }, side, weight, scale, sway, band };
};

export function sceneryFor(world: string): SceneryKind[] {
  switch (world) {
    case "forest":
      return [
        K("tree", [trunk(2.2, 0.3, "#8A5A33", 2), ...canopy(1.4, ["#4FA83D", "#6CC04A", "#3E8F33"], 3, 5).map((g) => xf(g, { p: [0, 2.8, 0] }))], [6, 14], 4, [0.9, 1.4], "near", true),
        K("giantTree", [trunk(5, 0.7, "#7E4F2C", 5), ...canopy(3.2, ["#3E8F33", "#4FA83D", "#5DAA3A", "#2F7A2C"], 6, 7).map((g) => xf(g, { p: [0, 6.2, 0] }))], [14, 30], 3, [0.9, 1.3], "far", true),
        K("roundTree", [trunk(1.6, 0.22, "#8A5A33", 8), P(blob(1.1, 1, 0.1, 9), "#7FCB5A", { p: [0, 2.3, 0], s: [1, 1.25, 1] })], [5.5, 12], 3, [0.8, 1.2], "near", true),
        K("bush", canopy(0.55, ["#4FA83D", "#6CC04A"], 11, 3), [4.6, 8], 5, [0.8, 1.3], "near", true),
        K("flowers", [...flower("#F58BB4", 1).map((g) => xf(g, { p: [0, 0, 0] })), ...flower("#FFFFFF", 2).map((g) => xf(g, { p: [0.3, 0, 0.2] })), ...flower("#B197FC", 3).map((g) => xf(g, { p: [-0.25, 0, -0.2] })), ...flower("#FFD34E", 4).map((g) => xf(g, { p: [0.1, 0, -0.4] }))], [4.3, 7], 6, [0.9, 1.3], "near", true),
        K("mushroom", [P(cyl(0.08, 0.1, 0.4, 8), "#FFF4DE", { p: [0, 0.2, 0] }), P(new THREE.SphereGeometry(0.28, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), "#E2473D", { p: [0, 0.38, 0], s: [1, 0.7, 1] }), ...[0, 1, 2].map((i) => P(sphere(0.04, 6, 4), "#FFFFFF", { p: [Math.cos(i * 2) * 0.15, 0.5, Math.sin(i * 2) * 0.15] }))], [4.5, 9], 2),
        K("mossRock", [P(blob(0.7, 1, 0.2, 21), "#9AA3A8", { s: [1.2, 0.7, 1] }), P(blob(0.5, 1, 0.2, 22), "#6CC04A", { p: [0, 0.35, 0], s: [1.2, 0.3, 1] })], [5, 12], 2),
        K("fence", [P(box(2.2, 0.08, 0.06), "#9A6338", { p: [0, 0.55, 0] }), P(box(2.2, 0.08, 0.06), "#9A6338", { p: [0, 0.3, 0] }), ...[-1, 0, 1].map((x) => P(cyl(0.05, 0.05, 0.75, 6), "#8A5A33", { p: [x, 0.37, 0] }))], [4.2, 4.4], 2, [1, 1]),
      ];
    case "desert":
      return [
        K("palm", palm(4.2, 1), [5.5, 13], 4, [0.85, 1.25], "near", true),
        K("palmTall", palm(6.5, 2), [12, 26], 3, [0.9, 1.3], "far", true),
        K("dune", [P(blob(4, 1, 0.08, 3), "#E9B967", { s: [1.6, 0.35, 1] }, 0.12)], [16, 40], 4, [0.8, 1.6], "far"),
        K("rock", [P(blob(0.8, 1, 0.22, 4), "#D49A5A", { s: [1.3, 0.8, 1] }, 0.3)], [5, 12], 2),
        K("shrub", canopy(0.45, ["#8FA95A", "#A7B86A"], 5, 3), [4.5, 9], 4, [0.8, 1.2], "near", true),
        K("tent", [P(cone(1.6, 1.6, 4), "#5A3A2A", { p: [0, 0.8, 0], r: [0, Math.PI / 4, 0], s: [1.4, 1, 1] }), P(box(0.9, 0.9, 0.05), "#B23A2E", { p: [0, 0.45, -1.15] })], [8, 16], 1, [0.9, 1.2]),
        K("oasis", [P(cyl(2.2, 2.2, 0.06, 24), "#2FB7A8", { p: [0, 0.03, 0] }, 0), P(torus(2.2, 0.25, 6, 24), "#C98B4F", { p: [0, 0.05, 0], r: [Math.PI / 2, 0, 0] }), ...palm(3.6, 9).map((g) => xf(g, { p: [1.8, 0, 1] })), ...palm(3.2, 10).map((g) => xf(g, { p: [-1.6, 0, -1.2] }))], [12, 22], 1, [1, 1.2], "far", true),
        K("jarPair", [P(lathe([[0.001, 0], [0.2, 0.02], [0.28, 0.25], [0.24, 0.5], [0.12, 0.62], [0.001, 0.62]], 12), "#C2703D"), P(lathe([[0.001, 0], [0.15, 0.02], [0.2, 0.18], [0.17, 0.38], [0.08, 0.45], [0.001, 0.45]], 12), "#D98A4E", { p: [0.4, 0, 0.1] })], [4.5, 7], 2),
      ];
    case "village":
      return [
        K("house", [...mudBlock(3.4, 2.8, 3, "#C98F57"), P(rbox(0.8, 1.5, 0.08, 0.03), "#2E7D8A", { p: [0, 0.75, -1.52] })], [6.5, 9], 4, [0.9, 1.15]),
        K("houseTall", [...mudBlock(3, 4.2, 3, "#D7A266"), ...mudBlock(1.6, 1.4, 1.6, "#D7A266").map((g) => xf(g, { p: [0.4, 4.2, 0] })), P(rbox(0.8, 1.5, 0.08, 0.03), "#B23A2E", { p: [0, 0.75, -1.52] })], [7, 10], 3, [0.9, 1.1]),
        K("tower", [P(cyl(1.0, 1.35, 5.5, 14), "#C98F57", { p: [0, 2.75, 0] }, 0.25), ...Array.from({ length: 10 }, (_, i) => P(extrude([[-0.15, 0], [0.15, 0], [0, 0.3]], 0.12, 0), "#C98F57", { p: [Math.cos((i / 10) * Math.PI * 2) * 0.95, 5.5, Math.sin((i / 10) * Math.PI * 2) * 0.95], r: [0, -(i / 10) * Math.PI * 2 + Math.PI / 2, 0] }))], [10, 18], 1, [0.9, 1.2], "far"),
        K("palm", palm(4.6, 4), [6, 14], 2, [0.9, 1.2], "near", true),
        K("lanternPost", (() => {
          const l = lantern();
          return { solid: [P(cyl(0.05, 0.07, 2.2, 6), "#6B4423", { p: [0, 1.1, 0] }), ...l.solid.map((g) => xf(g, { p: [0, 2.1, 0] }))], glow: l.glow.map((g) => xf(g, { p: [0, 2.1, 0] })) };
        })(), [4.4, 4.6], 3, [1, 1]),
        K("stall", [P(box(1.8, 0.9, 1.0), "#9A6338", { p: [0, 0.45, 0] }), ...[0, 1, 2, 3, 4, 5].map((i) => P(box(0.3, 0.06, 1.2), i % 2 ? "#E2473D" : "#FFF4DE", { p: [-0.75 + i * 0.3, 2.0, 0], r: [0.25, 0, 0] })), ...[-0.85, 0.85].map((x) => P(cyl(0.04, 0.04, 2.0, 6), "#6B4423", { p: [x, 1.0, 0] })), ...[0, 1, 2].map((i) => P(blob(0.22, 1, 0.1, i), ["#F2B630", "#5DAA3A", "#F07A2A"][i], { p: [-0.5 + i * 0.5, 1.0, 0] }))], [5.5, 7], 2),
        K("baskets", [P(cyl(0.3, 0.24, 0.35, 12), "#C9A15B", { p: [0, 0.18, 0] }), P(sphere(0.26, 10, 8), "#7A3B1E", { p: [0, 0.33, 0], s: [1, 0.4, 1] }), P(cyl(0.25, 0.2, 0.3, 12), "#C9A15B", { p: [0.55, 0.15, 0.2] })], [4.5, 6], 2),
      ];
    case "crystal":
      return [
        K("crystals", { solid: [P(blob(0.6, 1, 0.2, 31), "#5A4AA8", { s: [1.3, 0.4, 1] })], glow: crystal(2.2, "#B98CFF", 32) }, [5, 11], 4, [0.8, 1.4]),
        K("crystalsTeal", { solid: [P(blob(0.5, 1, 0.2, 33), "#4B3A8F", { s: [1.3, 0.4, 1] })], glow: crystal(1.6, "#8CF7E9", 34) }, [4.6, 9], 4, [0.8, 1.3]),
        K("mountain", [P(cone(6, 12, 7), "#7C6AD6", { p: [0, 6, 0] }, 0.35), P(cone(2.2, 3, 7), "#F4F1FF", { p: [0, 10.6, 0] }, 0)], [26, 50], 3, [0.8, 1.5], "far"),
        K("peak", [P(cone(3.2, 7, 6), "#9A86E6", { p: [0, 3.5, 0] }, 0.35)], [14, 26], 3, [0.8, 1.3], "far"),
        K("glowShroom", { solid: [P(cyl(0.06, 0.08, 0.5, 8), "#E9E2FF", { p: [0, 0.25, 0] })], glow: [P(new THREE.SphereGeometry(0.26, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), "#5EF2E1", { p: [0, 0.48, 0], s: [1, 0.6, 1] }, 0)] }, [4.4, 8], 3),
        K("rock", [P(blob(0.9, 1, 0.22, 35), "#6E5BB8", { s: [1.2, 0.8, 1] }, 0.3)], [5, 13], 2),
      ];
    default:
      return [
        K("island", [P(cone(2.2, 3, 8), "#9C7A5A", { p: [0, -1.5, 0], r: [Math.PI, 0, 0] }, 0.3), P(cyl(2.3, 2.3, 0.45, 12), "#8EDB7A", { p: [0, 0.1, 0] }, 0.1), trunk(1.4, 0.15, "#8A5A33", 41), P(blob(0.8, 1, 0.1, 42), "#7FCB5A", { p: [0, 1.9, 0] })], [9, 22], 3, [0.8, 1.4], "far", true),
        K("islandBig", [P(cone(5, 6, 9), "#9C7A5A", { p: [0, -3, 0], r: [Math.PI, 0, 0] }, 0.3), P(cyl(5.1, 5.1, 0.7, 14), "#8EDB7A", { p: [0, 0.2, 0] }, 0.1), ...canopy(1.6, ["#5FA859", "#7FCB5A"], 43, 4).map((g) => xf(g, { p: [1.2, 2.2, 0.6] })), ...[0, 1].flatMap((i) => [trunk(1.6, 0.18, "#8A5A33", 44 + i)].map((g) => xf(g, { p: [1.2 + i * 0.4, 0.4, 0.6] })))], [24, 45], 2, [0.8, 1.3], "far", true),
        K("cloud", cloud(1.2, 45), [6, 20], 4, [0.7, 1.6], "near"),
        K("balloon", [P(sphere(0.7, 14, 12), "#FFD43B", { p: [0, 2.2, 0], s: [1, 1.2, 1] }, 0.1), P(rbox(0.5, 0.4, 0.5, 0.06), "#C98B4F", { p: [0, 0.9, 0] }), P(torus(0.71, 0.05, 6, 20), "#FF6B6B", { p: [0, 2.2, 0], r: [Math.PI / 2, 0, 0] }, 0)], [10, 24], 1, [0.8, 1.2], "far"),
        K("rainbow", ["#FF6B6B", "#FFA94D", "#FFD43B", "#69DB7C", "#4DABF7", "#9775FA"].map((c, i) => P(torus(8 - i * 0.35, 0.18, 6, 40, Math.PI), c, {}, 0)), [30, 50], 1, [0.8, 1.2], "far"),
        K("starPost", { solid: [P(cyl(0.05, 0.06, 1.6, 6), "#F4F1FF", { p: [0, 0.8, 0] })], glow: [P(extrude(star(5, 0.28, 0.12), 0.07, 0.02), "#FFD34E", { p: [0, 1.85, 0] }, 0)] }, [4.4, 4.6], 2, [1, 1]),
      ];
  }
}

/** Cosmetic decorations along the path edges (bought in the shop). */
export function decorGeo(id: string): PropGeo | null {
  if (id === "decor-flowers") return { solid: merge([...flower("#F58BB4", 61), ...flower("#FFFFFF", 62).map((g) => xf(g, { p: [0.25, 0, 0.15] })), ...flower("#FFD34E", 63).map((g) => xf(g, { p: [-0.2, 0, -0.18] }))]) };
  if (id === "decor-balloons")
    return { solid: merge([P(cyl(0.008, 0.008, 1.2, 3), "#FFFFFF", { p: [0, 0.6, 0] }), P(sphere(0.2, 12, 10), "#4DABF7", { p: [0, 1.35, 0], s: [1, 1.2, 1] }, 0.05), P(sphere(0.18, 12, 10), "#FF6B6B", { p: [0.18, 1.2, 0.1], s: [1, 1.2, 1] }, 0.05), P(cyl(0.006, 0.006, 1.1, 3), "#FFFFFF", { p: [0.09, 0.55, 0.05], r: [0, 0, -0.15] })]) };
  if (id === "decor-lanterns") {
    const l = lantern("#FFB347");
    return { solid: merge([P(cyl(0.035, 0.05, 1.0, 6), "#6B4423", { p: [0, 0.5, 0] }), ...l.solid.map((g) => xf(g, { p: [0, 0.9, 0] }))]), glow: merge(l.glow.map((g) => xf(g, { p: [0, 0.9, 0] }))) };
  }
  return null;
}

/* ------------------------------------------------------- collectibles */

export function coinGeo(): Part {
  const rim = P(lathe([[0.001, -0.06], [0.3, -0.06], [0.34, -0.03], [0.34, 0.03], [0.3, 0.06], [0.001, 0.06]], 24), "#F7C23C", { r: [Math.PI / 2, 0, 0] }, 0);
  const face = P(extrude(star(5, 0.17, 0.08), 0.13, 0.02), "#FFE07A", {}, 0);
  return merge([rim, face]);
}

/** Three gems, each a different shape as well as colour. */
export function gemGeo(i: number): Part {
  if (i === 0) return P(new THREE.OctahedronGeometry(0.32, 0), "#FF4D6D", { s: [0.85, 1.15, 0.85] }, 0);
  if (i === 1) return merge([P(cone(0.32, 0.4, 8), "#4DABF7", { r: [Math.PI, 0, 0], p: [0, -0.1, 0] }, 0), P(cyl(0.22, 0.32, 0.14, 8), "#74C0FC", { p: [0, 0.17, 0] }, 0)]);
  return P(cyl(0.24, 0.24, 0.5, 6), "#51CF66", {}, 0);
}

export function keyGeo(): Part {
  return merge([
    P(torus(0.17, 0.05, 8, 20), "#F7C23C", { p: [0, 0.3, 0] }, 0),
    P(cyl(0.045, 0.045, 0.55, 8), "#F7C23C", { p: [0, -0.1, 0] }, 0),
    P(box(0.16, 0.06, 0.06), "#F7C23C", { p: [0.08, -0.3, 0] }, 0),
    P(box(0.12, 0.06, 0.06), "#F7C23C", { p: [0.06, -0.18, 0] }, 0),
    P(sphere(0.06, 8, 6), "#FF4D6D", { p: [0, 0.3, 0] }, 0),
  ]);
}

/** Icons inside the power-up bubbles. */
export function powerIconGeo(power: string): Part {
  switch (power) {
    case "magnet":
      return merge([P(torus(0.2, 0.08, 8, 16, Math.PI), "#E2473D", { r: [0, 0, Math.PI] }, 0), ...[-1, 1].map((s) => P(cyl(0.08, 0.08, 0.12, 10), "#E9ECEF", { p: [s * 0.2, 0.06, 0] }, 0))]);
    case "shield":
      return P(extrude([[0, 0.3], [0.25, 0.22], [0.24, -0.05], [0, -0.3], [-0.24, -0.05], [-0.25, 0.22]], 0.08, 0.03), "#2F7BEA", {}, 0);
    case "boots":
      return merge([P(rbox(0.18, 0.32, 0.18, 0.05), "#5DAA3A", { p: [0, 0.06, 0] }, 0), P(rbox(0.3, 0.12, 0.2, 0.05), "#5DAA3A", { p: [0.07, -0.12, 0] }, 0), P(extrude([[0, 0], [0.2, 0.12], [0.3, 0.05], [0.18, 0.0]], 0.03, 0), "#FFFFFF", { p: [-0.1, 0.1, 0], r: [0, 0, 2.4] }, 0)]);
    case "doubler":
      return merge([P(cyl(0.22, 0.22, 0.06, 20), "#F7C23C", { p: [-0.07, 0, 0.04], r: [Math.PI / 2, 0, 0] }, 0), P(cyl(0.22, 0.22, 0.06, 20), "#FFD34E", { p: [0.07, 0.04, -0.04], r: [Math.PI / 2, 0, 0] }, 0)]);
    case "wings":
      return merge([-1, 1].map((s) => P(extrude([[0, 0], [0.18, 0.12], [0.34, 0.1], [0.26, 0.0], [0.3, -0.07], [0.12, -0.08]], 0.04, 0.02), "#FFFFFF", { s: [s, 1, 1] }, 0)));
    default:
      return merge([P(cyl(0.24, 0.24, 0.07, 20), "#8D6BE8", { r: [Math.PI / 2, 0, 0] }, 0), P(cyl(0.19, 0.19, 0.08, 20), "#FFFFFF", { r: [Math.PI / 2, 0, 0] }, 0), P(box(0.03, 0.14, 0.1), "#26213F", { p: [0, 0.06, 0] }, 0), P(box(0.11, 0.03, 0.1), "#26213F", { p: [0.05, 0, 0] }, 0)]);
  }
}

/** Checkpoint arch: two posts, a rope of flags and lanterns. */
export function checkpointGeo(): PropGeo {
  const W = 8.6;
  const solid: Part[] = [];
  const glow: Part[] = [];
  for (const s of [-1, 1]) {
    solid.push(P(cyl(0.16, 0.2, 3.6, 10), "#8A5A33", { p: [s * W / 2, 1.8, 0] }, 0.3));
    solid.push(P(sphere(0.25, 12, 10), "#F7C84C", { p: [s * W / 2, 3.7, 0] }));
  }
  solid.push(P(tube([[-W / 2, 3.4, 0], [0, 2.9, 0], [W / 2, 3.4, 0]], 0.03, 20), "#6B4423"));
  for (let i = 0; i < 9; i++) {
    const x = -W / 2 + (i + 0.5) * (W / 9);
    const y = 2.9 + Math.pow(x / (W / 2), 2) * 0.5 - 0.05;
    solid.push(P(extrude([[-0.2, 0], [0.2, 0], [0, -0.42]], 0.02, 0), ["#E2473D", "#F7C84C", "#1E9E96", "#2F7BEA"][i % 4], { p: [x, y, 0] }));
  }
  for (const s of [-1, 1]) {
    const l = lantern("#FFD34E");
    solid.push(...l.solid.map((g) => xf(g, { p: [s * (W / 2 - 0.35), 2.6, 0] })));
    glow.push(...l.glow.map((g) => xf(g, { p: [s * (W / 2 - 0.35), 2.6, 0] })));
  }
  return { solid: merge(solid), glow: merge(glow) };
}

/** The finish: a treasure gate with a chest. */
export function finishGeo(): PropGeo {
  const W = 9.4;
  const solid: Part[] = [];
  const glow: Part[] = [];
  for (const s of [-1, 1]) {
    solid.push(P(rbox(0.9, 4.6, 0.9, 0.1), "#E0B04A", { p: [s * W / 2, 2.3, 0] }, 0.25));
    solid.push(P(cone(0.6, 0.9, 4), "#E2473D", { p: [s * W / 2, 5.05, 0], r: [0, Math.PI / 4, 0] }));
  }
  solid.push(P(rbox(W + 0.9, 0.8, 0.7, 0.1), "#E0B04A", { p: [0, 4.4, 0] }, 0.1));
  solid.push(P(rbox(W - 1, 0.5, 0.75, 0.1), "#1E9E96", { p: [0, 4.4, 0] }, 0));
  glow.push(P(extrude(star(5, 0.55, 0.24), 0.14, 0.04), "#FFF1A8", { p: [0, 5.3, 0] }, 0));
  // Treasure chest beyond the gate.
  solid.push(P(rbox(1.6, 0.9, 1.0, 0.08), "#9A6338", { p: [0, 0.45, -16] }, 0.2));
  solid.push(P(new THREE.CylinderGeometry(0.5, 0.5, 1.6, 16, 1, false, 0, Math.PI), "#B5834F", { p: [0, 0.9, -16], r: [0, 0, Math.PI / 2] }, 0));
  for (const x of [-0.6, 0.6]) solid.push(P(box(0.12, 1.42, 1.06), "#F7C23C", { p: [x, 0.7, -16] }, 0));
  glow.push(P(sphere(0.6, 12, 10), "#FFE07A", { p: [0, 1.1, -16], s: [1.6, 0.6, 1] }, 0));
  return { solid: merge(solid), glow: merge(glow) };
}

/** Portal between worlds in the endless run. */
export function portalGeo(): PropGeo {
  return { solid: merge([P(torus(4.6, 0.35, 10, 40, Math.PI), "#F7C84C", { p: [0, 0.1, 0] }, 0)]), glow: merge([P(torus(4.2, 0.12, 6, 40, Math.PI), "#FFFFFF", { p: [0, 0.1, 0] }, 0)]) };
}
