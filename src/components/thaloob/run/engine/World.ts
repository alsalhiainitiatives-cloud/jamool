/**
 * The environment around the track: sky, sun, clouds, distant horizon, the
 * ground and path (long planes whose textures scroll with the run), and the
 * scenery on both sides, drawn with one InstancedMesh per prop kind.
 *
 * Scenery is placed in fixed "slots" along the track; each slot's prop,
 * offset, size and rotation come from a hash of its index, so the world is
 * the same every time you pass and needs no storage. Only slots inside the
 * view window get instances. In endless runs the world can change at a
 * portal; colours blend over a second and new slots use the new world.
 */
import * as THREE from "three";
import { LANE_WIDTH } from "@/lib/thaaloob-run/config";
import { hashSeed, makeRng } from "@/lib/thaaloob-run/rng";
import { worldById, worlds, type Palette, type WorldId } from "@/lib/thaaloob-run/worlds";
import { basic, patch, shared, toon } from "./materials";
import { decorGeo, sceneryFor, type SceneryKind } from "./props";
import { cloudTexture, groundTexture, horizonTexture, pathTexture, softTexture } from "./textures";

const NEAR_STEP = 3.4;
const FAR_STEP = 13;

type KindMeshes = { kind: SceneryKind; solid: THREE.InstancedMesh; glow?: THREE.InstancedMesh; n: number };

export class World {
  /** Scenery: moves with the run (placed at z = -s). */
  readonly group = new THREE.Group();
  /** Path and ground: stay put; their textures scroll instead. */
  readonly floor = new THREE.Group();
  /** Things that stay with the camera (infinitely far). */
  readonly sky = new THREE.Group();
  readonly hemi: THREE.HemisphereLight;
  readonly sun: THREE.DirectionalLight;
  readonly fog: THREE.Fog;
  private skyMat: THREE.ShaderMaterial;
  private horizon: THREE.Mesh;
  private horizonMat: THREE.MeshBasicMaterial;
  private clouds: THREE.Sprite[] = [];
  private path: THREE.Mesh;
  private pathMat: THREE.MeshToonMaterial;
  private ground: THREE.Mesh[] = [];
  private groundMat: THREE.MeshToonMaterial;
  private curbs: THREE.Mesh[] = [];
  private curbMat: THREE.MeshToonMaterial;
  private kinds = new Map<WorldId, KindMeshes[]>();
  private decor: { id: string; solid?: THREE.InstancedMesh; glow?: THREE.InstancedMesh } = { id: "decor-none" };
  private lastSlot = Number.NaN;
  private lastFarSlot = Number.NaN;
  private palette: Palette;
  private target: Palette;
  private blend = 1;
  current: WorldId = "forest";
  lanes = 3;
  /** 0 … 1: how much scenery to draw (performance). */
  density = 1;
  viewDistance = 230;
  /** Metres of scenery kept behind the player (more for the finish camera). */
  private behindM = 30;
  get behind() {
    return this.behindM;
  }
  set behind(v: number) {
    if (v !== this.behindM) {
      this.behindM = v;
      this.lastSlot = Number.NaN;
    }
  }
  private worldAt: (s: number) => WorldId = () => this.current;
  private sceneryMat: THREE.Material;
  private swayMat: THREE.Material;
  private glowMat: THREE.Material;

  constructor() {
    const w = worlds[0];
    this.palette = { ...w.palette };
    this.target = w.palette;

    // Sky dome with a vertical gradient and a soft sun glow.
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        top: { value: new THREE.Color(w.palette.skyTop) },
        bottom: { value: new THREE.Color(w.palette.skyBottom) },
        sun: { value: new THREE.Color(w.palette.sun) },
        sunDir: { value: new THREE.Vector3(-0.35, 0.32, -1).normalize() },
      },
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 top; uniform vec3 bottom; uniform vec3 sun; uniform vec3 sunDir; varying vec3 vDir;
        void main(){ float h = clamp(vDir.y * 1.6 + 0.12, 0.0, 1.0); vec3 c = mix(bottom, top, pow(h, 0.8));
        float s = max(dot(normalize(vDir), sunDir), 0.0); c += sun * (pow(s, 220.0) * 0.8 + pow(s, 12.0) * 0.12);
        gl_FragColor = vec4(c, 1.0); }`,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(420, 24, 16), this.skyMat);
    dome.renderOrder = -10;
    this.sky.add(dome);

    // Horizon silhouettes on a ring.
    this.horizonMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.BackSide });
    this.horizon = new THREE.Mesh(new THREE.CylinderGeometry(330, 330, 95, 48, 1, true), this.horizonMat);
    this.horizon.position.y = 8;
    this.horizon.renderOrder = -9;
    this.sky.add(this.horizon);

    const rng = makeRng(77);
    const cloudMat = new THREE.SpriteMaterial({ map: cloudTexture(), transparent: true, depthWrite: false, fog: false, opacity: 0.95 });
    for (let i = 0; i < 14; i++) {
      const c = new THREE.Sprite(cloudMat);
      const a = rng.range(-1.2, 1.2) + (rng.chance(0.5) ? 0 : Math.PI);
      const d = rng.range(160, 300);
      c.position.set(Math.sin(a) * d, rng.range(35, 110), -Math.cos(a) * d);
      const s = rng.range(40, 90);
      c.scale.set(s, s / 2, 1);
      c.renderOrder = -8;
      this.clouds.push(c);
      this.sky.add(c);
    }
    const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTexture(), color: "#fff6dc", transparent: true, opacity: 0.55, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    sunGlow.position.set(-120, 110, -330);
    sunGlow.scale.set(46, 46, 1);
    this.sky.add(sunGlow);

    // Lights.
    this.hemi = new THREE.HemisphereLight(w.palette.hemiSky, w.palette.hemiGround, 0.95);
    this.sun = new THREE.DirectionalLight("#fff4df", 1.05);
    this.sun.position.set(-6, 10, -8);
    this.fog = new THREE.Fog(w.palette.fog, 60, 260);

    // Path and ground: long, finely segmented strips so the bend is smooth.
    this.pathMat = toon("path", { map: pathTexture(w.id, w.palette.path, w.palette.pathEdge), rim: false }) as THREE.MeshToonMaterial;
    this.pathMat = this.pathMat.clone() as THREE.MeshToonMaterial;
    patch(this.pathMat, { rim: false });
    this.path = new THREE.Mesh(new THREE.PlaneGeometry(1, 340, 1, 170), this.pathMat);
    this.path.rotation.x = -Math.PI / 2;
    this.path.position.set(0, 0, -150);
    this.floor.add(this.path);

    this.groundMat = toon("ground-base", { map: groundTexture(w.id, w.palette.ground, w.palette.groundDeep), rim: false }).clone() as THREE.MeshToonMaterial;
    patch(this.groundMat, { rim: false });
    for (const s of [-1, 1]) {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(160, 340, 8, 170), this.groundMat);
      g.rotation.x = -Math.PI / 2;
      g.position.set(s * 82, -0.03, -150);
      this.ground.push(g);
      this.floor.add(g);
    }
    this.curbMat = toon("curb-base", { color: w.palette.pathEdge, rim: false }).clone() as THREE.MeshToonMaterial;
    patch(this.curbMat, { rim: false });
    for (const s of [-1, 1]) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 340, 1, 1, 170), this.curbMat);
      c.position.set(0, 0.06, -150);
      c.userData.side = s;
      this.curbs.push(c);
      this.floor.add(c);
    }

    this.sceneryMat = toon("scenery", { vertexColors: true });
    this.swayMat = toon("scenery-sway", { vertexColors: true, sway: true });
    this.glowMat = basic("glow", { vertexColors: true, toneMapped: false });
    this.setLanes(3);
  }

  setLanes(n: number) {
    this.lanes = n;
    const half = (n * LANE_WIDTH) / 2 + 0.55;
    this.path.scale.x = half * 2;
    for (const c of this.curbs) c.position.x = (c.userData.side as number) * (half + 0.2);
    for (const [i, g] of this.ground.entries()) g.position.x = (i ? 1 : -1) * (80 + half);
    this.lastSlot = Number.NaN;
  }

  /** Sets the world now (menus, level start) or blends to it (portal). */
  setWorld(id: WorldId, instant = true) {
    const w = worldById(id);
    this.current = id;
    this.target = w.palette;
    this.blend = instant ? 1 : 0;
    if (instant) this.palette = { ...w.palette };
    this.pathMat.map = pathTexture(id, w.palette.path, w.palette.pathEdge);
    this.pathMat.needsUpdate = true;
    this.groundMat.map = groundTexture(id, w.palette.ground, w.palette.groundDeep);
    this.groundMat.needsUpdate = true;
    // In the sky the cloud sea sits well below the floating road and glows softly.
    for (const g of this.ground) g.position.y = id === "sky" ? -2.2 : -0.03;
    this.groundMat.emissive.set(id === "sky" ? "#9fb7e0" : "#000000");
    this.pathMat.emissive.set(id === "sky" ? "#4d4a66" : "#000000");
    this.curbMat.color.set(w.palette.pathEdge);
    this.horizonMat.map = horizonTexture(id, { far: mix(w.palette.fog, w.palette.groundDeep, 0.45), near: mix(w.palette.fog, w.palette.groundDeep, 0.7), accent: w.palette.accent });
    this.horizonMat.map.repeat.set(3, 1);
    this.horizonMat.map.wrapT = THREE.ClampToEdgeWrapping;
    this.horizonMat.needsUpdate = true;
    this.ensureKinds(id);
    this.lastSlot = Number.NaN;
    this.lastFarSlot = Number.NaN;
    this.applyPalette();
  }

  setWorldFunction(f: (s: number) => WorldId) {
    this.worldAt = f;
    this.lastSlot = Number.NaN;
  }

  setDecor(id: string) {
    if (this.decor.id === id) return;
    for (const m of [this.decor.solid, this.decor.glow]) if (m) this.group.remove(m);
    this.decor = { id };
    const geo = decorGeo(id);
    if (geo) {
      this.decor.solid = new THREE.InstancedMesh(geo.solid, this.sceneryMat, 160);
      this.group.add(this.decor.solid);
      if (geo.glow) {
        this.decor.glow = new THREE.InstancedMesh(geo.glow, this.glowMat, 160);
        this.group.add(this.decor.glow);
      }
    }
    this.lastSlot = Number.NaN;
  }

  private ensureKinds(id: WorldId) {
    if (this.kinds.has(id)) return;
    const list = sceneryFor(id).map((kind) => {
      const cap = kind.band === "far" ? 60 : 160;
      const solid = new THREE.InstancedMesh(kind.geo.solid, kind.sway ? this.swayMat : this.sceneryMat, cap);
      solid.count = 0;
      solid.frustumCulled = false;
      this.group.add(solid);
      let glow: THREE.InstancedMesh | undefined;
      if (kind.geo.glow) {
        glow = new THREE.InstancedMesh(kind.geo.glow, this.glowMat, cap);
        glow.count = 0;
        glow.frustumCulled = false;
        this.group.add(glow);
      }
      return { kind, solid, glow, n: 0 };
    });
    this.kinds.set(id, list);
  }

  private applyPalette() {
    const p = this.palette;
    const u = this.skyMat.uniforms;
    (u.top.value as THREE.Color).set(p.skyTop);
    (u.bottom.value as THREE.Color).set(p.skyBottom);
    (u.sun.value as THREE.Color).set(p.sun);
    this.hemi.color.set(p.hemiSky);
    this.hemi.groundColor.set(p.hemiGround);
    this.fog.color.set(p.fog);
    this.horizonMat.color.set("#ffffff");
  }

  /** Per frame: scroll textures, blend colours, rebuild scenery when a slot passes. */
  update(s: number, dt: number) {
    const scroll = (m: THREE.MeshToonMaterial, tile: number, across: number) => {
      if (!m.map) return;
      m.map.repeat.set(across, 340 / tile);
      m.map.offset.y = (s / tile) % 1;
    };
    scroll(this.pathMat, LANE_WIDTH * this.lanes * 0.5, this.lanes * 0.5 > 1 ? 1.5 : 1);
    scroll(this.groundMat, 8, 20);

    if (this.blend < 1) {
      this.blend = Math.min(1, this.blend + dt / 1.4);
      const keys = Object.keys(this.target) as (keyof Palette)[];
      for (const k of keys) this.palette[k] = mix(this.palette[k], this.target[k], Math.min(1, dt * 3 + this.blend * 0.1));
      if (this.blend >= 1) this.palette = { ...this.target };
      this.applyPalette();
    }

    for (const c of this.clouds) {
      c.position.x += dt * 1.2;
      if (c.position.x > 320) c.position.x = -320;
    }

    const slot = Math.floor(s / NEAR_STEP);
    const farSlot = Math.floor(s / FAR_STEP);
    if (slot !== this.lastSlot || farSlot !== this.lastFarSlot) {
      this.lastSlot = slot;
      this.lastFarSlot = farSlot;
      this.rebuild(s);
    }
  }

  private rebuild(s: number) {
    for (const list of this.kinds.values()) for (const k of list) k.n = 0;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const v = new THREE.Vector3();
    const sc = new THREE.Vector3();
    const half = (this.lanes * LANE_WIDTH) / 2;
    const place = (band: "near" | "far", step: number) => {
      const from = Math.floor((s - this.behindM) / step);
      const to = Math.ceil((s + this.viewDistance) / step);
      for (let i = from; i <= to; i++) {
        for (const side of [-1, 1]) {
          const rng = makeRng(hashSeed(band, i, side));
          if (rng.next() > this.density * (band === "near" ? 0.92 : 0.8)) continue;
          const at = i * step + rng.range(0, step * 0.8);
          const wid = this.worldAt(at);
          this.ensureKinds(wid);
          const list = this.kinds.get(wid)!.filter((k) => k.kind.band === band);
          if (!list.length) continue;
          const weights: Record<string, number> = {};
          for (const k of list) weights[k.kind.name] = k.kind.weight;
          const name = rng.weighted(weights);
          const k = list.find((x) => x.kind.name === name)!;
          if (k.n >= k.solid.instanceMatrix.count) continue;
          const dist = half + rng.range(k.kind.side[0], k.kind.side[1]) - 3.6;
          const scale = rng.range(k.kind.scale[0], k.kind.scale[1]);
          v.set(side * Math.max(half + 0.9, dist), 0, -at);
          // Fences and posts line up with the road; others turn freely.
          const yaw = k.kind.side[1] - k.kind.side[0] < 0.5 ? Math.PI / 2 : rng.range(0, Math.PI * 2);
          e.set(0, yaw, 0);
          q.setFromEuler(e);
          sc.setScalar(scale);
          m.compose(v, q, sc);
          k.solid.setMatrixAt(k.n, m);
          k.glow?.setMatrixAt(k.n, m);
          k.n++;
        }
      }
    };
    place("near", NEAR_STEP);
    place("far", FAR_STEP);
    for (const list of this.kinds.values())
      for (const k of list) {
        k.solid.count = k.n;
        k.solid.instanceMatrix.needsUpdate = true;
        if (k.glow) {
          k.glow.count = k.n;
          k.glow.instanceMatrix.needsUpdate = true;
        }
      }
    // Cosmetic path decorations, every 6 m on both edges.
    if (this.decor.solid) {
      let n = 0;
      const from = Math.floor((s - this.behindM) / 6);
      const to = Math.ceil((s + 160) / 6);
      for (let i = from; i <= to && n < 158; i++) {
        for (const side of [-1, 1]) {
          v.set(side * (half + 0.95), 0.05, -i * 6 - (side > 0 ? 3 : 0));
          q.identity();
          sc.setScalar(1);
          m.compose(v, q, sc);
          this.decor.solid.setMatrixAt(n, m);
          this.decor.glow?.setMatrixAt(n, m);
          n++;
        }
      }
      this.decor.solid.count = n;
      this.decor.solid.instanceMatrix.needsUpdate = true;
      if (this.decor.glow) {
        this.decor.glow.count = n;
        this.decor.glow.instanceMatrix.needsUpdate = true;
      }
    }
  }

  get paletteNow() {
    return this.palette;
  }
}

function mix(a: string, b: string, k: number) {
  return `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
}

export const sharedUniforms = shared;
