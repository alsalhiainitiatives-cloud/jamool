/**
 * Geometry helpers: build a prop from simple soft shapes, colour each part
 * with vertex colours (a touch darker at the bottom for ambient occlusion),
 * then merge it into one mesh so a whole tree or house is a single draw call.
 */
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { makeRng } from "@/lib/thaaloob-run/rng";

export type Part = THREE.BufferGeometry;

type Xf = { p?: [number, number, number]; r?: [number, number, number]; s?: number | [number, number, number] };

const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpE = new THREE.Euler();
const tmpV = new THREE.Vector3();
const tmpS = new THREE.Vector3();

/** Positions, rotates and scales a geometry in place. */
export function xf(g: Part, t: Xf): Part {
  const s = t.s ?? 1;
  tmpS.set(...(typeof s === "number" ? ([s, s, s] as [number, number, number]) : s));
  tmpE.set(...(t.r ?? [0, 0, 0]));
  tmpQ.setFromEuler(tmpE);
  tmpV.set(...(t.p ?? [0, 0, 0]));
  tmpM.compose(tmpV, tmpQ, tmpS);
  g.applyMatrix4(tmpM);
  return g;
}

/**
 * Paints a geometry one colour, with a soft vertical gradient: `ao` darkens
 * the lowest point by that fraction, `top` brightens the highest.
 */
export function paint(g: Part, color: THREE.ColorRepresentation, ao = 0.22, top = 0.06): Part {
  const geo = g.index ? g.toNonIndexed() : g;
  const pos = geo.getAttribute("position");
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const h = Math.max(1e-4, bb.max.y - bb.min.y);
  const c = new THREE.Color(color);
  const out = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const k = (pos.getY(i) - bb.min.y) / h;
    const m = 1 - ao * (1 - k) + top * k;
    out[i * 3] = c.r * m;
    out[i * 3 + 1] = c.g * m;
    out[i * 3 + 2] = c.b * m;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(out, 3));
  if (!geo.getAttribute("uv")) geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2));
  return geo;
}

export function merge(parts: Part[]): Part {
  const clean = parts.map((p) => {
    const g = p.index ? p.toNonIndexed() : p;
    for (const name of Object.keys(g.attributes)) if (!["position", "normal", "uv", "color"].includes(name)) g.deleteAttribute(name);
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    return g;
  });
  const m = mergeGeometries(clean, false);
  if (!m) throw new Error("merge failed");
  m.computeBoundingSphere();
  return m;
}

/* ---------------------------------------------------------------- shapes */

export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
/** Box with rounded edges (looks hand-made, not like a crate primitive). */
export function rbox(w: number, h: number, d: number, r = 0.08, seg = 2) {
  const g = new THREE.BoxGeometry(w, h, d, seg + 2, seg + 2, seg + 2);
  const p = g.getAttribute("position");
  const hw = w / 2 - r;
  const hh = h / 2 - r;
  const hd = d / 2 - r;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i));
    const c = new THREE.Vector3(Math.max(-hw, Math.min(hw, v.x)), Math.max(-hh, Math.min(hh, v.y)), Math.max(-hd, Math.min(hd, v.z)));
    const n = v.clone().sub(c);
    if (n.lengthSq() > 0) n.normalize().multiplyScalar(r);
    p.setXYZ(i, c.x + n.x, c.y + n.y, c.z + n.z);
  }
  return smoothed(g);
}
export const sphere = (r: number, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
export const cyl = (rt: number, rb: number, h: number, seg = 14) => new THREE.CylinderGeometry(rt, rb, h, seg);
export const cone = (r: number, h: number, seg = 14) => new THREE.ConeGeometry(r, h, seg);
export const torus = (r: number, t: number, rs = 10, ts = 24, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, rs, ts, arc);

/** Organic lumpy sphere: canopies, rocks, clouds. */
export function blob(r: number, detail = 2, lump = 0.18, seed = 1) {
  const g = new THREE.IcosahedronGeometry(r, detail);
  const rng = makeRng(seed);
  const p = g.getAttribute("position");
  const offs = Array.from({ length: 4 }, () => [rng.range(0, 6), rng.range(0, 6), rng.range(0, 6), rng.range(1.2, 2.6)]);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i));
    const n = v.clone().normalize();
    let d = 0;
    for (const [a, b, c, f] of offs) d += Math.sin(n.x * f + a) * Math.sin(n.y * f + b) * Math.sin(n.z * f + c);
    v.multiplyScalar(1 + (d / offs.length) * lump * 2);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return smoothed(g);
}

/** Welds shared corners and recomputes normals for soft, rounded shading. */
export function smoothed(g: THREE.BufferGeometry) {
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  const m = mergeVertices(g, 1e-4);
  m.computeVertexNormals();
  return m;
}

/** Lathe from a 2D profile [radius, height][]. */
export function lathe(points: [number, number][], seg = 16) {
  return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), seg);
}

/** Flat extruded shape from a 2D outline (in the XY plane, depth along Z). */
export function extrude(outline: [number, number][], depth: number, bevel = 0.03) {
  const s = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -depth / 2);
  return g;
}

export function star(points: number, outer: number, inner: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    out.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return out;
}

/** A tube along a list of points (vines, ropes, handles). */
export function tube(points: [number, number, number][], r: number, seg = 24) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, seg, r, 8, false);
}
