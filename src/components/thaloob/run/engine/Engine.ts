/**
 * The 3D engine: owns the WebGL renderer, the scene, the camera rig, the
 * render loop and the performance manager, and connects the run simulation
 * to everything that draws it. React talks to it through a small API
 * (showMenu, prepareRun, go, pause, input, setLook…) and listens to events.
 */
import * as THREE from "three";
import { difficultyById } from "@/lib/thaaloob-run/difficulty";
import type { Slot } from "@/lib/thaaloob-run/economy";
import type { Level } from "@/lib/thaaloob-run/levels";
import { AIR_TIME, SLIDE_TIME } from "@/lib/thaaloob-run/config";
import { RunSim, type Input, type RunEvent } from "@/lib/thaaloob-run/sim";
import { actionFor } from "@/lib/thaaloob-run/track";
import { buildTrack, type RunMode } from "@/lib/thaaloob-run/track";
import { worldById, type WorldId } from "@/lib/thaaloob-run/worlds";
import type { DifficultyId } from "@/lib/thaaloob-run/difficulty";
import { Entities } from "./Entities";
import { Fx } from "./Fx";
import { basic, disposeMaterials, shared } from "./materials";
import { Thaloob, type Mood } from "./Thaloob";
import { disposeTextures, softTexture } from "./textures";
import { World } from "./World";

export type Quality = "auto" | "high" | "low";

export type RunConfig = {
  mode: RunMode;
  difficulty: DifficultyId;
  level?: Level;
  endlessWorlds?: WorldId[];
  autoAssist: boolean;
  speedFactor: number;
  seed?: number;
};

export type Metrics = { fps: number; frameMs: number; cpuMs: number; renderMs: number; level: number; calls: number; triangles: number; geometries: number; textures: number; pixelRatio: number };

type Phase = "menu" | "ready" | "run" | "paused" | "done";

const LEVELS = [
  { ratio: 0.8, density: 0.45, fx: 0.4, view: 150 },
  { ratio: 1.25, density: 0.75, fx: 0.7, view: 190 },
  { ratio: 2, density: 1, fx: 1, view: 230 },
];

export class Engine {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(60, 1, 0.1, 900);
  private root = new THREE.Group();
  readonly world = new World();
  private entities = new Entities();
  private fx = new Fx();
  readonly thaloob = new Thaloob();
  private shadow: THREE.Mesh;
  private host: HTMLElement;
  private raf = 0;
  private last = 0;
  private ro: ResizeObserver;
  private phase: Phase = "menu";
  sim: RunSim | null = null;
  private menuS = 40;
  private camPos = new THREE.Vector3(0, 2, 6);
  private camLook = new THREE.Vector3(0, 1, -6);
  private shake = 0;
  private dustT = 0;
  private happyCool = 0;
  private victoryT = 0;
  private cheerT = 0;
  private portrait = false;
  private equip: Record<Slot, string> | null = null;
  reduced = false;
  private quality: Quality;
  private level = 2;
  private maxLevel = 2;
  private fpsEma = 60;
  private cpuEma = 0;
  private renderEma = 0;
  private frameEma = 16;
  private evalT = 0;
  private lowFor = 0;
  private highFor = 0;
  private upgrades = 0;
  onEvent?: (e: RunEvent) => void;
  onHint?: () => void;
  onFrame?: () => void;
  /** Menus can push the hero to one side so the buttons have room. */
  menuOffset = 0;
  /** hero: Thaloob up close; wide: the world with Thaloob small; scenery: the world only. */
  menuMode: "hero" | "wide" | "scenery" = "hero";
  /** Longest frame step the run may take (QA raises it on slow machines). */
  maxDt = 0.05;
  /** QA and cover shots: follow the coin path automatically. */
  autopilot = false;

  constructor(host: HTMLElement, opts: { quality: Quality; reduced: boolean }) {
    this.host = host;
    this.quality = opts.quality;
    this.reduced = opts.reduced;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", alpha: false, preserveDrawingBuffer: false });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    const c = this.renderer.domElement;
    c.style.display = "block";
    c.style.width = "100%";
    c.style.height = "100%";
    c.style.touchAction = "none";
    host.appendChild(c);

    this.scene.add(this.world.sky, this.world.floor, this.root, this.world.hemi, this.world.sun, this.thaloob.root);
    this.scene.fog = this.world.fog;
    this.root.add(this.world.group, this.entities.group, this.fx.group);
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), basic("char-shadow", { map: softTexture(), color: "#000000", transparent: true, opacity: 0.35, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2;
    this.scene.add(this.shadow);
    this.entities.onHint = () => this.onHint?.();

    this.level = this.maxLevel = this.initialLevel();
    this.applyLevel();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.resize();
    this.showMenu("forest");
    this.raf = requestAnimationFrame(this.frame);
  }

  private initialLevel() {
    if (this.quality === "high") return 2;
    if (this.quality === "low") return 0;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 3;
    const touch = matchMedia("(pointer: coarse)").matches;
    return weak ? 0 : touch ? 1 : 2;
  }

  private applyLevel() {
    const L = LEVELS[this.level];
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, L.ratio));
    this.world.density = L.density;
    this.world.viewDistance = L.view;
    this.entities.viewAhead = L.view - 20;
    this.world.fog.far = L.view + 30;
    this.world.fog.near = L.view * 0.3;
    this.fx.amount = L.fx;
    this.resize();
  }

  setQuality(q: Quality) {
    this.quality = q;
    this.level = this.maxLevel = this.initialLevel();
    this.upgrades = 0;
    this.applyLevel();
  }

  setReduced(r: boolean) {
    this.reduced = r;
    this.fx.reduced = r;
  }

  setLook(equip: Record<Slot, string>) {
    this.equip = equip;
    this.thaloob.setLook(equip);
    this.world.setDecor(equip.decor);
  }

  private resize() {
    const w = Math.max(1, this.host.clientWidth);
    const h = Math.max(1, this.host.clientHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.portrait = w / h < 0.8;
    this.camera.fov = this.portrait ? 74 : w / h < 1.2 ? 66 : 58;
    this.camera.updateProjectionMatrix();
    this.fx.setPixelScale(h * this.renderer.getPixelRatio());
  }

  /* ----------------------------------------------------------------- menus */

  showMenu(world: WorldId) {
    this.phase = "menu";
    this.sim = null;
    this.entities.clear();
    this.fx.clear();
    this.world.setWorldFunction(() => world);
    this.world.setLanes(3);
    this.world.setWorld(world);
    this.thaloob.root.rotation.y = Math.PI;
    this.world.behind = 30;
    this.shared(0);
  }

  /** Builds a run and parks Thaloob at the start until go(). */
  prepareRun(cfg: RunConfig) {
    const track = buildTrack({ mode: cfg.mode, difficulty: cfg.difficulty, level: cfg.level, endlessWorlds: cfg.endlessWorlds, seed: cfg.seed });
    const sim = new RunSim({ track, mode: cfg.mode, difficulty: cfg.difficulty, level: cfg.level, autoAssist: cfg.autoAssist, speedFactor: cfg.speedFactor });
    this.sim = sim;
    this.entities.clear();
    this.fx.clear();
    this.entities.showHints = difficultyById(cfg.difficulty).hints || cfg.mode === "practice";
    this.world.setLanes(sim.lanes);
    this.world.setWorldFunction((s) => track.p.worldAt(s));
    this.world.setWorld(track.p.worldAt(0));
    this.phase = "ready";
    this.world.behind = 30;
    this.victoryT = 0;
    return sim;
  }

  /** A little celebration in the menus (new outfit, opened chest). */
  cheer(seconds = 1.8) {
    if (this.sim) return;
    this.cheerT = seconds;
    this.thaloob.startVictory();
    this.fx.burst("confetti", 0, 0.5, -this.menuS - 1.5);
  }

  go() {
    if (this.sim && this.phase === "ready") this.phase = "run";
  }
  pause() {
    if (this.phase === "run" || this.phase === "ready") this.phase = "paused";
  }
  resume() {
    if (this.phase === "paused") this.phase = this.sim && this.sim.time > 0 ? "run" : "ready";
  }
  get paused() {
    return this.phase === "paused";
  }
  get running() {
    return this.phase === "run";
  }

  input(i: Input) {
    if (this.phase === "run") this.sim?.input(i);
  }

  /* ---------------------------------------------------------------- frame */

  private shared(s: number) {
    shared.bend.value.set(0.0011, this.reduced ? 0 : Math.sin(s * 0.0045) * 0.00055);
  }

  private frame = (t: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const raw = this.last ? (t - this.last) / 1000 : 1 / 60;
    this.last = t;
    const dt = Math.min(0.05, raw);
    this.perf(raw);
    const c0 = performance.now();
    shared.time.value += dt;

    const sim = this.sim;
    let s = this.menuS;
    if (sim) {
      if (this.phase === "run") {
        // QA can let slow software renderers keep real time (maxDt) and drive with the autopilot.
        let left = Math.min(raw, this.maxDt);
        while (left > 1e-4) {
          const step = Math.min(left, 0.05);
          if (this.autopilot) autopilot(sim);
          sim.update(step);
          left -= step;
        }
        for (const e of sim.drain()) this.handle(e, sim);
        if (sim.status === "finished" || sim.status === "over") this.phase = "done";
      }
      s = sim.s;
    }
    this.root.position.z = s;
    this.shared(s);
    this.world.update(s, dt);
    if (sim) this.entities.update(sim, dt, this.reduced);
    this.entities.animate(dt);

    // Character.
    const x = sim ? sim.x : 0;
    const y = sim ? sim.y : 0;
    const moving = !!sim && (this.phase === "run" || this.phase === "done") && sim.status !== "respawning";
    let mood: Mood = this.cheerT > 0 ? "celebrate" : "menu";
    if (this.cheerT > 0) this.cheerT -= dt;
    if (sim) {
      if (sim.status === "finishing" || sim.status === "finished") mood = sim.mode === "endless" ? "idle" : "victory";
      else if (sim.status === "over") mood = "idle";
      else if (this.phase === "ready") mood = "idle";
      else mood = "run";
    }
    const vx = sim ? (this.thaloob.root.position.x - x) / -Math.max(dt, 1e-3) : 0;
    this.thaloob.root.position.set(x, y, 0);
    const wantYaw = !sim ? Math.PI - 0.45 + Math.sin(shared.time.value * 0.3) * 0.12 : mood === "victory" && this.victoryT > 0.6 ? Math.PI - 0.3 : 0;
    this.thaloob.root.rotation.y += (wantYaw - this.thaloob.root.rotation.y) * (1 - Math.exp(-6 * dt));
    this.thaloob.update(
      dt,
      {
        mood,
        speed: moving ? sim!.speed : 0,
        grounded: sim ? sim.grounded : true,
        vy: sim ? sim.vy : 0,
        sliding: sim ? sim.sliding : false,
        vx,
        flying: sim ? sim.flying : false,
      },
      this.reduced,
    );
    if (mood === "victory") this.victoryT += dt;
    // Blink while protected after a bump.
    this.thaloob.root.visible = !(!sim && this.menuMode === "scenery") && !(sim && sim.bumpT > 0 && sim.status === "running" && !sim.flying && Math.floor(shared.time.value * 12) % 2 === 0 && sim.bumpT < 1.4);
    this.shadow.position.set(x, 0.03, 0);
    const lift = Math.min(1, y / 3);
    this.shadow.scale.setScalar(1 - lift * 0.5);
    (this.shadow.material as THREE.MeshBasicMaterial).opacity = 0.35 * (1 - lift * 0.7);

    // Dust, trails and ambient life.
    if (sim && moving && sim.grounded && sim.speed > 1) {
      this.dustT += dt * sim.speed;
      if (this.dustT > 1.6) {
        this.dustT = 0;
        this.fx.burst("dust", x, 0, -s, worldById(sim.world).palette.path);
      }
    }
    if (this.equip && sim && moving) this.fx.trail(this.equip.trail, x, y, -s, dt);
    this.fx.ambient(sim ? sim.world : this.world.current, -s, dt);
    this.fx.update(dt);
    if (this.happyCool > 0) this.happyCool -= dt;

    this.updateCamera(dt, sim, x, y);
    const c1 = performance.now();
    this.renderer.render(this.scene, this.camera);
    const c2 = performance.now();
    this.cpuEma += (c1 - c0 - this.cpuEma) * 0.05;
    this.renderEma += (c2 - c1 - this.renderEma) * 0.05;
    this.onFrame?.();
  };

  private handle(e: RunEvent, sim: RunSim) {
    const x = sim.x;
    const y = sim.y;
    const z = -sim.s;
    switch (e.type) {
      case "coin":
        this.fx.burst("coin", x, y + 0.9, z - 0.5);
        if (this.happyCool <= 0) {
          this.thaloob.happy();
          this.happyCool = 0.6;
        }
        break;
      case "gem":
        this.fx.burst("gem", x, y + 1, z - 0.5, ["#FF4D6D", "#4DABF7", "#51CF66"][e.gem] ?? "#ffffff");
        this.thaloob.happy();
        break;
      case "key":
        this.fx.burst("key", x, y + 1, z - 0.5, "#FFE07A");
        this.thaloob.happy();
        break;
      case "power":
        this.fx.burst("power", x, y + 1, z, "#ffffff");
        this.thaloob.happy();
        break;
      case "jump":
        this.fx.burst("land", x, 0, z, worldById(sim.world).palette.path);
        break;
      case "land":
        this.thaloob.land(e.hard);
        this.fx.burst("land", x, 0, z, worldById(sim.world).palette.path);
        break;
      case "bump":
        this.thaloob.stumble();
        this.fx.burst("bump", x, y, z - 0.6);
        if (!this.reduced) this.shake = 0.35;
        break;
      case "shield":
        this.fx.burst("shield", x, y, z);
        break;
      case "checkpoint":
        this.fx.burst("confetti", x, 0, z - 4);
        break;
      case "finish":
        this.thaloob.startVictory();
        this.fx.burst("confetti", x, 0, z - 6);
        this.world.behind = 70;
        break;
      case "portal":
        this.world.setWorld(e.world, false);
        this.fx.burst("power", x, 1.5, z - 2, "#FFFFFF");
        break;
      case "respawn":
        this.entities.clear();
        this.fx.clear();
        break;
    }
    this.onEvent?.(e);
  }

  private updateCamera(dt: number, sim: RunSim | null, x: number, y: number) {
    const k = 1 - Math.exp(-(sim ? 5 : 2) * dt);
    const pos = new THREE.Vector3();
    const look = new THREE.Vector3();
    if (!sim) {
      // Showcase: Thaloob faces us, the world stretches out behind him.
      const sway = this.reduced ? 0 : Math.sin(shared.time.value * 0.18) * 0.5;
      const off = this.menuOffset * (this.portrait ? 0 : 1);
      if (this.menuMode === "hero") {
        pos.set(off + sway * 0.4, 1.3, this.portrait ? 4.4 : 3.3);
        look.set(off * 0.92 + sway * 0.3, this.portrait ? 1.25 : 1.0, -6);
      } else {
        pos.set(sway * 0.6, this.portrait ? 3.6 : 2.8, this.portrait ? 10 : 8.5);
        look.set(sway * 0.4, this.portrait ? 0.6 : 1.4, -20);
      }
      this.camPos.lerp(pos, k);
      this.camLook.lerp(look, k);
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLook);
      return;
    }
    const finishing = sim.status === "finishing" || sim.status === "finished";
    if (finishing && sim.mode !== "endless" && this.victoryT > 0.5) {
      // Swing round to Thaloob's face for the celebration.
      pos.set(x + 1.6, 1.5, -3.6);
      look.set(x, 1.0, 0);
    } else {
      // Portrait screens look further down so the road, not the sky, fills the screen.
      const back = this.portrait ? 6.2 : 4.7;
      const high = this.portrait ? 4.3 : 2.65;
      pos.set(x * (this.portrait ? 0.4 : 0.6), high + y * 0.35, back);
      look.set(x * 0.35, (this.portrait ? -0.6 : 1.1) + y * 0.25, this.portrait ? -6 : -7);
    }
    this.camPos.lerp(pos, finishing ? 1 - Math.exp(-2.2 * dt) : k);
    this.camLook.lerp(look, finishing ? 1 - Math.exp(-2.2 * dt) : k);
    this.camera.position.copy(this.camPos);
    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt);
      this.camera.position.x += (Math.random() - 0.5) * this.shake * 0.5;
      this.camera.position.y += (Math.random() - 0.5) * this.shake * 0.4;
    }
    this.camera.lookAt(this.camLook);
    const fovBase = this.portrait ? 74 : this.camera.aspect < 1.2 ? 66 : 58;
    const want = fovBase + Math.min(8, Math.max(0, sim.speed - 8) * 0.6) + (sim.flying ? 4 : 0);
    if (Math.abs(this.camera.fov - want) > 0.05) {
      this.camera.fov += (want - this.camera.fov) * (1 - Math.exp(-2 * dt));
      this.camera.updateProjectionMatrix();
    }
  }

  /* --------------------------------------------------------- performance */

  private perf(raw: number) {
    if (raw <= 0 || raw > 0.5) return;
    this.frameEma += (raw * 1000 - this.frameEma) * 0.05;
    this.fpsEma = 1000 / this.frameEma;
    this.evalT += raw;
    if (this.evalT < 1) return;
    this.evalT = 0;
    if (this.quality !== "auto") return;
    if (this.fpsEma < 47) {
      this.lowFor++;
      this.highFor = 0;
    } else if (this.fpsEma > 58) {
      this.highFor++;
      this.lowFor = 0;
    } else {
      this.lowFor = 0;
      this.highFor = 0;
    }
    if (this.lowFor >= 2 && this.level > 0) {
      this.level--;
      this.lowFor = 0;
      this.applyLevel();
    } else if (this.highFor >= 6 && this.level < this.maxLevel && this.upgrades < 2) {
      this.level++;
      this.upgrades++;
      this.highFor = 0;
      this.applyLevel();
    }
  }

  metrics(): Metrics {
    const info = this.renderer.info;
    return {
      fps: Math.round(this.fpsEma),
      frameMs: Math.round(this.frameEma * 10) / 10,
      cpuMs: Math.round(this.cpuEma * 100) / 100,
      renderMs: Math.round(this.renderEma * 100) / 100,
      level: this.level,
      calls: info.render.calls,
      triangles: info.render.triangles,
      geometries: info.memory.geometries,
      textures: info.memory.textures,
      pixelRatio: this.renderer.getPixelRatio(),
    };
  }

  /** A still of the current frame (used to make cover art). */
  snapshot(type = "image/webp", q = 0.9) {
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL(type, q);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
    });
    disposeMaterials();
    disposeTextures();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}

/** Follows the generator's coin path (used for QA and the cover art only). */
function autopilot(sim: RunSim) {
  const rows = sim.track.rows;
  let i = rows.findIndex((r) => r.s + r.len > sim.s - 0.31);
  if (i < 0) return;
  const row = rows[i];
  const prev = rows[i - 1];
  if (!prev || sim.s > prev.s + prev.len + 0.32) {
    while (sim.lane < row.path) sim.input("right");
    while (sim.lane > row.path) sim.input("left");
  }
  const a = actionFor(row.cells[sim.lane]);
  const dist = row.s - (sim.s + 0.3);
  const v = Math.max(sim.speed, 1);
  if (a === "jump" && sim.grounded && dist < v * AIR_TIME * 0.33 && dist > -0.3) sim.input("jump");
  if (a === "slide" && sim.grounded && !sim.sliding && dist < (SLIDE_TIME * v - 1.6) * 0.55 && dist > -0.3) sim.input("slide");
}
