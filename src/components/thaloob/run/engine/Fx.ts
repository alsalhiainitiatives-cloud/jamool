/**
 * Particles: dust under Thaloob's feet, sparkles when collecting, confetti,
 * cosmetic running trails and a little ambient life in each world
 * (butterflies, drifting sand, fireflies, crystal glints, sky sparkles).
 * Two point clouds (soft and additive) hold every particle; the CPU moves
 * them and the shader draws them with the same world bend as everything else.
 */
import * as THREE from "three";
import type { WorldId } from "@/lib/thaaloob-run/worlds";
import { shared } from "./materials";
import { softTexture, sparkleTexture } from "./textures";

type Sys = {
  points: THREE.Points;
  pos: Float32Array;
  col: Float32Array;
  size: Float32Array;
  alpha: Float32Array;
  vel: Float32Array;
  life: Float32Array;
  max: Float32Array;
  grav: Float32Array;
  base: Float32Array;
  wob: Float32Array;
  cap: number;
  next: number;
};

function makeSys(cap: number, tex: THREE.Texture, additive: boolean): Sys {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(cap * 3);
  const col = new Float32Array(cap * 3);
  const size = new Float32Array(cap);
  const alpha = new Float32Array(cap);
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("size", new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("alpha", new THREE.BufferAttribute(alpha, 1).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { map: { value: tex }, scale: { value: 400 }, tbBend: shared.bend },
    vertexShader: `attribute float size; attribute float alpha; attribute vec3 color; uniform float scale; uniform vec2 tbBend;
      varying vec3 vC; varying float vA;
      void main(){ vC = color; vA = alpha; vec4 w = modelMatrix * vec4(position, 1.0);
        float a = max(0.0, cameraPosition.z - w.z - 4.0); w.y -= tbBend.x * a * a; w.x += tbBend.y * a * a;
        vec4 mv = viewMatrix * w; gl_PointSize = size * scale / max(0.5, -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D map; varying vec3 vC; varying float vA;
      void main(){ vec4 t = texture2D(map, gl_PointCoord); if (t.a * vA < 0.01) discard; gl_FragColor = vec4(vC * t.rgb, t.a * vA); }`,
  });
  const points = new THREE.Points(g, mat);
  points.frustumCulled = false;
  return {
    points, pos, col, size, alpha,
    vel: new Float32Array(cap * 3), life: new Float32Array(cap), max: new Float32Array(cap).fill(1),
    grav: new Float32Array(cap), base: new Float32Array(cap), wob: new Float32Array(cap), cap, next: 0,
  };
}

const tmp = new THREE.Color();

export class Fx {
  readonly group = new THREE.Group();
  private soft: Sys;
  private spark: Sys;
  /** 0 … 1: particle budget (performance). */
  amount = 1;
  reduced = false;
  private ambientT = 0;
  private trailT = 0;

  constructor() {
    this.soft = makeSys(700, softTexture(), false);
    this.spark = makeSys(900, sparkleTexture(), true);
    this.group.add(this.soft.points, this.spark.points);
  }

  setPixelScale(h: number) {
    for (const s of [this.soft, this.spark]) (s.points.material as THREE.ShaderMaterial).uniforms.scale.value = h * 0.5;
  }

  private emit(sys: Sys, x: number, y: number, z: number, vx: number, vy: number, vz: number, color: THREE.ColorRepresentation, size: number, life: number, grav = 0, wob = 0) {
    const i = sys.next;
    sys.next = (sys.next + 1) % sys.cap;
    sys.pos.set([x, y, z], i * 3);
    sys.vel.set([vx, vy, vz], i * 3);
    tmp.set(color);
    sys.col.set([tmp.r, tmp.g, tmp.b], i * 3);
    sys.size[i] = size;
    sys.base[i] = size;
    sys.life[i] = life;
    sys.max[i] = life;
    sys.grav[i] = grav;
    sys.wob[i] = wob;
    sys.alpha[i] = 1;
  }

  private n(count: number) {
    return Math.max(1, Math.round(count * this.amount * (this.reduced ? 0.4 : 1)));
  }

  burst(kind: string, x: number, y: number, z: number, color = "#FFD34E") {
    const r = Math.random;
    switch (kind) {
      case "dust":
        for (let i = 0; i < this.n(2); i++) this.emit(this.soft, x + (r() - 0.5) * 0.3, y + 0.05, z + 0.2, (r() - 0.5) * 0.8, r() * 0.6, 1 + r(), color, 0.35 + r() * 0.25, 0.5);
        break;
      case "land":
        for (let i = 0; i < this.n(14); i++) {
          const a = (i / 14) * Math.PI * 2;
          this.emit(this.soft, x, y + 0.05, z, Math.cos(a) * 2.2, 0.4 + r() * 0.4, Math.sin(a) * 2.2, color, 0.45 + r() * 0.2, 0.55);
        }
        break;
      case "coin":
        for (let i = 0; i < this.n(7); i++) this.emit(this.spark, x, y, z, (r() - 0.5) * 3, 1 + r() * 2.5, (r() - 0.5) * 3, i % 2 ? "#FFF1A8" : "#FFD34E", 0.35 + r() * 0.2, 0.45, -4);
        break;
      case "gem":
      case "key":
      case "power":
        for (let i = 0; i < this.n(26); i++) {
          const a = r() * Math.PI * 2;
          const sp = 2 + r() * 3;
          this.emit(this.spark, x, y, z, Math.cos(a) * sp, (r() - 0.3) * 4, Math.sin(a) * sp, i % 3 ? color : "#FFFFFF", 0.4 + r() * 0.35, 0.8, -3);
        }
        break;
      case "bump":
        for (let i = 0; i < this.n(12); i++) this.emit(this.spark, x, y + 1, z, (r() - 0.5) * 4, r() * 3, (r() - 0.5) * 2, i % 2 ? "#FFFFFF" : "#FFD34E", 0.4, 0.5, -6);
        for (let i = 0; i < this.n(8); i++) this.emit(this.soft, x, y + 0.3, z, (r() - 0.5) * 3, r() * 1.5, (r() - 0.5) * 2, "#F3E6D2", 0.6, 0.7);
        break;
      case "shield":
        for (let i = 0; i < this.n(30); i++) {
          const a = (i / 30) * Math.PI * 2;
          this.emit(this.spark, x, y + 0.8, z, Math.cos(a) * 4, Math.sin(a) * 4, 0, "#74C0FC", 0.45, 0.6);
        }
        break;
      case "confetti":
        for (let i = 0; i < this.n(60); i++) this.emit(this.spark, x + (r() - 0.5) * 4, y + 3 + r() * 2, z + (r() - 0.5) * 2, (r() - 0.5) * 4, 2 + r() * 4, (r() - 0.5) * 3, ["#FF6B6B", "#FFD43B", "#69DB7C", "#4DABF7", "#B197FC"][i % 5], 0.45, 2.2, -5, 2);
        break;
    }
  }

  /** Cosmetic trail behind Thaloob. */
  trail(id: string, x: number, y: number, z: number, dt: number) {
    if (id === "trail-none") return;
    this.trailT += dt;
    const every = 0.035 / Math.max(0.3, this.amount);
    const r = Math.random;
    while (this.trailT > every) {
      this.trailT -= every;
      if (id === "trail-sparkle") this.emit(this.spark, x + (r() - 0.5) * 0.4, y + r() * 0.8, z + 0.3, 0, 0.3, 0.8, r() < 0.5 ? "#FFD34E" : "#FFF7D1", 0.3, 0.6);
      else if (id === "trail-leaves") this.emit(this.soft, x + (r() - 0.5) * 0.4, y + 0.3 + r() * 0.6, z + 0.3, (r() - 0.5) * 1.5, 0.5, 1, r() < 0.5 ? "#6CC04A" : "#A9E34B", 0.25, 0.9, -1, 3);
      else if (id === "trail-stars") this.emit(this.spark, x + (r() - 0.5) * 0.5, y + 0.2 + r() * 0.9, z + 0.3, 0, 0.6, 0.6, "#FFF1A8", 0.42, 0.7);
      else if (id === "trail-rainbow") {
        const colors = ["#FF6B6B", "#FFA94D", "#FFD43B", "#69DB7C", "#4DABF7", "#9775FA"];
        colors.forEach((c, k) => this.emit(this.spark, x, y + 0.25 + k * 0.08, z + 0.3, 0, 0, 0.2, c, 0.22, 0.45));
      }
    }
  }

  /** A few world-specific particles around the player. */
  ambient(world: WorldId, z: number, dt: number) {
    if (this.reduced) return;
    this.ambientT += dt * this.amount;
    const r = Math.random;
    while (this.ambientT > 0.12) {
      this.ambientT -= 0.12;
      const side = r() < 0.5 ? -1 : 1;
      const x = side * (4 + r() * 8);
      const zz = z - 15 - r() * 60;
      if (world === "forest") this.emit(this.spark, x, 0.8 + r() * 2, zz, (r() - 0.5) * 0.6, 0.2, (r() - 0.5) * 0.6, ["#FFB3D9", "#FFF3A6", "#B5E3FF"][Math.floor(r() * 3)], 0.35, 4, 0, 4);
      else if (world === "desert") this.emit(this.soft, x, 0.2 + r() * 0.8, zz, -side * (2 + r()), 0.1, 0, "#F6D9A6", 0.5, 2.5);
      else if (world === "village") this.emit(this.spark, x, 1 + r() * 2.5, zz, 0, 0.3, 0, "#FFC56B", 0.22, 3, 0, 2);
      else if (world === "crystal") this.emit(this.spark, x, 0.5 + r() * 3, zz, 0, 0.4, 0, r() < 0.5 ? "#8CF7E9" : "#E59CFF", 0.3, 2.5, 0, 1);
      else this.emit(this.spark, x, 0.5 + r() * 4, zz, 0, -0.2, 0, "#FFFFFF", 0.3, 3, 0, 1.5);
    }
  }

  update(dt: number) {
    for (const s of [this.soft, this.spark]) {
      const t = performance.now() / 1000;
      for (let i = 0; i < s.cap; i++) {
        if (s.life[i] <= 0) {
          if (s.alpha[i] !== 0) s.alpha[i] = 0;
          continue;
        }
        s.life[i] -= dt;
        const k = s.life[i] / s.max[i];
        s.vel[i * 3 + 1] += s.grav[i] * dt;
        const wob = s.wob[i] ? Math.sin(t * s.wob[i] * 3 + i) * s.wob[i] * 0.5 : 0;
        s.pos[i * 3] += (s.vel[i * 3] + wob) * dt;
        s.pos[i * 3 + 1] += s.vel[i * 3 + 1] * dt;
        s.pos[i * 3 + 2] += s.vel[i * 3 + 2] * dt;
        s.alpha[i] = Math.min(1, k * 2.2) * (k > 0.9 ? (1 - k) * 10 : 1);
        s.size[i] = s.base[i] * (0.6 + 0.6 * (1 - k));
      }
      const g = s.points.geometry;
      for (const n of ["position", "color", "size", "alpha"]) (g.getAttribute(n) as THREE.BufferAttribute).needsUpdate = true;
    }
  }

  clear() {
    for (const s of [this.soft, this.spark]) {
      s.life.fill(0);
      s.alpha.fill(0);
    }
  }
}
