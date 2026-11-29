"use client";

/* eslint-disable @next/next/no-img-element -- approved scene files and character art */
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { IconName } from "@/components/jamool/icons";
import { WorldControlIcon as Icon } from "@/components/ui/WorldControlIcon";
import { useReward, type RewardResult } from "@/components/jamool/Reward";
import { badges } from "@/data/badges";
import { completeActivity } from "@/lib/progress";
import { useLang, type Lang } from "@/lib/prefs";
import { cn } from "@/lib/cn";
import { bands, makeGenerator, opInfo, type BandId, type Generator, type Op, type Question } from "@/lib/math-tug/questions";
import { accuracy, aiTurn, answer, configFor, nextRound, startMatch, tick, type AiLevel, type MatchState, type Side } from "@/lib/math-tug/match";
import { ART, Arena } from "./Arena";
import { setLoops, sfx as playFx, warmUp, type Fx } from "./audio";
import { Emblem, emblems, type EmblemId } from "./Emblems";
import { T, bandEn, opEn, type Strings } from "./i18n";
import { TeamCard, digits, usesTiles } from "./TeamCard";
import "./mathtug.css";

type Mode = "solo" | "duo";
type Team = { name: string; emblem: EmblemId };
type Settings = { mode: Mode; band: BandId; ops: Op[] | "all"; ai: AiLevel; bo3: boolean; sound: boolean; music: boolean; blue: Team; red: Team; seenIntro: boolean };
const DEFAULTS: Settings = { mode: "solo", band: 2, ops: "all", ai: "normal", bo3: false, sound: true, music: true, blue: { name: "", emblem: "star" }, red: { name: "", emblem: "moon" }, seenIntro: false };
const KEY = "jamool.mathtug.v2";

function loadSettings(): Settings {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!v) return DEFAULTS;
    return { ...DEFAULTS, ...v, mode: v.mode === "duo" ? "duo" : "solo", blue: { ...DEFAULTS.blue, ...v.blue }, red: { ...DEFAULTS.red, ...v.red } };
  } catch {
    return DEFAULTS;
  }
}
function saveSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* private mode: settings last for this visit */
  }
}

type Screen = "home" | "setup" | "intro" | "count" | "play" | "result";
const bandTitle = (b: BandId, lang: Lang) => (lang === "ar" ? bands.find((x) => x.id === b)!.title : bandEn[b]);
const opTitle = (o: Op, lang: Lang) => (lang === "ar" ? opInfo[o].label : opEn[o]);
const latin = (s: string) => s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

/** Display names, with sensible defaults when a team was left unnamed. */
function names(s: Settings, t: Strings): Record<Side, string> {
  return { blue: s.blue.name.trim() || t.defaultBlue, red: s.mode === "solo" ? t.fox : s.red.name.trim() || t.defaultRed };
}

/**
 * «شدّ الحبل»: home → setup (mode, teams, level) → intro → countdown →
 * full-screen match → results. «العب الآن» reuses the last setup. Match
 * rules are the pure simulation in lib/math-tug/match; the stage only shows
 * its state. Language and digits follow the platform's language toggle.
 */
export function MathTug() {
  const lang = useLang();
  const t = T[lang];
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [screen, setScreen] = useState<Screen>("home");
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    setS(loadSettings());
    setReduced(matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  const set = (patch: Partial<Settings>) =>
    setS((cur) => {
      const next = { ...cur, ...patch };
      saveSettings(next);
      return next;
    });
  const sfx = useCallback((k: Fx) => playFx(k, s.sound), [s.sound]);
  useEffect(() => {
    const w = () => warmUp();
    window.addEventListener("pointerdown", w, { once: true });
    window.addEventListener("keydown", w, { once: true });
    return () => {
      window.removeEventListener("pointerdown", w);
      window.removeEventListener("keydown", w);
      void setLoops(false);
    };
  }, []);
  const inMatch = screen === "intro" || screen === "count" || screen === "play" || screen === "result";
  useEffect(() => {
    void setLoops(inMatch && s.music);
  }, [inMatch, s.music]);

  const startMatchFlow = () => {
    sfx("tap");
    setScreen(s.seenIntro || reduced ? "count" : "intro");
    if (!s.seenIntro) set({ seenIntro: true });
  };
  const toggles = (
    <>
      <RoundIcon icon={s.sound ? "speaker" : "mute"} label={t.sfx[s.sound ? 0 : 1]} onClick={() => set({ sound: !s.sound })} />
      <RoundIcon icon={s.music ? "music" : "musicOff"} label={t.music[s.music ? 0 : 1]} onClick={() => set({ music: !s.music })} />
    </>
  );

  return (
    <div className="mt-stage" dir={t.dir} data-screen={screen}>
      {screen === "home" ? <Home s={s} t={t} lang={lang} onQuick={startMatchFlow} onSetup={() => { sfx("tap"); setScreen("setup"); }} toggles={toggles} /> : null}
      {screen === "setup" ? <Setup s={s} set={set} t={t} lang={lang} sfx={sfx} onBack={() => setScreen("home")} onStart={startMatchFlow} toggles={toggles} /> : null}
      {inMatch ? <Match key={`${s.mode}-${s.band}-${JSON.stringify(s.ops)}-${s.bo3}`} s={s} t={t} lang={lang} screen={screen} setScreen={setScreen} reduced={reduced} sfx={sfx} toggles={toggles} /> : null}
    </div>
  );
}

function RoundIcon({ icon, label, onClick, href }: { icon: IconName; label: string; onClick?: () => void; href?: string }) {
  return href ? (
    <Link href={href} className="mt-round" aria-label={label} title={label}>
      <Icon name={icon} size={30} />
    </Link>
  ) : (
    <button type="button" className="mt-round" onClick={onClick} aria-label={label} title={label}>
      <Icon name={icon} size={30} />
    </button>
  );
}

function TeamChip({ side, name, emblem }: { side: Side; name: string; emblem: EmblemId | "fox" }) {
  return (
    <span className={cn("mt-chip", `is-${side}`)}>
      <span className="mt-chip-emblem">{emblem === "fox" ? <img src="/assets/characters/thaloob.webp" alt="" /> : <Emblem id={emblem} />}</span>
      <b>{name}</b>
    </span>
  );
}

/* ------------------------------ home ------------------------------ */

function Home({ s, t, lang, onQuick, onSetup, toggles }: { s: Settings; t: Strings; lang: Lang; onQuick: () => void; onSetup: () => void; toggles: ReactNode }) {
  const n = names(s, t);
  return (
    <div className="mt-page">
      <div className="mt-topbar">
        <RoundIcon icon="home" label={t.games} href="/games" />
        <span className="flex-1" />
        <div className="mt-toggles">{toggles}</div>
      </div>
      <div className="mt-hero">
        <div className="mt-hero-stage">
          <img src={`${ART}/personss.gif`} alt="" />
        </div>
        <div className="mt-hero-copy">
          <h1 className="mt-logo">{t.title}</h1>
          <p className="mt-tag">{t.tagline}</p>
          <div className="mt-hero-actions">
            <button type="button" className="mt-btn is-gold is-xl" onClick={onQuick} autoFocus>
              <Icon name="play" size={34} />
              {t.playNow}
            </button>
            <button type="button" className="mt-btn is-white is-xl" onClick={onSetup}>
              <Icon name="gear" size={32} />
              {t.newMatch}
            </button>
          </div>
          <div className="mt-last">
            <span className="mt-last-label">{t.lastSetup}</span>
            <div className="mt-last-row">
              <TeamChip side="blue" name={n.blue} emblem={s.blue.emblem} />
              <span className="mt-vs">{t.vs}</span>
              <TeamChip side="red" name={n.red} emblem={s.mode === "solo" ? "fox" : s.red.emblem} />
            </div>
            <span className="mt-last-meta">
              {bandTitle(s.band, lang)} · {s.ops === "all" ? t.mixed : s.ops.map((o) => opTitle(o, lang)).join(lang === "ar" ? "، " : ", ")} · {s.bo3 ? t.bestOf3 : t.oneRound}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ setup ------------------------------ */

function Setup({ s, set, t, lang, sfx, onBack, onStart, toggles }: { s: Settings; set: (p: Partial<Settings>) => void; t: Strings; lang: Lang; sfx: (k: Fx) => void; onBack: () => void; onStart: () => void; toggles: ReactNode }) {
  const [step, setStep] = useState(0);
  const go = (n: number) => {
    sfx("tap");
    if (n < 0) return onBack();
    setStep(n);
  };
  const band = bands.find((b) => b.id === s.band)!;
  const chosen = s.ops === "all" ? [] : s.ops;
  const toggleOp = (o: Op) => {
    sfx("tap");
    const next = chosen.includes(o) ? chosen.filter((x) => x !== o) : [...chosen, o];
    set({ ops: next.length && next.length < band.ops.length ? next : "all" });
  };

  return (
    <div className="mt-page">
      <div className="mt-topbar">
        <RoundIcon icon="home" label={t.games} href="/games" />
        <ol className="mt-stepper">
          {t.step.map((label, i) => (
            <li key={label} className={cn(i === step && "is-now", i < step && "is-done")}>
              <button type="button" onClick={() => go(i)} disabled={i > step} aria-current={i === step ? "step" : undefined}>
                <span className="mt-stepper-n">{i < step ? <Icon name="check" size={22} /> : digits(String(i + 1), lang)}</span>
                <span className="mt-stepper-l">{label}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-toggles">{toggles}</div>
      </div>

      <div key={step} className="mt-panel-card">
        {step === 0 ? (
          <div className="mt-modes">
            {[
              { id: "solo" as const, title: t.modeSolo, line: t.modeSoloLine },
              { id: "duo" as const, title: t.modeDuo, line: t.modeDuoLine },
            ].map((m) => (
              <button key={m.id} type="button" className={cn("mt-mode", `is-${m.id}`, s.mode === m.id && "is-on")} onClick={() => { set({ mode: m.id }); go(1); }} aria-pressed={s.mode === m.id}>
                <span className="mt-mode-art">{m.id === "solo" ? <img src="/assets/characters/thaloob.webp" alt="" className="mt-mode-fox" /> : <img src={`${ART}/ready.webp`} alt="" className="mt-mode-scene" />}</span>
                <span className="mt-mode-title">{m.title}</span>
                <span className="mt-mode-line">{m.line}</span>
                <span className="mt-mode-tick" aria-hidden>
                  <Icon name={s.mode === m.id ? "check" : "play"} size={26} />
                </span>
              </button>
            ))}
          </div>
        ) : null}

        {step === 1 ? (
          <div className="mt-teams" dir="ltr">
            <TeamSetup side="blue" t={t} team={s.blue} onChange={(blue) => set({ blue })} sfx={sfx} />
            <span className="mt-teams-vs">{t.vs}</span>
            {s.mode === "solo" ? (
              <div className="mt-team-card is-red" dir={t.dir}>
                <div className="mt-team-head">
                  <span className="mt-team-emblem">
                    <img src="/assets/characters/thaloob.webp" alt="" />
                  </span>
                  <b>{t.fox}</b>
                </div>
                <p className="mt-team-label">{t.foxLevel}</p>
                <div className="mt-ai">
                  {(["easy", "normal", "hard"] as AiLevel[]).map((k, i) => (
                    <button key={k} type="button" className={cn("mt-ai-opt", s.ai === k && "is-on")} aria-pressed={s.ai === k} onClick={() => { sfx("tap"); set({ ai: k }); }}>
                      <span className="mt-ai-stars" aria-hidden>
                        {[0, 1, 2].map((j) => (
                          <span key={j} className={cn(j > i && "is-off")}>
                            <Icon name="star" size={24} />
                          </span>
                        ))}
                      </span>
                      <span>{t.aiLevels[k]}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <TeamSetup side="red" t={t} team={s.red} onChange={(red) => set({ red })} sfx={sfx} />
            )}
          </div>
        ) : null}

        {step === 2 ? (
          <div className="mt-levels">
            <p className="mt-section">{t.level}</p>
            <div className="mt-bands">
              {bands.map((b) => (
                <button key={b.id} type="button" className={cn("mt-band", `b${b.id}`, s.band === b.id && "is-on")} aria-pressed={s.band === b.id} onClick={() => { sfx("tap"); set({ band: b.id, ops: "all" }); }}>
                  <span className="mt-band-badge">{digits(String(b.id), lang)}</span>
                  <span className="mt-band-title">{bandTitle(b.id, lang)}</span>
                  <span className="mt-band-ages">{t.ages(lang === "ar" ? b.ages : latin(b.ages))}</span>
                  <bdi dir="ltr" className="mt-band-ops">{b.ops.slice(0, 4).map((o) => opInfo[o].symbol).join("  ")}</bdi>
                </button>
              ))}
            </div>
            <p className="mt-section">{t.math}</p>
            <div className="mt-ops">
              <button type="button" className={cn("mt-op", s.ops === "all" && "is-on")} onClick={() => { sfx("tap"); set({ ops: "all" }); }} aria-pressed={s.ops === "all"}>
                <bdi dir="ltr" className="mt-op-sym">✦</bdi>
                <span>{t.mixed}</span>
              </button>
              {band.ops.map((o) => (
                <button key={o} type="button" className={cn("mt-op", chosen.includes(o) && "is-on")} onClick={() => toggleOp(o)} aria-pressed={chosen.includes(o)}>
                  <bdi dir="ltr" className="mt-op-sym">{lang === "en" ? latin(opInfo[o].symbol) : opInfo[o].symbol}</bdi>
                  <span>{opTitle(o, lang)}</span>
                </button>
              ))}
            </div>
            <p className="mt-section">{t.rounds}</p>
            <div className="mt-seg" role="group" aria-label={t.rounds}>
              <button type="button" aria-pressed={!s.bo3} className={cn(!s.bo3 && "is-on")} onClick={() => set({ bo3: false })}>{t.oneRound}</button>
              <button type="button" aria-pressed={s.bo3} className={cn(s.bo3 && "is-on")} onClick={() => set({ bo3: true })}>{t.bestOf3}</button>
            </div>
          </div>
        ) : null}

        <div className="mt-panel-foot">
          <button type="button" className="mt-btn is-white" onClick={() => go(step - 1)}>
            {t.back}
          </button>
          {step < 2 ? (
            <button type="button" className="mt-btn is-gold" onClick={() => go(step + 1)}>
              {t.next}
              <Icon name={t.dir === "rtl" ? "next" : "prev"} size={26} />
            </button>
          ) : (
            <button type="button" className="mt-btn is-gold is-xl" onClick={onStart}>
              <Icon name="bolt" size={30} />
              {t.start}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function TeamSetup({ side, t, team, onChange, sfx }: { side: Side; t: Strings; team: Team; onChange: (t: Team) => void; sfx: (k: Fx) => void }) {
  return (
    <div className={cn("mt-team-card", `is-${side}`)} dir={t.dir}>
      <div className="mt-team-head">
        <span className="mt-team-emblem">
          <Emblem id={team.emblem} />
        </span>
        <b>{side === "blue" ? t.blueTeam : t.redTeam}</b>
      </div>
      <label className="mt-team-label" htmlFor={`team-${side}`}>{t.teamName}</label>
      <input id={`team-${side}`} className="mt-input" value={team.name} maxLength={14} placeholder={side === "blue" ? t.defaultBlue : t.defaultRed} onChange={(e) => onChange({ ...team, name: e.target.value })} autoComplete="off" />
      <p className="mt-team-label">{t.emblem}</p>
      <div className="mt-emblems" role="group" aria-label={t.emblem}>
        {emblems.map((e) => (
          <button key={e} type="button" className={cn("mt-emblem-opt", team.emblem === e && "is-on")} aria-pressed={team.emblem === e} aria-label={e} onClick={() => { sfx("tap"); onChange({ ...team, emblem: e }); }}>
            <Emblem id={e} />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ match ------------------------------ */

type Seat = { q: Question; id: number };
type Bot = { thinking: boolean; typing: string | null; verdict: "right" | "wrong" | null };

function Match({ s, t, lang, screen, setScreen, reduced, sfx, toggles }: { s: Settings; t: Strings; lang: Lang; screen: Screen; setScreen: (x: Screen) => void; reduced: boolean; sfx: (k: Fx) => void; toggles: ReactNode }) {
  const cfg = useMemo(() => configFor(s.band, s.bo3), [s.band, s.bo3]);
  const seed = useMemo(() => Math.floor(Math.random() * 1e9), []);
  const gens = useMemo<Record<Side, Generator>>(() => ({ blue: makeGenerator(s.band, s.ops, seed), red: makeGenerator(s.band, s.ops, seed + 7919) }), [s.band, s.ops, seed]);
  const [m, setM] = useState<MatchState>(() => startMatch(cfg));
  const mRef = useRef(m);
  mRef.current = m;
  const [seats, setSeats] = useState<Record<Side, Seat>>(() => ({ blue: { q: gens.blue.next(), id: 0 }, red: { q: gens.red.next(), id: 0 } }));
  const seatsRef = useRef(seats);
  seatsRef.current = seats;
  const [paused, setPaused] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [bot, setBot] = useState<Bot>({ thinking: false, typing: null, verdict: null });
  const [rewards, setRewards] = useState<RewardResult | null>(null);
  const opStats = useRef<Record<string, { ok: number; all: number }>>({});
  const reward = useReward();
  const roll = useMemo(() => {
    let x = seed % 2147483646 || 1;
    return () => (x = (x * 16807) % 2147483647) / 2147483647;
  }, [seed]);
  const n = names(s, t);
  const live = screen === "play" && !paused && (m.phase === "play" || m.phase === "sudden");

  /* intro → countdown → play */
  useEffect(() => {
    if (screen === "intro") {
      const tm = window.setTimeout(() => setScreen("count"), 2600);
      return () => window.clearTimeout(tm);
    }
    if (screen !== "count") return;
    let c = 3;
    setCount(c);
    sfx("beep");
    const iv = window.setInterval(() => {
      c -= 1;
      setCount(c);
      if (c > 0) sfx("beep");
      if (c === 0) sfx("go");
      if (c < 0) {
        window.clearInterval(iv);
        setCount(null);
        setScreen("play");
      }
    }, reduced ? 500 : 800);
    return () => window.clearInterval(iv);
  }, [screen, setScreen, sfx, reduced]);

  /* clock */
  useEffect(() => {
    if (!live || cfg.roundSeconds === null) return;
    const iv = window.setInterval(() => setM((cur) => tick(cur, cfg, 0.25)), 250);
    return () => window.clearInterval(iv);
  }, [live, cfg]);

  const submit = useCallback(
    (side: Side, correct: boolean, ms: number, id: number) => {
      const before = mRef.current;
      const after = answer(before, cfg, side, correct, ms, id);
      if (after === before) return;
      setM(after);
      if (side === "blue" || s.mode === "duo") {
        const op = seatsRef.current[side].q.op;
        const st = (opStats.current[op] ??= { ok: 0, all: 0 });
        st.all += 1;
        if (correct) st.ok += 1;
      }
      if (correct) {
        sfx("rope");
        if (after[side].streak === 3 || after[side].streak === 6) window.setTimeout(() => sfx("combo"), 250);
      }
      setSeats((cur) => ({ ...cur, [side]: { q: gens[side].next(), id: cur[side].id + 1 } }));
    },
    [cfg, gens, s.mode, sfx],
  );

  /* the computer: thinks at a human pace, then types its own answer */
  useEffect(() => {
    if (s.mode !== "solo" || !live) return;
    const turn = aiTurn(s.ai, s.band, roll);
    const q = seatsRef.current.red.q;
    const id = seatsRef.current.red.id;
    const wrong = q.choices.filter((c) => c !== q.answer);
    const text = turn.correct || !wrong.length ? q.answer : wrong[Math.floor(roll() * wrong.length)];
    const timers: number[] = [];
    setBot({ thinking: true, typing: null, verdict: null });
    if (!usesTiles(q)) {
      const typeAt = Math.max(300, turn.ms - 180 * text.length - 250);
      text.split("").forEach((_, i) => timers.push(window.setTimeout(() => setBot((b) => ({ ...b, typing: text.slice(0, i + 1) })), typeAt + i * 180)));
    }
    timers.push(window.setTimeout(() => setBot((b) => ({ ...b, thinking: false, verdict: turn.correct ? "right" : "wrong" })), turn.ms));
    timers.push(window.setTimeout(() => submit("red", turn.correct, turn.ms, id), turn.ms + (turn.correct ? 450 : 1150)));
    return () => timers.forEach(clearTimeout);
  }, [s.mode, s.ai, s.band, live, seats.red.id, roll, submit]);

  /* round / match end */
  useEffect(() => {
    if (m.phase === "roundOver") {
      sfx("good");
      const tm = window.setTimeout(() => setM((cur) => nextRound(cur, cfg)), 3000);
      return () => window.clearTimeout(tm);
    }
    if (m.phase === "over" && screen === "play") {
      sfx("win");
      let res: RewardResult | null = null;
      if (m.winner === "blue" || (s.mode === "duo" && m.winner === "red")) res = reward("mathtug:win", 3);
      for (const [op, st] of Object.entries(opStats.current)) if (st.ok >= 5 && st.ok / st.all >= 0.8) completeActivity(`mathtug:op-${op}`, 1);
      setRewards(res);
      const tm = window.setTimeout(() => setScreen("result"), 3600);
      return () => window.clearTimeout(tm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m.phase]);

  const restart = () => {
    setM(startMatch(cfg));
    setSeats((cur) => ({ blue: { q: gens.blue.next(), id: cur.blue.id + 1 }, red: { q: gens.red.next(), id: cur.red.id + 1 } }));
    opStats.current = {};
    setRewards(null);
    setScreen("count");
  };

  const ended = m.phase === "over" ? m.winner : m.phase === "roundOver" ? m.roundWinner : null;
  const stage = screen === "intro" || screen === "count" ? "ready" : "play";
  const winName = (w: Side | "draw" | null) => (w === "blue" ? n.blue : w === "red" ? n.red : "");
  const banner =
    m.phase === "roundOver"
      ? m.roundWinner === "draw" ? t.draw : t.roundTo(winName(m.roundWinner))
      : m.phase === "over"
        ? m.winner === "draw" ? t.draw : s.mode === "solo" ? (m.winner === "blue" ? t.youWin : t.foxWins) : t.wins(winName(m.winner))
        : null;

  const card = (side: Side, flipped?: boolean) => (
    <TeamCard
      side={side}
      name={n[side]}
      emblem={side === "red" && s.mode === "solo" ? "fox" : s[side].emblem}
      score={m[side].correct}
      q={seats[side].q}
      id={seats[side].id}
      lang={lang}
      t={t}
      live={live}
      bot={side === "red" && s.mode === "solo" ? bot : undefined}
      onAnswer={(ok, ms, id) => submit(side, ok, ms, id)}
      sound={(k) => sfx(k)}
      keyboard={s.mode === "solo" && side === "blue"}
      flipped={flipped}
    />
  );

  return (
    <div className={cn("mt-match", `mode-${s.mode}`)}>
      <header className="mt-hud">
        <RoundIcon icon="home" label={t.games} href="/games" />
        <div className="mt-hud-mid">
          {cfg.roundsToWin > 1 ? (
            <span className="mt-rounds" dir="ltr">
              <span className="is-blue">{digits(String(m.blue.rounds), lang)}</span>
              <span>:</span>
              <span className="is-red">{digits(String(m.red.rounds), lang)}</span>
            </span>
          ) : null}
          {m.phase === "sudden" ? <span className="mt-clock is-sudden">{t.sudden}</span> : m.left !== null ? <span className={cn("mt-clock", m.left <= 10 && "is-low")}>{digits(String(Math.ceil(m.left)), lang)}</span> : null}
        </div>
        <div className="mt-toggles">
          <RoundIcon icon="pause" label={t.pause} onClick={() => setPaused(true)} />
          {toggles}
        </div>
      </header>

      <div className="mt-board" dir="ltr">
        <div className="mt-col is-blue">{card("blue")}</div>
        <div className="mt-col is-mid">
          <Arena rope={m.rope} stage={stage} winner={m.phase === "over" ? m.winner : null} reduced={reduced}>
            {m.lastPull && m[m.lastPull.side].streak >= 3 && live ? (
              <span key={m.lastPull.seq} className={cn("mt-combo", `is-${m.lastPull.side}`)}>{t.streak(digits(String(m[m.lastPull.side].streak), lang))}</span>
            ) : null}
            {banner ? <span className={cn("mt-banner", `is-${ended}`)}>{banner}</span> : null}
            {screen === "intro" ? (
              <div className="mt-stage-note" dir={t.dir}>
                <p>{t.ready}</p>
                <button type="button" className="mt-btn is-white is-sm" onClick={() => setScreen("count")}>{t.skip}</button>
              </div>
            ) : null}
            {screen === "count" && count !== null ? (
              <span key={count} className="mt-count" aria-live="assertive">{count > 0 ? digits(String(count), lang) : t.go}</span>
            ) : null}
          </Arena>
        </div>
        <div className="mt-col is-red">{card("red", s.mode === "duo")}</div>
      </div>
      {s.mode === "duo" ? <p className="mt-rotate">{t.rotate}</p> : null}

      {paused ? (
        <div className="mt-overlay" role="dialog" aria-modal="true" aria-label={t.pause}>
          <div className="mt-sheet">
            <span className="mt-sheet-icon"><Icon name="pause" size={56} /></span>
            <h2>{t.pause}</h2>
            <div className="mt-sheet-actions">
              <button type="button" className="mt-btn is-gold is-xl" autoFocus onClick={() => setPaused(false)}>
                <Icon name="play" size={30} />
                {t.resume}
              </button>
              <button type="button" className="mt-btn is-white" onClick={() => { setPaused(false); restart(); }}>
                <Icon name="replay" size={26} />
                {t.restart}
              </button>
              <Link href="/games" className="mt-btn is-white">
                <Icon name="home" size={26} />
                {t.games}
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {screen === "result" ? <Results s={s} t={t} lang={lang} m={m} n={n} rewards={rewards} onReplay={restart} onSettings={() => setScreen("setup")} /> : null}
    </div>
  );
}

function Results({ s, t, lang, m, n, rewards, onReplay, onSettings }: { s: Settings; t: Strings; lang: Lang; m: MatchState; n: Record<Side, string>; rewards: RewardResult | null; onReplay: () => void; onSettings: () => void }) {
  const winner = m.winner;
  const title = s.mode === "duo" ? (winner === "draw" ? t.draw : t.results.duo(winner === "blue" ? n.blue : n.red)) : winner === "blue" ? t.results.win : winner === "draw" ? t.draw : t.results.lose;
  const team = (side: Side) => (
    <div className={cn("mt-res-team", `is-${side}`, winner === side && "is-win")}>
      {winner === side ? (
        <span className="mt-res-crown">
          <Icon name="trophy" size={34} />
        </span>
      ) : null}
      <span className="mt-res-emblem">{side === "red" && s.mode === "solo" ? <img src="/assets/characters/thaloob.webp" alt="" /> : <Emblem id={s[side].emblem} />}</span>
      <b>{n[side]}</b>
      <span className="mt-res-score">{digits(String(m[side].correct), lang)}</span>
      <small>{t.results.correct}</small>
    </div>
  );
  return (
    <div className="mt-overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div className="mt-sheet is-result" dir={t.dir}>
        <div className="mt-res-scene">
          <img src={`${ART}/${winner === "red" ? "final-red" : winner === "blue" ? "final-blue" : "ready"}.webp`} alt="" />
        </div>
        <h2>{title}</h2>
        <div className="mt-res-teams" dir="ltr">
          {team("blue")}
          <span className="mt-vs">{t.vs}</span>
          {team("red")}
        </div>
        {s.mode === "solo" && s.band > 2 ? (
          <div className="mt-stats">
            <div className="mt-stat"><b>{digits(`${accuracy(m.blue)}%`, lang)}</b><span>{t.results.accuracy}</span></div>
            <div className="mt-stat"><b>{digits(String(m.blue.best), lang)}</b><span>{t.results.streak}</span></div>
          </div>
        ) : null}
        {rewards?.points ? <p className="mt-points">{t.results.points(digits(String(rewards.points), lang))}</p> : null}
        {rewards?.unlocked.length ? <p className="mt-new-badge">{t.results.badge}: {rewards.unlocked.map((b) => badges.find((x) => x.id === b.id)?.name).join("، ")}</p> : null}
        <p className="mt-next-line">{t.results.next}</p>
        <div className="mt-sheet-actions">
          <button type="button" className="mt-btn is-gold is-xl" autoFocus onClick={onReplay}>
            <Icon name="replay" size={30} />
            {t.results.again}
          </button>
          <button type="button" className="mt-btn is-white" onClick={onSettings}>
            <Icon name="gear" size={26} />
            {t.results.settings}
          </button>
          <Link href="/games" className="mt-btn is-white">
            <Icon name="home" size={26} />
            {t.games}
          </Link>
        </div>
      </div>
    </div>
  );
}
