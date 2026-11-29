/**
 * All sound is synthesised in the browser with the Web Audio API: original
 * music for each world (a flute in the forest, an oud with darbuka in the
 * oasis, a qanun with tabl in the village, bells in the crystal mountains, an
 * airy pad in the sky), effects and ambience. Nothing is downloaded and no
 * third-party audio is used. The context is only created after the child's
 * first tap or key press, as browsers require. Music and effects have their
 * own volumes.
 */
import { interfaceSoundEnabled, interfaceSoundEvent } from "@/lib/interface-sound";
import { worldById, type MusicSpec, type WorldId } from "@/lib/thaaloob-run/worlds";

export type Sfx =
  | "coin" | "gem" | "key" | "power" | "powerEnd" | "jump" | "boots" | "land" | "slide" | "lane" | "nudge" | "bump" | "shield"
  | "checkpoint" | "finish" | "star" | "tap" | "open" | "count" | "go" | "hint" | "portal" | "buy" | "chest" | "over";

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

const MENU: MusicSpec = {
  bpm: 92, root: 65, scale: [0, 2, 4, 7, 9], lead: "flute", drums: "soft",
  melody: [2, -1, 4, 3, 2, -1, 1, -1, 0, -1, 1, 2, 1, -1, -1, -1, 4, -1, 5, 4, 3, -1, 2, -1, 3, 2, 1, -1, 0, -1, -1, -1],
  bass: [0, 0, 3, 3, 4, 4, 0, 0],
};

class GameAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private ambBus!: GainNode;
  private noise!: AudioBuffer;
  private musicVol = 0.6;
  private sfxVol = 0.8;
  private spec: MusicSpec | null = null;
  private calm = false;
  private step = 0;
  private nextTime = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private ambient: { stop: () => void } | null = null;
  private ambientWorld: WorldId | null = null;
  private coinStreak = 0;
  private coinT = 0;
  private ducked = false;

  /** Call from a tap or key press. */
  unlock() {
    try {
      if (!this.ctx) {
        const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new Ctx();
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        const syncMaster = () => { this.master.gain.value = Number(interfaceSoundEnabled()); };
        syncMaster();
        window.addEventListener(interfaceSoundEvent, syncMaster);
        window.addEventListener("storage", syncMaster);
        this.musicBus = this.ctx.createGain();
        this.sfxBus = this.ctx.createGain();
        this.ambBus = this.ctx.createGain();
        this.musicBus.connect(this.master);
        this.sfxBus.connect(this.master);
        this.ambBus.connect(this.sfxBus);
        const len = this.ctx.sampleRate;
        this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noise.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.applyVolumes();
      }
      if (this.ctx.state === "suspended") void this.ctx.resume();
      // Start whatever was asked for before sound was allowed.
      if (this.spec && !this.timer) {
        this.nextTime = this.ctx.currentTime + 0.1;
        this.timer = setInterval(() => this.schedule(), 25);
      }
      if (this.ambientWorld && !this.ambient) {
        const w = this.ambientWorld;
        this.ambientWorld = null;
        this.setAmbient(w);
      }
    } catch {
      this.ctx = null;
    }
  }

  get ready() {
    return !!this.ctx;
  }

  setVolumes(music: number, sfx: number) {
    this.musicVol = music;
    this.sfxVol = sfx;
    this.applyVolumes();
  }

  private applyVolumes() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.musicBus.gain.setTargetAtTime(this.musicVol * 0.5 * (this.ducked ? 0.3 : 1), t, 0.1);
    this.sfxBus.gain.setTargetAtTime(this.sfxVol * 0.9, t, 0.05);
    this.ambBus.gain.setTargetAtTime(this.ducked ? 0 : 0.5, t, 0.2);
  }

  duck(on: boolean) {
    this.ducked = on;
    this.applyVolumes();
  }

  suspend() {
    void this.ctx?.suspend();
  }
  resume() {
    if (this.ctx?.state === "suspended") void this.ctx.resume();
  }

  /* ----------------------------------------------------------------- music */

  music(which: WorldId | "menu" | null, calm = false) {
    const spec = which === null ? null : which === "menu" ? MENU : worldById(which).music;
    if (spec === this.spec && calm === this.calm) return;
    this.spec = spec;
    this.calm = calm;
    this.step = 0;
    if (!this.ctx) return;
    this.nextTime = this.ctx.currentTime + 0.1;
    if (!this.timer && spec) this.timer = setInterval(() => this.schedule(), 25);
    if (!spec && this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private schedule() {
    const ctx = this.ctx;
    const spec = this.spec;
    if (!ctx || !spec || ctx.state !== "running") return;
    const eighth = 60 / spec.bpm / 2;
    while (this.nextTime < ctx.currentTime + 0.15) {
      this.playStep(spec, this.step, this.nextTime, eighth);
      this.nextTime += eighth;
      this.step++;
    }
  }

  private note(spec: MusicSpec, degree: number, octave = 0) {
    const n = spec.scale.length;
    const o = Math.floor(degree / n);
    const d = ((degree % n) + n) % n;
    return midi(spec.root + spec.scale[d] + 12 * (o + octave));
  }

  private playStep(spec: MusicSpec, step: number, t: number, eighth: number) {
    const len = spec.melody.length;
    const i = step % len;
    const section = Math.floor(step / len) % 4;
    // A A B A: the third pass lifts the tune by a scale step for variety.
    let deg = spec.melody[i];
    if (deg >= 0) {
      if (section === 2) deg += 2;
      const dur = spec.melody[(i + 1) % len] === -1 ? eighth * 1.9 : eighth * 0.95;
      this.lead(spec.lead, this.note(spec, deg), t, dur, this.calm ? 0.6 : 1);
      if (section === 3 && i % 4 === 0) this.lead(spec.lead, this.note(spec, deg + 2), t, dur, 0.35);
    }
    // Bass on every half bar.
    if (i % 4 === 0) {
      const b = spec.bass[Math.floor(i / 4) % spec.bass.length];
      this.bass(this.note(spec, b, -2), t, eighth * 3.6);
      if (spec.lead === "pad" || spec.lead === "bells") this.pad([this.note(spec, b, -1), this.note(spec, b + 2, -1), this.note(spec, b + 4, -1)], t, eighth * 4);
    }
    if (!this.calm) this.drum(spec.drums, i % 8, t);
  }

  private env(g: GainNode, t: number, a: number, peak: number, dur: number) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  private osc(type: OscillatorType, f: number, t: number, dur: number, peak: number, out: AudioNode, a = 0.01) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    this.env(g, t, a, peak, dur);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + 0.05);
    return o;
  }

  private lead(kind: MusicSpec["lead"], f: number, t: number, dur: number, vol: number) {
    const ctx = this.ctx!;
    const bus = this.musicBus;
    if (kind === "flute") {
      const o = this.osc("sine", f, t, dur + 0.08, 0.16 * vol, bus, 0.04);
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.value = 5.2;
      lg.gain.value = f * 0.006;
      lfo.connect(lg).connect(o.frequency);
      lfo.start(t + 0.08);
      lfo.stop(t + dur + 0.1);
      this.osc("triangle", f * 2, t, dur * 0.6, 0.015 * vol, bus, 0.03);
    } else if (kind === "oud" || kind === "qanun") {
      const o = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      o.type = kind === "oud" ? "sawtooth" : "square";
      o.frequency.setValueAtTime(f * (kind === "oud" ? 0.985 : 1), t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.04);
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(kind === "oud" ? 2600 : 4200, t);
      flt.frequency.exponentialRampToValueAtTime(kind === "oud" ? 600 : 1400, t + 0.35);
      this.env(g, t, 0.005, 0.12 * vol, kind === "oud" ? 0.7 : 0.45);
      o.connect(flt).connect(g).connect(bus);
      o.start(t);
      o.stop(t + 0.8);
      if (kind === "qanun" && dur > 0.3) this.lead("qanun", f, t + 0.09, 0, vol * 0.5);
    } else if (kind === "bells") {
      this.osc("sine", f, t, 1.2, 0.12 * vol, bus, 0.004);
      this.osc("sine", f * 2.76, t, 0.6, 0.04 * vol, bus, 0.004);
      this.osc("sine", f * 5.4, t, 0.3, 0.02 * vol, bus, 0.004);
    } else {
      const o1 = this.osc("triangle", f, t, dur + 0.2, 0.1 * vol, bus, 0.06);
      const o2 = this.osc("sine", f * 2, t, dur + 0.2, 0.04 * vol, bus, 0.06);
      o1.detune.value = -6;
      o2.detune.value = 6;
    }
  }

  private bass(f: number, t: number, dur: number) {
    this.osc("triangle", f, t, dur, 0.16, this.musicBus, 0.02);
  }

  private pad(fs: number[], t: number, dur: number) {
    const ctx = this.ctx!;
    const flt = ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.value = 1100;
    flt.connect(this.musicBus);
    for (const f of fs) {
      const o = this.osc("sawtooth", f, t, dur, 0.025, flt, 0.25);
      o.detune.value = (Math.random() - 0.5) * 14;
    }
  }

  private hit(t: number, opts: { f?: number; f2?: number; noise?: number; hp?: number; bp?: number; dur: number; vol: number }, out: AudioNode = this.musicBus) {
    const ctx = this.ctx!;
    if (opts.f) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(opts.f, t);
      o.frequency.exponentialRampToValueAtTime(opts.f2 ?? opts.f * 0.4, t + opts.dur);
      this.env(g, t, 0.003, opts.vol, opts.dur);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + opts.dur + 0.05);
    }
    if (opts.noise) {
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      const flt = ctx.createBiquadFilter();
      flt.type = opts.bp ? "bandpass" : "highpass";
      flt.frequency.value = opts.bp ?? opts.hp ?? 3000;
      if (opts.bp) flt.Q.value = 2;
      const g = ctx.createGain();
      this.env(g, t, 0.002, opts.noise, opts.dur * 0.6);
      src.connect(flt).connect(g).connect(out);
      src.start(t, Math.random() * 0.5);
      src.stop(t + opts.dur);
    }
  }

  private drum(kind: MusicSpec["drums"], i: number, t: number) {
    const kick = () => this.hit(t, { f: 120, f2: 45, dur: 0.28, vol: 0.32 });
    const shaker = (v = 0.035) => this.hit(t, { noise: v, hp: 6500, dur: 0.06, vol: 0 });
    if (kind === "soft") {
      if (i === 0 || i === 4) kick();
      if (i % 2) shaker();
    } else if (kind === "darbuka") {
      // Maqsum: doum tek - tek doum - tek -
      const pat = ["D", "T", "", "T", "D", "", "T", ""][i];
      if (pat === "D") this.hit(t, { f: 190, f2: 95, dur: 0.22, vol: 0.28, noise: 0.03, bp: 800 });
      if (pat === "T") this.hit(t, { noise: 0.12, bp: 3800, dur: 0.07, vol: 0 });
      if (i % 2 && !pat) shaker(0.02);
    } else if (kind === "tabl") {
      const pat = ["B", "", "", "t", "B", "", "t", "t"][i];
      if (pat === "B") this.hit(t, { f: 95, f2: 50, dur: 0.35, vol: 0.34, noise: 0.04, bp: 300 });
      if (pat === "t") this.hit(t, { noise: 0.08, bp: 2200, dur: 0.06, vol: 0 });
    } else if (kind === "shimmer") {
      if (i === 0) kick();
      if (i === 2 || i === 6) this.hit(t, { noise: 0.05, bp: 8000, dur: 0.08, vol: 0 });
      if (i % 2) shaker(0.02);
    } else {
      if (i === 0 || i === 4) this.hit(t, { f: 100, f2: 50, dur: 0.3, vol: 0.2 });
      shaker(0.015);
    }
  }

  /* --------------------------------------------------------------- ambience */

  setAmbient(world: WorldId | null) {
    if (world === this.ambientWorld) return;
    this.ambient?.stop();
    this.ambient = null;
    this.ambientWorld = world;
    const ctx = this.ctx;
    if (!ctx || !world) return;
    // Wind: filtered noise with a slow sweep.
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const flt = ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.value = world === "desert" || world === "sky" ? 500 : 900;
    flt.Q.value = 0.7;
    const lfo = ctx.createOscillator();
    const lg = ctx.createGain();
    lfo.frequency.value = 0.07;
    lg.gain.value = 250;
    lfo.connect(lg).connect(flt.frequency);
    const g = ctx.createGain();
    g.gain.value = world === "desert" || world === "sky" ? 0.05 : 0.018;
    src.connect(flt).connect(g).connect(this.ambBus);
    src.start();
    lfo.start();
    // Birds in the forest, chimes in the village, glints in the crystals.
    const tick = setInterval(() => {
      if (!this.ctx || this.ducked) return;
      const t = this.ctx.currentTime + 0.05;
      if (world === "forest" && Math.random() < 0.5) {
        const f = 2200 + Math.random() * 1600;
        for (let k = 0; k < 2 + Math.floor(Math.random() * 3); k++) {
          const o = this.ctx.createOscillator();
          const gg = this.ctx.createGain();
          o.frequency.setValueAtTime(f, t + k * 0.11);
          o.frequency.exponentialRampToValueAtTime(f * 1.35, t + k * 0.11 + 0.07);
          this.env(gg, t + k * 0.11, 0.01, 0.025, 0.09);
          o.connect(gg).connect(this.ambBus);
          o.start(t + k * 0.11);
          o.stop(t + k * 0.11 + 0.12);
        }
      } else if ((world === "crystal" || world === "village") && Math.random() < 0.35) {
        const f = world === "crystal" ? 1800 + Math.random() * 1500 : 900 + Math.random() * 400;
        this.osc("sine", f, t, 0.9, 0.02, this.ambBus, 0.005);
      }
    }, 1400);
    this.ambient = {
      stop: () => {
        clearInterval(tick);
        try {
          src.stop();
          lfo.stop();
        } catch {
          /* already stopped */
        }
      },
    };
  }

  /* ---------------------------------------------------------------- effects */

  sfx(name: Sfx) {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== "running") return;
    const t = ctx.currentTime + 0.005;
    const out = this.sfxBus;
    const arp = (notes: number[], gap: number, type: OscillatorType, vol: number, dur = 0.25) => notes.forEach((n, k) => this.osc(type, midi(n), t + k * gap, dur, vol, out, 0.005));
    switch (name) {
      case "coin": {
        // A rising chime that climbs with a streak of coins.
        const now = ctx.currentTime;
        this.coinStreak = now - this.coinT < 0.5 ? Math.min(this.coinStreak + 1, 7) : 0;
        this.coinT = now;
        const base = 84 + [0, 2, 4, 5, 7, 9, 11, 12][this.coinStreak];
        this.osc("sine", midi(base), t, 0.12, 0.12, out, 0.003);
        this.osc("sine", midi(base + 7), t + 0.05, 0.18, 0.1, out, 0.003);
        break;
      }
      case "gem":
        arp([79, 83, 86, 91, 95], 0.05, "triangle", 0.1, 0.35);
        break;
      case "key":
        arp([72, 79, 84, 88, 91, 96], 0.07, "sine", 0.12, 0.5);
        break;
      case "power":
        arp([60, 64, 67, 72, 76, 79, 84], 0.035, "triangle", 0.1, 0.3);
        break;
      case "powerEnd":
        arp([76, 72, 67], 0.06, "sine", 0.06, 0.2);
        break;
      case "jump":
      case "boots": {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(name === "boots" ? 300 : 380, t);
        o.frequency.exponentialRampToValueAtTime(name === "boots" ? 1100 : 760, t + 0.16);
        this.env(g, t, 0.01, 0.1, 0.2);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + 0.25);
        break;
      }
      case "land":
        this.hit(t, { f: 140, f2: 60, dur: 0.12, vol: 0.12, noise: 0.03, bp: 500 }, out);
        break;
      case "slide":
        this.hit(t, { noise: 0.07, bp: 1500, dur: 0.35, vol: 0 }, out);
        break;
      case "lane":
        this.hit(t, { noise: 0.025, bp: 2600, dur: 0.08, vol: 0 }, out);
        break;
      case "nudge":
        this.hit(t, { f: 260, f2: 200, dur: 0.12, vol: 0.08 }, out);
        break;
      case "bump": {
        // A soft cartoon "boing", never harsh.
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const lfo = ctx.createOscillator();
        const lg = ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(420, t);
        o.frequency.exponentialRampToValueAtTime(180, t + 0.45);
        lfo.frequency.value = 18;
        lg.gain.value = 40;
        lfo.connect(lg).connect(o.frequency);
        this.env(g, t, 0.01, 0.14, 0.5);
        o.connect(g).connect(out);
        o.start(t);
        lfo.start(t);
        o.stop(t + 0.55);
        lfo.stop(t + 0.55);
        break;
      }
      case "shield":
        arp([88, 84, 91, 96], 0.04, "sine", 0.09, 0.4);
        this.hit(t, { noise: 0.06, hp: 5000, dur: 0.3, vol: 0 }, out);
        break;
      case "checkpoint":
        arp([72, 76, 79, 84], 0.09, "triangle", 0.1, 0.45);
        break;
      case "finish":
        arp([67, 72, 76, 79, 84, 88], 0.11, "triangle", 0.12, 0.6);
        arp([60, 64, 67], 0, "sine", 0.06, 1.4);
        break;
      case "star":
        arp([84, 91], 0.06, "triangle", 0.11, 0.4);
        break;
      case "tap":
        this.osc("triangle", 880, t, 0.08, 0.06, out, 0.003);
        break;
      case "open":
        arp([67, 74, 79], 0.06, "sine", 0.08, 0.3);
        break;
      case "count":
        this.osc("sine", 660, t, 0.18, 0.1, out, 0.005);
        break;
      case "go":
        arp([72, 79, 84], 0.04, "triangle", 0.12, 0.4);
        break;
      case "hint":
        this.osc("sine", 1320, t, 0.25, 0.05, out, 0.005);
        break;
      case "portal":
        arp([60, 67, 72, 79, 84, 91], 0.05, "sine", 0.08, 0.6);
        break;
      case "buy":
        arp([76, 79, 84], 0.06, "triangle", 0.1, 0.3);
        break;
      case "chest":
        arp([60, 64, 67, 72, 76, 79, 84, 88], 0.07, "triangle", 0.1, 0.5);
        break;
      case "over":
        arp([72, 69, 67, 72], 0.14, "triangle", 0.09, 0.5);
        break;
    }
  }

  stopAll() {
    this.music(null);
    this.setAmbient(null);
  }
}

export const audio = new GameAudio();
