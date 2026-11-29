/**
 * Thaloob in 3D, built from the approved character sheet
 * (design-source/originals/characters/Thaloub the Fennec Fox Character Sheet-1.png):
 * a big round head with very large ears (pink inside), navy round glasses,
 * big brown eyes, a cream muzzle and cheeks, a tuft on top, a teal bandana
 * with white dots, a slim orange body with a cream belly, dark-brown hands
 * and a huge fluffy tail with a cream tip.
 *
 * The figure is a hierarchy of joints; every animation is computed here from
 * the run state (no keyframe files), and states blend smoothly into each
 * other: idle, run, jump, slide, land, coin reaction, stumble, victory,
 * celebration and flying.
 */
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { itemById } from "@/lib/thaaloob-run/economy";
import type { Slot } from "@/lib/thaaloob-run/economy";
import { cone, cyl, extrude, sphere, star, torus } from "./geo";
import { patch, toon } from "./materials";
import { dotsTexture, grainTexture } from "./textures";

export type Mood = "run" | "idle" | "victory" | "celebrate" | "menu";

export type CharState = {
  mood: Mood;
  speed: number;
  grounded: boolean;
  vy: number;
  sliding: boolean;
  /** Sideways velocity (m/s) for leaning into lane changes. */
  vx: number;
  flying: boolean;
};

const ORANGE = "#EE7A2B";
const CREAM = "#FCE6C6";
const PINK = "#F49AA3";
const BROWN = "#5B321F";
const NAVY = "#1F3A78";

const smooth = (geo: THREE.BufferGeometry) => {
  geo.deleteAttribute("normal");
  geo.deleteAttribute("uv");
  const m = mergeVertices(geo, 1e-4);
  m.computeVertexNormals();
  return m;
};

/** Capsule along -Y starting at the joint, so rotations swing naturally. */
function limb(r: number, len: number, mat: THREE.Material) {
  const g = new THREE.CapsuleGeometry(r, len, 6, 12);
  g.translate(0, -len / 2, 0);
  return new THREE.Mesh(g, mat);
}

function pivot(parent: THREE.Object3D, x: number, y: number, z: number) {
  const o = new THREE.Group();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}

export class Thaloob {
  readonly root = new THREE.Group();
  private body = new THREE.Group();
  private hips: THREE.Group;
  private torso: THREE.Group;
  private head: THREE.Group;
  private ears: THREE.Group[] = [];
  private arms: { shoulder: THREE.Group; elbow: THREE.Group }[] = [];
  private legs: { hip: THREE.Group; knee: THREE.Group }[] = [];
  private tail: THREE.Group[] = [];
  private tailAngle: { x: number; y: number }[] = [];
  private eyes: THREE.Group[] = [];
  private mouth: THREE.Mesh;
  private brows: THREE.Mesh[] = [];
  private wings: THREE.Group;
  private dizzy: THREE.Group;
  private hatHolder: THREE.Group;
  private glassesMat: THREE.MeshToonMaterial;
  private bandanaMat: THREE.MeshToonMaterial;

  // Animation state.
  private phase = 0;
  private t = 0;
  private w = { run: 0, air: 0, slide: 0, idle: 1, victory: 0, fly: 0 };
  private squash = 0;
  private stumbleT = 0;
  private happyT = 0;
  private blinkT = 2;
  private lookT = 0;
  private look = { x: 0, y: 0, tx: 0, ty: 0 };
  private earTwitch = [0, 0];
  private lean = 0;
  private victoryT = 0;
  /** World-space anchor points for effects (feet dust, trail). */
  readonly feet: THREE.Object3D[] = [];
  readonly tailTip: THREE.Object3D;

  constructor() {
    const grain = grainTexture();
    const orange = toon("th-orange", { color: ORANGE, map: grain });
    const cream = toon("th-cream", { color: CREAM, map: grain });
    const pink = toon("th-pink", { color: PINK });
    const brown = toon("th-brown", { color: BROWN });
    const black = toon("th-black", { color: "#1A1311", rim: false });
    const white = toon("th-white", { color: "#FFFFFF", rim: false });
    const iris = toon("th-iris", { color: "#7B4119", rim: false });
    this.glassesMat = new THREE.MeshToonMaterial({ color: NAVY });
    this.bandanaMat = new THREE.MeshToonMaterial({ map: dotsTexture("#1E9E96", "#FFFFFF") });
    // These two change with cosmetics, so they are not shared from the cache.
    for (const m of [this.glassesMat, this.bandanaMat]) {
      m.gradientMap = (orange as THREE.MeshToonMaterial).gradientMap;
      patch(m, { rim: true });
    }

    this.root.add(this.body);
    this.hips = pivot(this.body, 0, 0.6, 0);

    /* torso */
    this.torso = pivot(this.hips, 0, 0, 0);
    const torsoGeo = smooth(
      new THREE.LatheGeometry(
        [
          [0.001, -0.06],
          [0.13, -0.03],
          [0.165, 0.08],
          [0.15, 0.2],
          [0.13, 0.3],
          [0.09, 0.38],
          [0.001, 0.4],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        18,
      ),
    );
    torsoGeo.scale(1, 1, 0.86);
    this.torso.add(new THREE.Mesh(torsoGeo, orange));
    const belly = new THREE.Mesh(smooth(sphere(0.1, 16, 12)), cream);
    belly.scale.set(1.05, 1.6, 0.6);
    belly.position.set(0, 0.15, -0.105);
    this.torso.add(belly);

    /* bandana */
    const scarf = new THREE.Mesh(torus(0.098, 0.036, 10, 24), this.bandanaMat);
    scarf.rotation.x = Math.PI / 2 - 0.25;
    scarf.position.set(0, 0.36, -0.01);
    this.torso.add(scarf);
    const flap = new THREE.Mesh(
      extrude(
        [
          [-0.13, 0],
          [0.13, 0],
          [0.0, -0.16],
        ],
        0.025,
        0.015,
      ),
      this.bandanaMat,
    );
    flap.position.set(0.0, 0.36, -0.115);
    flap.rotation.set(0.35, 0, 0.12);
    this.torso.add(flap);
    const knot = new THREE.Mesh(sphere(0.04, 10, 8), this.bandanaMat);
    knot.position.set(0.07, 0.355, -0.1);
    this.torso.add(knot);

    /* head */
    this.head = pivot(this.torso, 0, 0.4, -0.01);
    const skull = new THREE.Mesh(smooth(sphere(0.3, 28, 20)), orange);
    skull.scale.set(1.08, 0.95, 1);
    skull.position.y = 0.24;
    this.head.add(skull);
    const face = new THREE.Group();
    face.position.y = 0.24;
    this.head.add(face);
    // Cream lower face: muzzle and cheeks.
    const muzzle = new THREE.Mesh(smooth(sphere(0.14, 18, 14)), cream);
    muzzle.scale.set(1.15, 0.78, 1.3);
    muzzle.position.set(0, -0.085, -0.22);
    face.add(muzzle);
    for (const s of [-1, 1]) {
      const cheek = new THREE.Mesh(smooth(sphere(0.13, 16, 12)), cream);
      cheek.scale.set(1.15, 0.85, 0.9);
      cheek.position.set(s * 0.15, -0.1, -0.13);
      face.add(cheek);
      // Fur tufts pointing out of the cheeks.
      for (let k = 0; k < 2; k++) {
        const tuft = new THREE.Mesh(cone(0.06, 0.16, 8), k ? cream : orange);
        tuft.rotation.z = -s * (1.25 + k * 0.35);
        tuft.position.set(s * (0.3 + k * 0.01), -0.07 - k * 0.07, -0.02 + k * 0.02);
        face.add(tuft);
      }
    }
    const nose = new THREE.Mesh(smooth(sphere(0.042, 12, 10)), black);
    nose.scale.set(1.25, 0.85, 1);
    nose.position.set(0, -0.045, -0.395);
    face.add(nose);
    // An open "D" smile: the lower half of a flattened sphere, with a tongue.
    const mouthGeo = new THREE.SphereGeometry(0.075, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    this.mouth = new THREE.Mesh(mouthGeo, toon("th-mouth", { color: "#7E2424", rim: false, side: THREE.DoubleSide }));
    this.mouth.position.set(0, -0.125, -0.352);
    this.mouth.rotation.x = -0.35;
    this.mouth.scale.set(1.05, 1, 0.45);
    face.add(this.mouth);
    const tongue = new THREE.Mesh(sphere(0.045, 12, 8), toon("th-tongue", { color: "#F2808A", rim: false }));
    tongue.position.set(0, -0.05, -0.006);
    tongue.scale.set(1, 0.5, 0.7);
    this.mouth.add(tongue);
    // Eyes.
    for (const s of [-1, 1]) {
      const eye = new THREE.Group();
      eye.position.set(s * 0.112, 0.035, -0.262);
      eye.rotation.y = s * -0.32;
      const sclera = new THREE.Mesh(sphere(0.092, 18, 14), white);
      sclera.scale.set(0.92, 1.08, 0.5);
      eye.add(sclera);
      const ir = new THREE.Mesh(sphere(0.07, 16, 12), iris);
      ir.scale.set(1, 1.1, 0.4);
      ir.position.set(0, -0.002, -0.031);
      eye.add(ir);
      const pupil = new THREE.Mesh(sphere(0.042, 12, 10), black);
      pupil.scale.set(1, 1.1, 0.4);
      pupil.position.set(0, -0.002, -0.049);
      eye.add(pupil);
      const shine = new THREE.Mesh(sphere(0.021, 8, 6), white);
      shine.position.set(0.022 * -s, 0.028, -0.06);
      eye.add(shine);
      const shine2 = new THREE.Mesh(sphere(0.008, 8, 6), white);
      shine2.position.set(-0.02 * -s, -0.026, -0.06);
      eye.add(shine2);
      face.add(eye);
      this.eyes.push(eye);
      // Brows.
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.075, 4, 8), brown);
      brow.rotation.z = Math.PI / 2 - s * 0.28;
      brow.position.set(s * 0.12, 0.175, -0.235);
      face.add(brow);
      this.brows.push(brow);
    }
    // Glasses: two round navy frames, a bridge and arms back to the ears.
    for (const s of [-1, 1]) {
      const ring = new THREE.Mesh(torus(0.098, 0.014, 8, 32), this.glassesMat);
      ring.position.set(s * 0.118, 0.035, -0.325);
      ring.rotation.y = s * -0.28;
      face.add(ring);
      const arm = new THREE.Mesh(cyl(0.01, 0.01, 0.27, 6), this.glassesMat);
      arm.rotation.x = Math.PI / 2;
      arm.rotation.z = s * 0.3;
      arm.position.set(s * 0.255, 0.05, -0.18);
      face.add(arm);
    }
    const bridge = new THREE.Mesh(torus(0.03, 0.011, 6, 12, Math.PI), this.glassesMat);
    bridge.position.set(0, 0.06, -0.36);
    face.add(bridge);
    // Hair tuft.
    for (let k = 0; k < 3; k++) {
      const tuft = new THREE.Mesh(cone(0.045, 0.16, 8), orange);
      tuft.position.set((k - 1) * 0.045, 0.27, -0.1 + k * 0.01);
      tuft.rotation.set(-0.5, 0, (k - 1) * -0.5);
      face.add(tuft);
    }
    // Ears: very large, pink inside.
    const earGeo = smooth(cone(0.2, 0.62, 18));
    earGeo.translate(0, 0.31, 0);
    earGeo.scale(1, 1, 0.42);
    const innerGeo = smooth(cone(0.14, 0.47, 16));
    innerGeo.translate(0, 0.26, 0);
    innerGeo.scale(1, 1, 0.25);
    for (const s of [-1, 1]) {
      const ear = pivot(face, s * 0.17, 0.17, 0.02);
      ear.rotation.set(-0.12, 0, -s * 0.5);
      ear.add(new THREE.Mesh(earGeo, orange));
      const inner = new THREE.Mesh(innerGeo, pink);
      inner.position.set(0, 0.02, -0.045);
      ear.add(inner);
      this.ears.push(ear);
    }
    this.hatHolder = pivot(face, 0, 0.27, -0.02);

    /* arms */
    for (const s of [-1, 1]) {
      const shoulder = pivot(this.torso, s * 0.15, 0.3, -0.01);
      shoulder.add(limb(0.05, 0.16, orange));
      const elbow = pivot(shoulder, 0, -0.19, 0);
      elbow.add(limb(0.045, 0.13, orange));
      const hand = new THREE.Mesh(smooth(sphere(0.06, 12, 10)), brown);
      hand.scale.set(0.9, 1, 0.85);
      hand.position.y = -0.2;
      elbow.add(hand);
      this.arms.push({ shoulder, elbow });
    }

    /* legs */
    for (const s of [-1, 1]) {
      const hip = pivot(this.hips, s * 0.085, 0, 0.0);
      hip.add(limb(0.068, 0.18, orange));
      const knee = pivot(hip, 0, -0.27, 0);
      knee.add(limb(0.055, 0.2, orange));
      const foot = new THREE.Mesh(smooth(sphere(0.07, 14, 10)), cream);
      foot.scale.set(0.95, 0.62, 1.55);
      foot.position.set(0, -0.29, -0.05);
      knee.add(foot);
      const toe = new THREE.Mesh(cyl(0.006, 0.006, 0.06, 4), brown);
      toe.rotation.x = Math.PI / 2;
      toe.position.set(0, -0.27, -0.14);
      knee.add(toe);
      const anchor = new THREE.Object3D();
      anchor.position.set(0, -0.32, 0);
      knee.add(anchor);
      this.feet.push(anchor);
      this.legs.push({ hip, knee });
    }

    /* tail: three smooth, overlapping sections; the last one is cream */
    let parent: THREE.Object3D = this.hips;
    const sections: { pts: [number, number][]; mat: THREE.Material; len: number }[] = [
      { pts: [[0.001, -0.02], [0.07, 0.02], [0.12, 0.12], [0.15, 0.24], [0.13, 0.32], [0.001, 0.34]], mat: orange, len: 0.2 },
      { pts: [[0.001, -0.06], [0.15, 0.0], [0.21, 0.14], [0.21, 0.3], [0.17, 0.4], [0.001, 0.42]], mat: orange, len: 0.3 },
      { pts: [[0.001, -0.07], [0.15, -0.02], [0.16, 0.08], [0.12, 0.18], [0.05, 0.27], [0.001, 0.3]], mat: cream, len: 0.22 },
    ];
    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      const seg = pivot(parent, 0, i === 0 ? -0.04 : sections[i - 1].len, i === 0 ? 0.12 : 0);
      const geo = smooth(new THREE.LatheGeometry(sec.pts.map(([x, y]) => new THREE.Vector2(x, y)), 18));
      geo.scale(1, 1, 0.85);
      seg.add(new THREE.Mesh(geo, sec.mat));
      // Fur tufts along the edge break up the silhouette.
      for (let k = 0; k < 3; k++) {
        const tuft = new THREE.Mesh(cone(0.05, 0.12, 6), sec.mat);
        const a = (k / 3) * Math.PI * 2 + i;
        tuft.position.set(Math.cos(a) * 0.15, 0.18, Math.sin(a) * 0.13);
        tuft.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2);
        seg.add(tuft);
      }
      this.tail.push(seg);
      this.tailAngle.push({ x: 0, y: 0 });
      parent = seg;
    }
    this.tailTip = new THREE.Object3D();
    this.tailTip.position.y = 0.3;
    this.tail[this.tail.length - 1].add(this.tailTip);

    /* wings (power-up) */
    this.wings = new THREE.Group();
    const wingMat = toon("th-wing", { color: "#FFFFFF", emissive: "#BDEBFF", emissiveIntensity: 0.35 });
    const feather = extrude(
      [
        [0, 0],
        [0.18, 0.1],
        [0.42, 0.18],
        [0.62, 0.16],
        [0.5, 0.06],
        [0.58, 0.0],
        [0.42, -0.06],
        [0.48, -0.12],
        [0.28, -0.12],
        [0.1, -0.08],
      ],
      0.03,
      0.02,
    );
    for (const s of [-1, 1]) {
      const wp = pivot(this.wings, s * 0.08, 0, 0);
      const m = new THREE.Mesh(feather, wingMat);
      m.scale.set(s, 1, 1);
      wp.add(m);
    }
    this.wings.position.set(0, 0.28, 0.12);
    this.wings.visible = false;
    this.torso.add(this.wings);

    /* dizzy stars for stumbles */
    this.dizzy = new THREE.Group();
    const starGeo = extrude(star(5, 0.06, 0.028), 0.02, 0.008);
    for (let i = 0; i < 3; i++) {
      const st = new THREE.Mesh(starGeo, toon("th-star", { color: "#FFD34E", emissive: "#FFB000", emissiveIntensity: 0.4 }));
      this.dizzy.add(st);
    }
    this.dizzy.position.y = 0.62;
    this.dizzy.visible = false;
    this.head.add(this.dizzy);

    this.root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.frustumCulled = false;
    });
  }

  /* ------------------------------------------------------------ cosmetics */

  setLook(equip: Record<Slot, string>) {
    const g = itemById(equip.glasses);
    this.glassesMat.color.set(g?.color ?? NAVY);
    const b = itemById(equip.bandana);
    this.bandanaMat.map = dotsTexture(b?.color ?? "#1E9E96", b?.color2 ?? "#FFFFFF");
    this.bandanaMat.needsUpdate = true;
    this.hatHolder.clear();
    const hat = equip.hat !== "hat-none" ? itemById(equip.hat) : undefined;
    if (hat) this.hatHolder.add(makeHat(hat.id, hat.color, hat.color2 ?? "#ffffff"));
  }

  /* ------------------------------------------------------------ reactions */

  stumble() {
    this.stumbleT = 1;
  }
  happy() {
    this.happyT = 0.35;
  }
  land(hard: boolean) {
    this.squash = hard ? 1 : 0.6;
  }
  startVictory() {
    this.victoryT = 0;
  }

  /* ------------------------------------------------------------- animate */

  update(dt: number, st: CharState, reduced: boolean) {
    this.t += dt;
    const t = this.t;
    const k = (rate: number) => 1 - Math.exp(-rate * dt);
    const target = {
      run: st.mood === "run" && st.grounded && !st.sliding && !st.flying ? 1 : 0,
      air: st.mood === "run" && !st.grounded && !st.flying ? 1 : 0,
      slide: st.mood === "run" && st.sliding ? 1 : 0,
      idle: st.mood === "idle" || st.mood === "menu" ? 1 : 0,
      victory: st.mood === "victory" || st.mood === "celebrate" ? 1 : 0,
      fly: st.flying && st.mood === "run" ? 1 : 0,
    };
    for (const key of Object.keys(this.w) as (keyof typeof this.w)[]) this.w[key] += (target[key] - this.w[key]) * k(14);
    const w = this.w;

    const cadence = 2.1 + st.speed * 0.11;
    this.phase += dt * cadence * Math.PI * 2 * (st.mood === "run" ? 1 : 0);
    const ph = this.phase;
    const s1 = Math.sin(ph);
    const c1 = Math.cos(ph);

    // Blink and look around.
    this.blinkT -= dt;
    let lid = 1;
    if (this.blinkT < 0.12) lid = Math.abs(this.blinkT - 0.06) / 0.06;
    if (this.blinkT < 0) this.blinkT = 2.5 + Math.random() * 3;
    this.lookT -= dt;
    if (this.lookT < 0) {
      this.lookT = 1.5 + Math.random() * 2.5;
      this.look.tx = w.idle > 0.5 ? (Math.random() - 0.5) * 0.7 : 0;
      this.look.ty = w.idle > 0.5 ? (Math.random() - 0.4) * 0.3 : 0;
      if (Math.random() < 0.5) this.earTwitch[Math.random() < 0.5 ? 0 : 1] = 1;
    }
    this.look.x += (this.look.tx - this.look.x) * k(4);
    this.look.y += (this.look.ty - this.look.y) * k(4);
    this.earTwitch = this.earTwitch.map((e) => Math.max(0, e - dt * 3));

    if (this.stumbleT > 0) this.stumbleT = Math.max(0, this.stumbleT - dt * 0.9);
    if (this.happyT > 0) this.happyT = Math.max(0, this.happyT - dt);
    this.squash = Math.max(0, this.squash - dt * 6);
    if (w.victory > 0.01) this.victoryT += dt;

    // Lean into lane changes.
    this.lean += (Math.max(-0.35, Math.min(0.35, -st.vx * 0.035)) - this.lean) * k(10);

    /* body */
    const bob = w.run * Math.abs(s1) * 0.07 + w.idle * Math.sin(t * 2.2) * 0.008;
    const vHop = w.victory * Math.max(0, Math.sin(this.victoryT * 6)) * 0.32 * (this.victoryT < 2.2 ? 1 : 0.35);
    this.body.position.y = bob + vHop - w.slide * 0.3;
    const stretch = w.air * Math.max(-0.08, Math.min(0.1, st.vy * 0.012));
    const sq = this.squash * 0.18;
    this.body.scale.set(1 + sq * 0.6 - stretch * 0.4, 1 - sq + stretch, 1 + sq * 0.6 - stretch * 0.4);
    const wobble = this.stumbleT > 0 && !reduced ? Math.sin(t * 22) * 0.35 * this.stumbleT : 0;
    this.body.rotation.set(-w.fly * 1.25, wobble + w.victory * Math.sin(this.victoryT * 2.5) * 0.25, this.lean * (1 - w.slide));
    if (st.mood === "celebrate") this.body.rotation.y += this.victoryT * 4 * Math.max(0, 1 - this.victoryT / 1.6);

    /* torso and head */
    this.torso.rotation.x = -w.run * 0.22 - w.air * 0.1 + w.slide * 0.75 + w.idle * Math.sin(t * 1.1) * 0.02;
    this.torso.rotation.z = w.run * s1 * 0.05;
    this.torso.scale.setScalar(1 + w.idle * Math.sin(t * 2.2) * 0.012);
    this.head.rotation.x = w.run * 0.12 + w.air * 0.05 - w.slide * 0.55 + w.fly * 0.9 + this.look.y - this.happyT * 0.4 + w.victory * -0.15;
    this.head.rotation.y = this.look.x + w.run * s1 * 0.04;
    this.head.rotation.z = w.run * -s1 * 0.05 + w.idle * Math.sin(t * 0.9) * 0.05 + w.victory * Math.sin(this.victoryT * 5) * 0.12;
    const pop = 1 + this.happyT * 0.18;
    this.head.scale.setScalar(pop);

    /* face */
    const smile = Math.max(this.happyT * 2.5, w.victory, w.air * 0.6, this.stumbleT > 0 ? 0.9 : 0);
    this.mouth.scale.y = 0.6 + smile * 0.5;
    for (const e of this.eyes) e.scale.y = Math.max(0.08, lid * (1 - w.victory * 0.65 * (Math.sin(this.victoryT * 3) > 0 ? 1 : 0.3)));
    for (const [i, b] of this.brows.entries()) b.position.y = 0.165 + smile * 0.02 + (this.stumbleT > 0 ? 0.025 : 0) + (i ? 0 : 0);

    /* ears: swept back by speed, flop with each step, twitch when idle */
    this.ears.forEach((ear, i) => {
      const s = i ? 1 : -1;
      ear.rotation.x = -0.12 + w.run * (0.35 + Math.sin(ph * 2 + i) * 0.08) + w.slide * 0.8 + w.air * (st.vy > 0 ? -0.1 : 0.4) + w.fly * 1.2 - this.earTwitch[i] * 0.25;
      ear.rotation.z = -s * (0.5 + w.run * 0.12 + w.slide * 0.2 + this.earTwitch[i] * 0.2 + w.victory * Math.sin(this.victoryT * 9 + i) * 0.15);
    });

    /* arms */
    this.arms.forEach(({ shoulder, elbow }, i) => {
      const s = i ? 1 : -1;
      const swing = (i ? 1 : -1) * s1;
      let x = w.run * swing * 0.95 + w.air * 2.3 - w.slide * 0.9 + w.fly * 2.9 + w.idle * (0.06 + Math.sin(t * 1.4 + i) * 0.04);
      let z = s * (0.12 + w.air * 0.55 + w.slide * 0.5 + w.idle * 0.04);
      if (w.victory > 0.01) {
        x = x * (1 - w.victory) + w.victory * 2.75;
        z = z * (1 - w.victory) + w.victory * s * (0.45 + Math.sin(this.victoryT * 12 + i * 2) * 0.25);
      }
      if (this.stumbleT > 0) {
        x += Math.sin(t * 25 + i * 2) * 1.2 * this.stumbleT;
        z += s * this.stumbleT * 0.8;
      }
      shoulder.rotation.set(x, 0, z);
      elbow.rotation.x = (w.run * (0.95 + Math.max(0, swing) * 0.3) + w.air * 0.4 + w.idle * 0.15 + w.victory * 0.2 + w.slide * 0.3 + w.fly * 0.1);
    });

    /* legs */
    this.legs.forEach(({ hip, knee }, i) => {
      const swing = (i ? -1 : 1) * s1;
      const lift = Math.max(0, (i ? 1 : -1) * c1);
      hip.rotation.x = w.run * swing * 0.95 + w.air * (i ? 0.9 : 0.5) + w.slide * 1.45 - w.fly * 0.25 + w.victory * (vHop > 0.05 ? 0.5 : 0);
      knee.rotation.x = -(w.run * (lift * 1.5 + 0.15) + w.air * (i ? 1.5 : 1.0) + w.slide * 0.15 + w.fly * 0.35 + w.victory * (vHop > 0.05 ? 0.9 : 0.05) + w.idle * 0.03);
      hip.rotation.z = (i ? 1 : -1) * (w.slide * 0.15 + w.idle * 0.02);
    });

    /* tail: each segment chases its target with lag, so it swings naturally */
    const wag = w.victory * Math.sin(t * 14) * 0.5 + w.idle * Math.sin(t * 1.6) * 0.3 + w.run * Math.sin(ph) * 0.3 + this.happyT * Math.sin(t * 30) * 0.6;
    this.tail.forEach((seg, i) => {
      const curlBase = i === 0 ? 1.5 : -0.45;
      // Running: the tail lifts and swings out to the side so it never hides Thaloob from the camera behind him.
      const tx = curlBase + w.run * (i === 0 ? -0.35 : 0.05) + w.slide * (i === 0 ? 0.4 : 0.05) + w.air * (st.vy > 0 ? -0.15 : -0.3) + w.fly * (i === 0 ? 0.6 : 0.04);
      const ty = wag * (0.3 + i * 0.12) + (i === 0 ? (w.run + w.air) * 0.55 : 0);
      const a = this.tailAngle[i];
      const rate = 14 - i * 3;
      a.x += (tx - a.x) * k(rate);
      a.y += (ty - a.y) * k(rate);
      seg.rotation.set(a.x, a.y, 0);
    });

    /* wings and dizzy stars */
    this.wings.visible = w.fly > 0.05;
    if (this.wings.visible) {
      const flap = Math.sin(t * 12) * 0.6;
      this.wings.children.forEach((wp, i) => {
        wp.rotation.set(0, (i ? -1 : 1) * (0.5 + flap * 0.5), (i ? 1 : -1) * (0.3 + flap));
      });
      this.wings.scale.setScalar(Math.min(1, w.fly * 1.2));
    }
    this.dizzy.visible = this.stumbleT > 0.05;
    if (this.dizzy.visible) {
      this.dizzy.children.forEach((s, i) => {
        const a = t * 6 + (i * Math.PI * 2) / 3;
        s.position.set(Math.cos(a) * 0.28, Math.sin(a * 2) * 0.03, Math.sin(a) * 0.28);
        s.rotation.y = t * 8;
      });
    }
  }
}

function makeHat(id: string, a: string, b: string): THREE.Object3D {
  const g = new THREE.Group();
  const ma = toon(`hat-${id}-a`, { color: a });
  const mb = toon(`hat-${id}-b`, { color: b });
  if (id === "hat-cap") {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), ma);
    dome.scale.set(1, 0.7, 1);
    g.add(dome);
    const brim = new THREE.Mesh(cyl(0.16, 0.16, 0.02, 18), mb);
    brim.scale.set(1, 1, 1.2);
    brim.position.set(0, 0.0, -0.17);
    g.add(brim);
    const button = new THREE.Mesh(sphere(0.025), mb);
    button.position.y = 0.14;
    g.add(button);
    g.position.set(0, -0.02, 0.02);
  } else if (id === "hat-flowers") {
    const ring = new THREE.Mesh(torus(0.17, 0.025, 6, 24), toon("hat-leaf", { color: "#5DAA3A" }));
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * Math.PI * 2;
      const f = new THREE.Group();
      for (let p = 0; p < 5; p++) {
        const petal = new THREE.Mesh(sphere(0.028, 8, 6), i % 2 ? ma : mb);
        const pa = (p / 5) * Math.PI * 2;
        petal.position.set(Math.cos(pa) * 0.03, 0.01, Math.sin(pa) * 0.03);
        f.add(petal);
      }
      const mid = new THREE.Mesh(sphere(0.02, 8, 6), toon("hat-mid", { color: "#FFD34E" }));
      mid.position.y = 0.02;
      f.add(mid);
      f.position.set(Math.cos(ang) * 0.17, 0.01, Math.sin(ang) * 0.17);
      g.add(f);
    }
    g.position.y = -0.04;
  } else if (id === "hat-explorer") {
    const crown = new THREE.Mesh(cyl(0.15, 0.18, 0.14, 18), ma);
    crown.position.y = 0.06;
    g.add(crown);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), ma);
    top.scale.y = 0.45;
    top.position.y = 0.13;
    g.add(top);
    const brim = new THREE.Mesh(cyl(0.3, 0.3, 0.02, 24), ma);
    g.add(brim);
    const band = new THREE.Mesh(cyl(0.182, 0.182, 0.04, 18), mb);
    band.position.y = 0.02;
    g.add(band);
    g.position.y = -0.01;
  } else if (id === "hat-crown") {
    const band = new THREE.Mesh(cyl(0.14, 0.14, 0.07, 20, ), ma);
    g.add(band);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(cone(0.035, 0.09, 6), ma);
      spike.position.set(Math.cos(ang) * 0.13, 0.07, Math.sin(ang) * 0.13);
      g.add(spike);
    }
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.035), toon("hat-gem", { color: b, emissive: b, emissiveIntensity: 0.4 }));
    gem.position.set(0, 0.0, -0.145);
    g.add(gem);
    g.position.y = 0.0;
  }
  return g;
}
