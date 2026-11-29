"use client";

/**
 * «ثعلوب وصائد الكنوز» — the game shell. It owns the 3D engine, sound and
 * controls, moves between screens, runs the countdown, polls the run for the
 * HUD, and saves results (locally, and once per level to Jamool's shared
 * stars and badges).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useReward, type RewardResult } from "@/components/jamool/Reward";
import { adaptiveFactor, difficultyById, type DifficultyId } from "@/lib/thaaloob-run/difficulty";
import type { Slot } from "@/lib/thaaloob-run/economy";
import { levelById, missionText, nextLevel, type Level } from "@/lib/thaaloob-run/levels";
import { powerById, type PowerId } from "@/lib/thaaloob-run/powers";
import { applyResult, emptySave, failuresOn, nextToPlay, recordAttempt, unlockedWorlds, type Reward, type Settings } from "@/lib/thaaloob-run/save";
import type { Input, RunEvent, RunResult, RunSim } from "@/lib/thaaloob-run/sim";
import type { RunMode } from "@/lib/thaaloob-run/track";
import { worldById, type WorldId } from "@/lib/thaaloob-run/worlds";
import { audio } from "./audio";
import { Engine } from "./engine/Engine";
import { attachInput, type Command } from "./input";
import { Countdown, HudBar, PauseMenu, Results, Toasts, TouchPad, type Hud } from "./Play";
import { Brief, DifficultyPicker, LevelPath, Title, WorldMap, type Nav } from "./Screens";
import { Achievements, SettingsScreen, Shop } from "./Extras";
import { getSave, setSave, useRunSave } from "./store";
import "./run.css";

type Screen = Nav | "play" | "results";
type RunInfo = { mode: RunMode; level?: Level; difficulty: DifficultyId };
type Outcome = { result: RunResult; reward: Reward; platform: RewardResult | null; coinGoal: number };

export default function ThaaloobRun() {
  const save = useRunSave();
  const settings = save.settings;
  const hostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [screen, setScreen] = useState<Screen>("title");
  const [back, setBack] = useState<Screen>("title");
  const [world, setWorld] = useState<WorldId>(() => nextToPlay(getSave()).world);
  const [level, setLevel] = useState<Level | null>(null);
  const [run, setRun] = useState<RunInfo | null>(null);
  const [hud, setHud] = useState<Hud | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [toasts, setToasts] = useState<{ id: number; text: string; tone?: string }[]>([]);
  const [sign, setSign] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const [systemReduced, setSystemReduced] = useState(false);
  const [capture, setCapture] = useState<string | null>(null);
  const [debug, setDebug] = useState(false);
  const [metrics, setMetrics] = useState("");
  const platformReward = useReward();
  const rewardRef = useRef(platformReward);
  rewardRef.current = platformReward;
  const reduced = settings.motion === "reduce" || (settings.motion === "auto" && systemReduced);
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const finishing = useRef(false);

  const toast = useCallback((text: string, tone?: string) => {
    const id = Math.random();
    setToasts((t) => [...t.slice(-2), { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2000);
  }, []);

  /* --------------------------------------------------------- engine life */
  useEffect(() => {
    const host = hostRef.current!;
    const params = new URLSearchParams(window.location.search);
    const cap = params.get("capture");
    const s = getSave();
    const forced = params.get("q");
    const engine = new Engine(host, { quality: cap || forced === "high" ? "high" : forced === "low" ? "low" : s.settings.quality, reduced: false });
    engineRef.current = engine;
    engine.setLook(s.equip);
    setSystemReduced(matchMedia("(prefers-reduced-motion: reduce)").matches);
    setDebug(params.has("debug"));
    if (cap) {
      // Capture mode (used to render the card art): no interface on top.
      setCapture(cap);
      engine.showMenu(cap.startsWith("world-") ? (cap.replace("world-", "") as WorldId) : nextToPlay(s).world);
      if (cap === "cover") {
        engine.menuOffset = -0.9;
        setTimeout(() => engine.cheer(999), 800);
      }
    } else engine.showMenu(nextToPlay(s).world);
    const w = window as unknown as Record<string, unknown>;
    if (params.has("maxdt")) engine.maxDt = Math.min(0.5, Number(params.get("maxdt")) || 0.05);
    engine.autopilot = params.has("autopilot");
    if (params.has("debug") || navigator.webdriver) w.__thaaloob = { metrics: () => engine.metrics(), sim: () => engine.sim, engine };
    // Body scroll lock while the game is open.
    const html = document.documentElement;
    const prev = [html.style.overflow, document.body.style.overflow, document.body.style.overscrollBehavior];
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    return () => {
      engine.dispose();
      engineRef.current = null;
      audio.stopAll();
      [html.style.overflow, document.body.style.overflow, document.body.style.overscrollBehavior] = prev;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setReduced(reduced);
  }, [reduced]);
  useEffect(() => {
    if (!capture && !new URLSearchParams(window.location.search).has("q")) engineRef.current?.setQuality(settings.quality);
  }, [settings.quality, capture]);

  useEffect(() => {
    audio.setVolumes(settings.music, settings.sfx);
  }, [settings.music, settings.sfx]);
  useEffect(() => {
    engineRef.current?.setLook(save.equip);
  }, [save.equip]);

  // Sound may only start after the child's first tap or key.
  useEffect(() => {
    const unlock = () => audio.unlock();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  // Music follows the screen.
  useEffect(() => {
    if (screen === "play" && run) {
      audio.music(engineRef.current?.sim?.world ?? run.level?.world ?? world);
      audio.setAmbient(engineRef.current?.sim?.world ?? run.level?.world ?? world);
    } else if (screen === "results") {
      audio.setAmbient(null);
    } else {
      audio.music("menu");
      audio.setAmbient(null);
    }
  }, [screen, run, world]);

  // Hero position in menus: leave room for the buttons on the right (RTL start).
  useEffect(() => {
    const e = engineRef.current;
    if (!e) return;
    if (capture === "cover") return;
    e.menuOffset = capture ? 0 : screen === "title" ? 1.15 : screen === "shop" ? 1.1 : 0;
    e.menuMode = screen === "worlds" ? "wide" : screen === "levels" || screen === "brief" || screen === "settings" || screen === "achievements" || screen === "difficulty" ? "scenery" : "hero";
  }, [screen, capture]);

  /* ------------------------------------------------------------- running */
  const pause = useCallback(() => {
    const e = engineRef.current;
    if (!e || screenRef.current !== "play" || finishing.current) return;
    e.pause();
    setPaused(true);
    audio.duck(true);
  }, []);
  const resume = useCallback(() => {
    engineRef.current?.resume();
    setPaused(false);
    audio.duck(false);
  }, []);

  // Pause when the window loses focus or the tab is hidden.
  useEffect(() => {
    const onHide = () => {
      if (document.hidden) {
        pause();
        audio.suspend();
      } else audio.resume();
    };
    const onBlur = () => pause();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("blur", onBlur);
    };
  }, [pause]);

  const go = useCallback(() => {
    setCount(null);
    engineRef.current?.go();
    audio.sfx("go");
  }, []);

  const startRun = useCallback(
    (info: RunInfo) => {
      const e = engineRef.current;
      if (!e) return;
      const s = getSave();
      const d = difficultyById(info.difficulty);
      const failures = info.level ? failuresOn(s, info.level.id) : 0;
      const sim = e.prepareRun({
        mode: info.mode,
        difficulty: info.difficulty,
        level: info.level,
        endlessWorlds: info.mode === "endless" ? rotate(unlockedWorlds(s), world) : [info.level?.world ?? world],
        autoAssist: s.settings.autoAssist,
        speedFactor: info.mode === "adventure" ? adaptiveFactor(failures, s.settings.adaptive) : 1,
      });
      finishing.current = false;
      setRun(info);
      setOutcome(null);
      setPaused(false);
      setSign(null);
      setScreen("play");
      setHud(readHud(sim, info, s.endless.bestDistance));
      if (failures >= 2 && s.settings.adaptive && info.mode === "adventure") toast("جعلنا الطريق أهدأ قليلًا هذه المرة", "soft");
      if (d.id === "little" || info.mode === "practice") setCount(-1);
      else setCount(3);
    },
    [toast, world],
  );

  // QA shortcuts: ?play=<level id>&diff=<difficulty> or ?play=endless|practice starts a run directly.
  const qaStarted = useRef(false);
  useEffect(() => {
    if (qaStarted.current || !engineRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const play = params.get("play");
    if (!play) return;
    qaStarted.current = true;
    const diff = (params.get("diff") as DifficultyId | null) ?? getSave().settings.difficulty;
    const l = levelById(play);
    setTimeout(() => {
      if (l) {
        setLevel(l);
        setWorld(l.world);
        startRun({ mode: "adventure", level: l, difficulty: diff });
      } else if (play === "endless" || play === "practice") startRun({ mode: play, difficulty: diff });
    }, 300);
  }, [startRun]);

  // Countdown 3, 2, 1, go.
  useEffect(() => {
    if (count === null || count < 0 || paused) return;
    if (count === 0) {
      const t = setTimeout(go, 450);
      return () => clearTimeout(t);
    }
    audio.sfx("count");
    const t = setTimeout(() => setCount(count - 1), 700);
    return () => clearTimeout(t);
  }, [count, paused, go]);

  const finishRun = useCallback(
    (sim: RunSim, info: RunInfo) => {
      if (finishing.current) return;
      finishing.current = true;
      const result = sim.result();
      const before = getSave();
      const { save: next, reward } = applyResult(before, result);
      setSave(next);
      let platform: RewardResult | null = null;
      if (info.mode === "adventure" && info.level && result.finished) platform = rewardRef.current(`thaaloob-run:${info.level.id}`, result.stars);
      setOutcome({ result, reward, platform, coinGoal: sim.goal.coinGoal });
      setTimeout(() => setScreen("results"), result.finished ? 1500 : 900);
    },
    [],
  );

  // HUD polling and the end of a run.
  useEffect(() => {
    if (screen !== "play" || !run) return;
    const id = setInterval(() => {
      const sim = engineRef.current?.sim;
      if (!sim) return;
      setHud(readHud(sim, run, getSave().endless.bestDistance));
      if (sim.status === "finished" || sim.status === "over") finishRun(sim, run);
    }, 90);
    return () => clearInterval(id);
  }, [screen, run, finishRun]);

  const onEvent = useCallback(
    (e: RunEvent) => {
      switch (e.type) {
        case "coin":
          audio.sfx("coin");
          break;
        case "gem":
          audio.sfx("gem");
          toast("جوهرة!", "gem");
          break;
        case "key":
          audio.sfx("key");
          toast("وجدت مفتاح الكنز!", "gold");
          break;
        case "power":
          audio.sfx("power");
          toast(powerById(e.power).name, "power");
          break;
        case "powerEnd":
          audio.sfx("powerEnd");
          break;
        case "jump":
          audio.sfx(e.boots ? "boots" : "jump");
          break;
        case "land":
          audio.sfx("land");
          break;
        case "slide":
          audio.sfx("slide");
          break;
        case "lane":
          audio.sfx("lane");
          break;
        case "nudge":
          audio.sfx("nudge");
          break;
        case "bump":
          audio.sfx("bump");
          break;
        case "shield":
          audio.sfx("shield");
          toast("الدرع حماك!", "power");
          break;
        case "checkpoint":
          audio.sfx("checkpoint");
          toast("نقطة حفظ!", "gold");
          break;
        case "respawn": {
          setFlash(true);
          setTimeout(() => setFlash(false), 500);
          toast("لنكمل من نقطة الحفظ!", "soft");
          // Gentle in-run help: a little slower after running out of hearts.
          const sim = engineRef.current?.sim;
          if (sim && getSave().settings.adaptive) sim.speedFactor = Math.max(0.8, sim.speedFactor * 0.94);
          break;
        }
        case "finish":
          audio.sfx("finish");
          break;
        case "over":
          audio.sfx("over");
          break;
        case "portal":
          audio.sfx("portal");
          audio.music(e.world);
          audio.setAmbient(e.world);
          toast(worldById(e.world).name, "gold");
          break;
        case "sign":
          setSign(e.text);
          setTimeout(() => setSign((s) => (s === e.text ? null : s)), 3200);
          break;
      }
    },
    [toast],
  );

  useEffect(() => {
    const e = engineRef.current;
    if (!e) return;
    e.onEvent = onEvent;
    e.onHint = () => audio.sfx("hint");
  }, [onEvent]);

  // Controls.
  const command = useCallback(
    (c: Command) => {
      if (screenRef.current !== "play") return;
      if (c === "pause") {
        if (engineRef.current?.paused) resume();
        else pause();
        return;
      }
      if (count === -1) go();
      engineRef.current?.input(c as Input);
    },
    [count, go, pause, resume],
  );
  const commandRef = useRef(command);
  commandRef.current = command;
  useEffect(() => attachInput(hostRef.current!.parentElement!, (c) => commandRef.current(c), () => screenRef.current === "play"), []);

  // Debug metrics overlay (?debug).
  useEffect(() => {
    if (!debug) return;
    const id = setInterval(() => {
      const m = engineRef.current?.metrics();
      if (m) setMetrics(`${m.fps} FPS · ${m.frameMs}ms · cpu ${m.cpuMs}ms · gpu-submit ${m.renderMs}ms · Q${m.level} · ${m.calls} calls · ${Math.round(m.triangles / 1000)}k tris · DPR ${m.pixelRatio}`);
    }, 500);
    return () => clearInterval(id);
  }, [debug]);

  /* ------------------------------------------------------------- actions */
  const nav = (n: Screen) => {
    setBack(screen);
    setScreen(n);
  };
  const updateSettings = (patch: Partial<Settings>) => setSave((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  const playLevel = (l: Level) => {
    setLevel(l);
    setWorld(l.world);
    engineRef.current?.showMenu(l.world);
    nav("brief");
  };
  const begin = () => {
    if (!level) return;
    setSave((s) => (s.seen.includes("controls") ? s : { ...s, seen: [...s.seen, "controls"] }));
    startRun({ mode: "adventure", level, difficulty: getSave().settings.difficulty });
  };
  const exitRun = () => {
    const e = engineRef.current;
    const sim = e?.sim;
    if (run?.mode === "adventure" && run.level && sim && sim.time > 3) setSave((s) => recordAttempt(s, run.level!.id));
    if (run?.mode === "endless" && sim && sim.time > 3) finishRun(sim, run);
    setPaused(false);
    audio.duck(false);
    setCount(null);
    e?.showMenu(run?.level?.world ?? world);
    setRun(null);
    setScreen(run?.mode === "adventure" ? "levels" : "title");
  };
  const toMenu = (to: Screen) => {
    engineRef.current?.showMenu(run?.level?.world ?? world);
    setRun(null);
    setScreen(to);
  };

  /* --------------------------------------------------------------- render */
  const showPad = screen === "play" && (settings.buttons || (run && difficultyById(run.difficulty).id === "little" && isTouch()));
  return (
    <div className="ta-root" dir="rtl" data-run-surface data-screen={screen} data-capture={capture ? "" : undefined}>
      <div className="ta-canvas" ref={hostRef} />
      {flash ? <div className="ta-flash" aria-hidden /> : null}
      {capture ? null : (
        <div className="ta-ui">
          {screen === "title" && (
            <Title
              save={save}
              onPlay={() => playLevel(nextToPlay(save))}
              onNav={(n) => nav(n)}
              onEndless={() => startRun({ mode: "endless", difficulty: settings.difficulty })}
              onPractice={() => startRun({ mode: "practice", difficulty: settings.difficulty })}
            />
          )}
          {screen === "difficulty" && (
            <DifficultyPicker
              value={settings.difficulty}
              onPick={(d) => {
                updateSettings({ difficulty: d, autoAssist: d === "little" ? settings.autoAssist : settings.autoAssist });
                setScreen(back === "difficulty" ? "title" : back);
              }}
              onBack={() => setScreen(back === "difficulty" ? "title" : back)}
            />
          )}
          {screen === "worlds" && (
            <WorldMap
              save={save}
              selected={world}
              onSelect={(w) => {
                if (w !== world) {
                  setWorld(w);
                  engineRef.current?.showMenu(w);
                }
              }}
              onOpen={(w) => {
                setWorld(w);
                engineRef.current?.showMenu(w);
                nav("levels");
              }}
              onBack={() => setScreen("title")}
            />
          )}
          {screen === "levels" && <LevelPath save={save} world={world} onPick={playLevel} onBack={() => setScreen("worlds")} />}
          {screen === "brief" && level && <Brief save={save} level={level} onStart={begin} onBack={() => setScreen("levels")} onDifficulty={() => nav("difficulty")} />}
          {screen === "shop" && (
            <Shop
              save={save}
              onSave={(s) => setSave(s)}
              onBack={() => {
                engineRef.current?.setLook(getSave().equip);
                setScreen("title");
              }}
              onCheer={() => engineRef.current?.cheer()}
              onPreview={(slot: Slot, id) => engineRef.current?.setLook(id ? { ...getSave().equip, [slot]: id } : getSave().equip)}
            />
          )}
          {screen === "achievements" && <Achievements save={save} onBack={() => setScreen("title")} />}
          {screen === "settings" && (
            <SettingsScreen
              save={save}
              onChange={updateSettings}
              onBack={() => setScreen("title")}
              onReset={() => {
                const fresh = emptySave();
                setSave({ ...fresh, settings: getSave().settings });
                setScreen("title");
              }}
            />
          )}
          {screen === "play" && hud && run && (
            <>
              <HudBar hud={hud} onPause={pause} />
              {sign ? <p className="ta-sign">{sign}</p> : null}
              {count !== null ? <Countdown n={count} gentle={count === -1} onTap={go} /> : null}
              {showPad ? <TouchPad onInput={(i) => command(i)} /> : null}
              {paused ? (
                <PauseMenu
                  onResume={resume}
                  onRestart={run.mode !== "practice" ? () => startRun(run) : undefined}
                  onExit={exitRun}
                  music={settings.music}
                  sfx={settings.sfx}
                  setMusic={(v) => updateSettings({ music: v })}
                  setSfx={(v) => updateSettings({ sfx: v })}
                  exitLabel={run.mode === "adventure" ? "العودة إلى المراحل" : "العودة إلى القائمة"}
                />
              ) : null}
            </>
          )}
          {screen === "results" && outcome && run && (
            <Results
              result={outcome.result}
              reward={outcome.reward}
              platform={outcome.platform}
              coinGoal={outcome.coinGoal}
              levelName={run.level ? run.level.name : run.mode === "endless" ? "انطلاق حر" : "تدريب"}
              missionLabel={run.level ? missionText(run.level.mission) : ""}
              hasNext={!!(run.level && nextLevel(run.level.id))}
              onNext={() => {
                const n = run.level && nextLevel(run.level.id);
                if (n) {
                  engineRef.current?.showMenu(n.world);
                  setLevel(n);
                  setWorld(n.world);
                  setScreen("brief");
                }
              }}
              onRetry={() => startRun({ ...run, difficulty: getSave().settings.difficulty })}
              onMap={() => toMenu(run.mode === "adventure" ? "levels" : "title")}
            />
          )}
          <Toasts items={toasts} />
          {debug ? <p className="ta-debug">{metrics}</p> : null}
        </div>
      )}
    </div>
  );
}

function readHud(sim: RunSim, info: RunInfo, best: number): Hud {
  const L = sim.track.p.length ?? 1;
  return {
    coins: sim.coins,
    coinGoal: sim.goal.coinGoal,
    gems: [...sim.gems],
    gemTotal: sim.goal.gemTotal,
    keyLevel: info.level?.mission.type === "key",
    key: sim.key,
    hearts: sim.hearts,
    maxHearts: sim.maxHearts,
    powers: (Object.keys(sim.power) as PowerId[]).map((id) => ({ id, left: sim.power[id] ?? 0, max: sim.powerMax[id] ?? 1 })),
    progress: sim.progress,
    checkpoints: sim.track.markers.filter((m) => m.type === "checkpoint").map((m) => m.s / L),
    distance: Math.round(sim.s),
    mode: info.mode,
    world: sim.world,
    best,
  };
}

function rotate(list: WorldId[], first: WorldId): WorldId[] {
  const i = list.indexOf(first);
  return i < 0 ? list : [...list.slice(i), ...list.slice(0, i)];
}

function isTouch() {
  return typeof window !== "undefined" && matchMedia("(pointer: coarse)").matches;
}

