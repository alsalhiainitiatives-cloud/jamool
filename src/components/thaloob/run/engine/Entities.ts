/**
 * Draws what the simulation knows about: obstacles, coins, gems, keys,
 * power-ups, checkpoints, the finish and portals. Objects are pooled and
 * re-used as the run moves on; coins are one InstancedMesh. Only items in
 * the view window exist in the scene.
 */
import * as THREE from "three";
import { laneX } from "@/lib/thaaloob-run/config";
import { powers } from "@/lib/thaaloob-run/powers";
import type { RunSim } from "@/lib/thaaloob-run/sim";
import { moverS, type Obstacle, type Pickup } from "@/lib/thaaloob-run/track";
import { worldById } from "@/lib/thaaloob-run/worlds";
import { basic, patch, shared, toon } from "./materials";
import { checkpointGeo, coinGeo, finishGeo, gemGeo, keyGeo, obstacleGeo, portalGeo, powerIconGeo, type PropGeo } from "./props";
import { hintTexture, holeTexture, softTexture } from "./textures";

const VIEW_BEHIND = 14;

type Pooled = { obj: THREE.Group; key: string; hitAt?: number; spin?: THREE.Object3D };

export class Entities {
  readonly group = new THREE.Group();
  private geoCache = new Map<string, PropGeo>();
  private pools = new Map<string, THREE.Group[]>();
  private live = new Map<number, Pooled>();
  private livePick = new Map<number, Pooled>();
  private liveMark = new Map<number, Pooled>();
  private coins: THREE.InstancedMesh;
  private coinGlow: THREE.InstancedMesh;
  private shadowMat: THREE.MeshBasicMaterial;
  private propMat: THREE.Material;
  private glowMat: THREE.Material;
  private hints: THREE.Mesh[] = [];
  private hintMats: Record<"up" | "down" | "side", THREE.Material>;
  viewAhead = 200;
  time = 0;
  showHints = false;
  /** Obstacle ids whose hint has already been announced (for the sound cue). */
  readonly hinted = new Set<number>();
  onHint?: (o: Obstacle) => void;

  constructor() {
    this.propMat = toon("props", { vertexColors: true });
    this.glowMat = basic("glow", { vertexColors: true, toneMapped: false });
    this.shadowMat = basic("blob-shadow", { map: softTexture(), color: "#000000", transparent: true, opacity: 0.28, depthWrite: false });
    const coinMat = toon("coin", { vertexColors: true, emissive: "#7a4a00", emissiveIntensity: 0.35 });
    this.coins = new THREE.InstancedMesh(coinGeo(), coinMat, 420);
    this.coins.count = 0;
    this.coins.frustumCulled = false;
    this.group.add(this.coins);
    const glow = basic("coin-glow", { map: softTexture(), color: "#FFD34E", transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending });
    this.coinGlow = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.1, 1.1), glow, 420);
    this.coinGlow.count = 0;
    this.coinGlow.frustumCulled = false;
    this.group.add(this.coinGlow);
    const hintMat = (k: "up" | "down" | "side") => basic(`hint-${k}`, { map: hintTexture(k), transparent: true, depthTest: false, depthWrite: false });
    this.hintMats = { up: hintMat("up"), down: hintMat("down"), side: hintMat("side") };
    const hintGeo = new THREE.PlaneGeometry(1, 1);
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(hintGeo, this.hintMats.up);
      sp.visible = false;
      sp.renderOrder = 5;
      this.hints.push(sp);
      this.group.add(sp);
    }
  }

  private geo(key: string, make: () => PropGeo) {
    let g = this.geoCache.get(key);
    if (!g) {
      g = make();
      this.geoCache.set(key, g);
    }
    return g;
  }

  private take(key: string, make: () => THREE.Group): THREE.Group {
    const pool = this.pools.get(key);
    const obj = pool?.pop() ?? make();
    obj.visible = true;
    this.group.add(obj);
    return obj;
  }

  private give(p: Pooled) {
    p.obj.removeFromParent();
    let pool = this.pools.get(p.key);
    if (!pool) this.pools.set(p.key, (pool = []));
    pool.push(p.obj);
  }

  private shadow(w: number, d: number) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), this.shadowMat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.02;
    return m;
  }

  private obstacleObj(o: Obstacle): Pooled {
    const w = worldById(o.world);
    const names = w.props[o.role];
    const name = names[o.variant % names.length];
    const span = o.role === "mover" ? 1 : o.span;
    const key = `${o.world}:${name}:${span}:${o.variant % 3}`;
    const obj = this.take(key, () => {
      const g = new THREE.Group();
      const geo = this.geo(key, () => obstacleGeo(name, o.role, span, o.variant % 3));
      const body = new THREE.Group();
      body.add(new THREE.Mesh(geo.solid, this.propMat));
      if (geo.glow) body.add(new THREE.Mesh(geo.glow, this.glowMat));
      g.add(body);
      const W = span * 2.4 - 0.7;
      if (o.role === "gap") {
        const water = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.6, o.len), holeMaterial(o.world));
        water.rotation.x = -Math.PI / 2;
        water.position.set(0, 0.015, -o.len / 2);
        g.add(water);
      } else {
        const sh = this.shadow(W + 0.6, o.len + 0.8);
        sh.position.z = -o.len / 2;
        g.add(sh);
      }
      g.userData.body = body;
      return g;
    });
    return { obj, key, spin: obj.userData.body as THREE.Object3D };
  }

  /** Per frame: sync the scene with the simulation's window. */
  update(sim: RunSim, dt: number, reduced: boolean) {
    this.time += dt;
    const s = sim.s;
    const lanes = sim.lanes;
    const from = s - VIEW_BEHIND;
    const to = s + this.viewAhead;

    /* obstacles */
    const seen = new Set<number>();
    const obs = sim.track.obstacles;
    for (let i = lowerBound(obs, from - 4); i < obs.length && obs[i].s < to; i++) {
      const o = obs[i];
      if (o.span > 1 && o.lane !== o.spanStart) continue;
      seen.add(o.id);
      let p = this.live.get(o.id);
      if (!p) {
        p = this.obstacleObj(o);
        this.live.set(o.id, p);
      }
      const center = o.role === "mover" ? o.lane : o.spanStart + (o.span - 1) / 2;
      const z = -moverS(o, s);
      p.obj.position.set(laneX(center, lanes), 0, z);
      const body = p.spin!;
      // Wide obstacles count as hit if any of their lanes was hit.
      let hit = sim.hit.has(o.id);
      if (!hit && o.span > 1) for (let k = 1; k < o.span && !hit; k++) hit = sim.hit.has(o.id + k);
      if (hit && p.hitAt === undefined) p.hitAt = this.time;
      if (!hit && p.hitAt !== undefined) p.hitAt = undefined;
      if (p.hitAt !== undefined && o.role !== "gap") {
        // Cartoon bonk: the obstacle hops aside and shrinks away.
        const k = Math.min(1, (this.time - p.hitAt) / 0.55);
        const dir = o.lane >= (lanes - 1) / 2 ? 1 : -1;
        body.position.set(o.span > 1 ? 0 : dir * k * 2.2, Math.sin(k * Math.PI) * 1.2, 0);
        body.rotation.set(0, 0, dir * -k * 1.2);
        body.scale.setScalar(o.span > 1 ? 1 - k * 0.15 : Math.max(0.01, 1 - k * k));
      } else {
        body.position.set(0, 0, 0);
        body.rotation.set(0, 0, 0);
        body.scale.setScalar(1);
        if (o.role === "mover" && o.from !== undefined && z > -o.from + 0.01 && !reduced) body.position.y = Math.abs(Math.sin(this.time * 9)) * 0.06;
      }
    }
    for (const [id, p] of this.live)
      if (!seen.has(id)) {
        this.live.delete(id);
        this.give(p);
      }

    /* coins and other pickups */
    const picks = sim.track.pickups;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const v = new THREE.Vector3();
    const one = new THREE.Vector3(1, 1, 1);
    const e = new THREE.Euler();
    let n = 0;
    const seenPick = new Set<number>();
    const px = sim.x;
    const py = sim.y + 0.8;
    for (let i = lowerBound(picks, from); i < picks.length && picks[i].s < to; i++) {
      const p = picks[i];
      if (sim.taken.has(p.id)) continue;
      let x = laneX(p.lane, lanes);
      let y = p.y;
      let z = -p.s;
      const pulled = sim.pulled.get(p.id);
      if (pulled !== undefined) {
        const k = 1 - pulled / 0.22;
        x += (px - x) * k;
        y += (py - y) * k;
        z += (-s - z) * k;
      }
      if (p.type === "coin") {
        if (n >= 420) continue;
        e.set(0, this.time * 3.2 + p.s * 0.35, 0);
        q.setFromEuler(e);
        v.set(x, y + Math.sin(this.time * 3 + p.s) * 0.06, z);
        m.compose(v, q, one);
        this.coins.setMatrixAt(n, m);
        q.identity();
        m.compose(v, q, one);
        this.coinGlow.setMatrixAt(n, m);
        n++;
        continue;
      }
      seenPick.add(p.id);
      let pl = this.livePick.get(p.id);
      if (!pl) {
        pl = this.pickupObj(p);
        this.livePick.set(p.id, pl);
      }
      pl.obj.position.set(x, y + Math.sin(this.time * 2.4 + p.s) * 0.12, z);
      if (pl.spin) pl.spin.rotation.y = this.time * 2;
    }
    this.coins.count = n;
    this.coins.instanceMatrix.needsUpdate = true;
    this.coinGlow.count = n;
    this.coinGlow.instanceMatrix.needsUpdate = true;
    for (const [id, p] of this.livePick)
      if (!seenPick.has(id)) {
        this.livePick.delete(id);
        this.give(p);
      }

    /* markers */
    const seenMark = new Set<number>();
    for (const mk of sim.track.markers) {
      if (mk.s < from - 10 || mk.s > to || mk.type === "sign") continue;
      seenMark.add(mk.id);
      let p = this.liveMark.get(mk.id);
      if (!p) {
        const key = `mark:${mk.type}`;
        const obj = this.take(key, () => {
          const g = new THREE.Group();
          const geo = this.geo(key, () => (mk.type === "checkpoint" ? checkpointGeo() : mk.type === "finish" ? finishGeo() : portalGeo()));
          g.add(new THREE.Mesh(geo.solid, this.propMat));
          if (geo.glow) g.add(new THREE.Mesh(geo.glow, this.glowMat));
          return g;
        });
        p = { obj, key };
        this.liveMark.set(mk.id, p);
      }
      p.obj.position.set(0, 0, -mk.s);
      p.obj.scale.set(lanes === 2 ? 0.8 : 1, 1, 1);
    }
    for (const [id, p] of this.liveMark)
      if (!seenMark.has(id)) {
        this.liveMark.delete(id);
        this.give(p);
      }

    /* hints for the little explorer */
    let h = 0;
    if (this.showHints) {
      for (let i = lowerBound(obs, s); i < obs.length && obs[i].s < s + 42 && h < this.hints.length; i++) {
        const o = obs[i];
        if (sim.hit.has(o.id) || o.s < s + 4) continue;
        const kind = o.role === "high" ? "down" : o.role === "low" || o.role === "gap" ? "up" : "side";
        const sp = this.hints[h++];
        sp.material = this.hintMats[kind];
        const pulse = reduced ? 1 : 1 + Math.sin(this.time * 6) * 0.08;
        sp.scale.setScalar(0.95 * pulse);
        sp.position.set(laneX(o.lane, lanes), o.role === "block" || o.role === "mover" ? 3.6 : o.role === "high" ? 3.2 : 2.0, -moverS(o, s) + 0.3);
        sp.visible = true;
        if (o.lane === sim.lane && !this.hinted.has(o.id) && o.s - s < 30) {
          this.hinted.add(o.id);
          this.onHint?.(o);
        }
      }
    }
    for (; h < this.hints.length; h++) this.hints[h].visible = false;
  }

  private pickupObj(p: Pickup): Pooled {
    const key = p.type === "power" ? `power:${p.power}` : p.type === "gem" ? `gem:${p.gem ?? 0}` : "key";
    const obj = this.take(key, () => {
      const g = new THREE.Group();
      const spin = new THREE.Group();
      g.add(spin);
      if (p.type === "power") {
        const color = powers.find((x) => x.id === p.power)?.color ?? "#ffffff";
        spin.add(new THREE.Mesh(powerIconGeo(p.power ?? "magnet"), toon(`power-${p.power}`, { vertexColors: true, emissive: color, emissiveIntensity: 0.25 })));
        const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16), bubbleMaterial(color));
        g.add(bubble);
      } else if (p.type === "gem") {
        spin.add(new THREE.Mesh(gemGeo(p.gem ?? 0), toon(`gem-${p.gem}`, { vertexColors: true, emissive: "#ffffff", emissiveIntensity: 0.18 })));
        g.add(glowPlane(["#FF4D6D", "#4DABF7", "#51CF66"][p.gem ?? 0], 1.6, 0.6));
      } else {
        spin.add(new THREE.Mesh(keyGeo(), toon("key", { vertexColors: true, emissive: "#7a4a00", emissiveIntensity: 0.4 })));
        g.add(glowPlane("#FFE07A", 2, 0.75));
      }
      g.userData.spin = spin;
      return g;
    });
    return { obj, key, spin: obj.userData.spin as THREE.Object3D };
  }

  clear() {
    for (const p of this.live.values()) this.give(p);
    for (const p of this.livePick.values()) this.give(p);
    for (const p of this.liveMark.values()) this.give(p);
    this.live.clear();
    this.livePick.clear();
    this.liveMark.clear();
    this.hinted.clear();
    this.coins.count = 0;
    this.coinGlow.count = 0;
    for (const h of this.hints) h.visible = false;
  }

  /** Scroll animated hole textures. */
  animate(dt: number) {
    for (const mat of holeMats.values()) if (mat.map) mat.map.offset.y -= dt * 0.25;
  }
}

const holeMats = new Map<string, THREE.MeshBasicMaterial>();
function holeMaterial(world: Obstacle["world"]) {
  let m = holeMats.get(world);
  if (!m) {
    const tex = holeTexture(world).clone();
    tex.needsUpdate = true;
    tex.repeat.set(2, 1);
    m = patch(new THREE.MeshBasicMaterial({ map: tex }), {});
    holeMats.set(world, m);
  }
  return m;
}

function glowPlane(color: string, size: number, opacity: number) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    basic(`glow-${color}-${opacity}`, { map: softTexture(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  m.position.z = 0.3;
  return m;
}

const bubbles = new Map<string, THREE.Material>();
function bubbleMaterial(color: string) {
  let m = bubbles.get(color);
  if (!m) {
    m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { color: { value: new THREE.Color(color) }, tbBend: shared.bend },
      vertexShader: `uniform vec2 tbBend; varying vec3 vN; varying vec3 vV; void main(){
        vec4 w = modelMatrix * vec4(position,1.0);
        float a = max(0.0, cameraPosition.z - w.z - 4.0); w.y -= tbBend.x * a * a; w.x += tbBend.y * a * a;
        vec4 mv = viewMatrix * w; vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 color; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.2); gl_FragColor = vec4(mix(color, vec3(1.0), 0.35), 0.12 + f * 0.75); }`,
    });
    bubbles.set(color, m);
  }
  return m;
}

function lowerBound<T extends { s: number }>(list: T[], s: number) {
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid].s < s) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
