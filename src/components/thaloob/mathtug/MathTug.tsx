"use client";

/* eslint-disable @next/next/no-img-element -- game sprites */
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/jamool/icons";
import { RoundBtn, useReward, type RewardResult } from "@/components/jamool/Reward";
import { badges } from "@/data/badges";
import { completeActivity } from "@/lib/progress";
import { setLoops, sfx as playFx, warmUp, type Fx } from "./audio";
import { cn } from "@/lib/cn";
import { bands, makeGenerator, opInfo, type BandId, type Generator, type Op, type Question } from "@/lib/math-tug/questions";
import { accuracy, aiProfiles, aiTurn, answer, configFor, nextRound, startMatch, tick, type AiLevel, type MatchState, type Side } from "@/lib/math-tug/match";
import { ART, Arena, type Pose } from "./Arena";
import { QuestionPanel, digits } from "./QuestionPanel";

type Mode = "solo" | "duo";
type Settings = { mode: Mode; band: BandId; ops: Op[] | "all"; ai: AiLevel; arabic: boolean; bo3: boolean; sound: boolean; music: boolean; seenIntro: boolean };
const DEFAULTS: Settings = { mode: "solo", band: 2, ops: "all", ai: "normal", arabic: true, bo3: false, sound: true, music: true, seenIntro: false };
const KEY = "jamool.mathtug.v1";

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS;
    return v.mode === "solo" || v.mode === "duo" ? v : { ...v, mode: "solo" };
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

const MODES: { id: Mode; title: string; line: string; vs: [string, string] }[] = [
  { id: "solo", title: "تحدَّ ثعلوب", line: "أنت الفريق الأزرق، وثعلوب يقود الأحمر", vs: ["أنت", "ثعلوب"] },
  { id: "duo", title: "تحدَّ صديقك", line: "فريقان على جهاز واحد، لكل فريق أزراره", vs: ["الأزرق", "الأحمر"] },
];

type Screen = "home" | "mode" | "band" | "ops" | "intro" | "count" | "play" | "result";

/**
 * «شدّ الحبل»: home → mode → level → operations → intro → countdown →
 * match → results. Quick Play reuses the last choices. The match state is
 * the pure simulation in lib/math-tug/match; the arena only shows it.
 */
export function MathTug() {
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [screen, setScreen] = useState<Screen>("home");
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    setS(loadSettings());
    setReduced(matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  const set = (patch: Partial<Settings>) => setS((cur) => {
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
  const inMatch = screen === "count" || screen === "play" || screen === "result";
  useEffect(() => {
    void setLoops(inMatch && s.music);
  }, [inMatch, s.music]);

  const go = (sc: Screen) => {
    sfx("tap");
    setScreen(sc);
  };
  const startMatchFlow = () => {
    setScreen(s.seenIntro || reduced ? "count" : "intro");
    if (!s.seenIntro) set({ seenIntro: true });
  };

  return (
    <div className="mt-stage" data-screen={screen}>
      {screen === "home" ? <Home s={s} onQuick={startMatchFlow} onStart={() => go("mode")} sound={s.sound} toggleSound={() => set({ sound: !s.sound })} /> : null}
      {screen === "mode" ? (
        <Step title="كيف تريد أن تلعب؟" back={() => go("home")}>
          <div className="mt-modes">
            {MODES.map((m) => (
              <button key={m.id} type="button" className={cn("mt-mode", s.mode === m.id && "is-on")} onClick={() => { set({ mode: m.id }); go("band"); }}>
                <span className="mt-mode-art">
                  <img src={`${ART}/idle.webp`} alt="" />
                </span>
                <span className="mt-mode-vs" aria-hidden>
                  <b className="is-blue">{m.vs[0]}</b>
                  <i>ضد</i>
                  <b className="is-red">{m.vs[1]}</b>
                  {m.id === "solo" ? <img src="/assets/characters/thaloob.webp" alt="" className="mt-mode-fox" /> : null}
                </span>
                <span className="mt-mode-title">{m.title}</span>
                <span className="mt-mode-line">{m.line}</span>
                <span className="mt-mode-go" aria-hidden>
                  <Icon name="play" size={22} />
                </span>
              </button>
            ))}
          </div>
        </Step>
      ) : null}
      {screen === "band" ? (
        <Step title="اختر مستواك" back={() => go("mode")}>
          <div className="mt-bands">
            {bands.map((b) => (
              <button key={b.id} type="button" className={cn("mt-band", `b${b.id}`, s.band === b.id && "is-on")} onClick={() => { set({ band: b.id, ops: "all" }); go("ops"); }}>
                <span className="mt-band-stars" aria-hidden>{"★".repeat(b.id)}</span>
                <span className="mt-band-title">{b.title}</span>
                <span className="mt-band-ages">{b.ages} سنوات تقريبًا</span>
                <bdi dir="ltr" className="mt-band-ops">{b.ops.slice(0, 4).map((o) => opInfo[o].symbol).join("  ")}</bdi>
              </button>
            ))}
          </div>
        </Step>
      ) : null}
      {screen === "ops" ? <OpsStep s={s} set={set} back={() => go("band")} start={startMatchFlow} /> : null}
      {screen === "intro" || screen === "count" || screen === "play" || screen === "result" ? (
        <Match key={`${s.mode}-${s.band}`} s={s} screen={screen} setScreen={setScreen} reduced={reduced} sfx={sfx} toggleSound={() => set({ sound: !s.sound })} music={s.music} toggleMusic={() => set({ music: !s.music })} />
      ) : null}
    </div>
  );
}

function Home({ s, onQuick, onStart, sound, toggleSound }: { s: Settings; onQuick: () => void; onStart: () => void; sound: boolean; toggleSound: () => void }) {
  const band = bands.find((b) => b.id === s.band)!;
  return (
    <div className="mt-home">
      <div className="mt-home-top">
        <RoundBtn label="عالم الألعاب" href="/games" tone="dark">
          <Icon name="home" size={28} />
        </RoundBtn>
        <RoundBtn label={sound ? "إيقاف الصوت" : "تشغيل الصوت"} onClick={toggleSound} tone="dark">
          <Icon name={sound ? "speaker" : "mute"} size={26} />
        </RoundBtn>
      </div>
      <div className="mt-home-card">
        <h1 className="mt-logo">شدّ الحبل</h1>
        <p className="mt-tag">قوة التفكير تصنع الانتصار</p>
        <div className="mt-home-scene" aria-hidden>
          <img src={`${ART}/idle.webp`} alt="" />
        </div>
        <div className="mt-home-actions">
          <button type="button" className="mt-cta" onClick={onQuick} autoFocus>
            <Icon name="play" size={28} />
            لعب سريع
          </button>
          <button type="button" className="mt-cta is-soft" onClick={onStart}>
            اختر طريقة اللعب
          </button>
        </div>
        <p className="mt-quick-note">
          اللعب السريع: {MODES.find((m) => m.id === s.mode)!.title} · {band.title}
        </p>
      </div>
    </div>
  );
}

function Step({ title, back, children }: { title: string; back: () => void; children: React.ReactNode }) {
  return (
    <div className="mt-step">
      <div className="mt-step-head">
        <RoundBtn label="رجوع" onClick={back} tone="dark">
          <Icon name="next" size={26} />
        </RoundBtn>
        <h2>{title}</h2>
        <span className="size-14" aria-hidden />
      </div>
      <div className="mt-step-body">{children}</div>
    </div>
  );
}

function OpsStep({ s, set, back, start }: { s: Settings; set: (p: Partial<Settings>) => void; back: () => void; start: () => void }) {
  const band = bands.find((b) => b.id === s.band)!;
  const chosen = s.ops === "all" ? [] : s.ops;
  const toggle = (o: Op) => {
    const next = chosen.includes(o) ? chosen.filter((x) => x !== o) : [...chosen, o];
    set({ ops: next.length && next.length < band.ops.length ? next : "all" });
  };
  return (
    <Step title="ماذا نتدرّب اليوم؟" back={back}>
      <div className="mt-ops">
        <button type="button" className={cn("mt-op is-all", s.ops === "all" && "is-on")} onClick={() => set({ ops: "all" })} aria-pressed={s.ops === "all"}>
          <bdi dir="ltr" className="mt-op-sym">✦</bdi>
          <span>تحدٍّ منوّع</span>
        </button>
        {band.ops.map((o) => (
          <button key={o} type="button" className={cn("mt-op", chosen.includes(o) && "is-on")} onClick={() => toggle(o)} aria-pressed={chosen.includes(o)}>
            <bdi dir="ltr" className="mt-op-sym">{opInfo[o].symbol}</bdi>
            <span>{opInfo[o].label}</span>
          </button>
        ))}
      </div>
      <div className="mt-options">
        {s.mode === "solo" ? (
          <div className="mt-seg" role="group" aria-label="قوة ثعلوب">
            {(Object.keys(aiProfiles) as AiLevel[]).map((k) => (
              <button key={k} type="button" aria-pressed={s.ai === k} className={cn(s.ai === k && "is-on")} onClick={() => set({ ai: k })}>
                {aiProfiles[k].label}
              </button>
            ))}
          </div>
        ) : null}
        {(
          <div className="mt-seg" role="group" aria-label="عدد الجولات">
            <button type="button" aria-pressed={!s.bo3} className={cn(!s.bo3 && "is-on")} onClick={() => set({ bo3: false })}>جولة واحدة</button>
            <button type="button" aria-pressed={s.bo3} className={cn(s.bo3 && "is-on")} onClick={() => set({ bo3: true })}>أفضل ٣ جولات</button>
          </div>
        )}
        <div className="mt-seg" role="group" aria-label="شكل الأرقام">
          <button type="button" aria-pressed={s.arabic} className={cn(s.arabic && "is-on")} onClick={() => set({ arabic: true })}>١٢٣</button>
          <button type="button" aria-pressed={!s.arabic} className={cn(!s.arabic && "is-on")} onClick={() => set({ arabic: false })}>123</button>
        </div>
      </div>
      <button type="button" className="mt-cta mx-auto mt-6" onClick={start}>
        <Icon name="play" size={28} />
        إلى الساحة
      </button>
    </Step>
  );
}

/* ------------------------------------------------------------------ */

type Seat = { q: Question; id: number };

function Match({ s, screen, setScreen, reduced, sfx, toggleSound, music, toggleMusic }: { s: Settings; screen: Screen; setScreen: (x: Screen) => void; reduced: boolean; sfx: (k: Fx) => void; toggleSound: () => void; music: boolean; toggleMusic: () => void }) {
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
  const [aiThinking, setAiThinking] = useState(false);
  const [answered, setAnswered] = useState(0);
  const [rewards, setRewards] = useState<RewardResult | null>(null);
  const opStats = useRef<Record<string, { ok: number; all: number }>>({});
  const reward = useReward();
  const roll = useMemo(() => {
    let x = seed % 2147483646 || 1;
    return () => (x = (x * 16807) % 2147483647) / 2147483647;
  }, [seed]);

  const live = screen === "play" && !paused && (m.phase === "play" || m.phase === "sudden");

  /* intro → countdown */
  useEffect(() => {
    if (screen === "intro") {
      const t = window.setTimeout(() => setScreen("count"), 2600);
      return () => window.clearTimeout(t);
    }
    if (screen !== "count") return;
    setCount(3);
    let n = 3;
    sfx("beep");
    const iv = window.setInterval(() => {
      n -= 1;
      setCount(n);
      if (n > 0) sfx("beep");
      if (n === 0) sfx("go");
      if (n < 0) {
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
        setAnswered((a) => a + 1);
      }
      if (correct) {
        sfx("rope");
        if (after[side].streak === 3 || after[side].streak === 6) window.setTimeout(() => sfx("combo"), 250);
      }
      setSeats((cur) => ({ ...cur, [side]: { q: gens[side].next(), id: cur[side].id + 1 } }));
    },
    [cfg, gens, s.mode, sfx],
  );

  /* computer opponent: answers its own questions at a human pace */
  useEffect(() => {
    if (s.mode !== "solo" || !live) return;
    const turn = aiTurn(s.ai, s.band, roll);
    setAiThinking(true);
    const id = seats.red.id;
    const t = window.setTimeout(() => {
      setAiThinking(false);
      submit("red", turn.correct, turn.ms, id);
    }, turn.ms);
    return () => window.clearTimeout(t);
  }, [s.mode, s.ai, s.band, live, seats.red.id, roll, submit]);


  /* round / match end */
  useEffect(() => {
    if (m.phase === "roundOver") {
      sfx("good");
      const t = window.setTimeout(() => setM((cur) => nextRound(cur, cfg)), 2600);
      return () => window.clearTimeout(t);
    }
    if (m.phase === "over" && screen === "play") {
      sfx("win");
      // rewards: each counts once in the shared progress store
      let res: RewardResult | null = null;
      if (m.winner === "blue" || (s.mode === "duo" && m.winner === "red")) res = reward("mathtug:win", 3);
      for (const [op, st] of Object.entries(opStats.current)) if (st.ok >= 5 && st.ok / st.all >= 0.8) completeActivity(`mathtug:op-${op}`, 1);
      setRewards(res);
      const t = window.setTimeout(() => setScreen("result"), 2400);
      return () => window.clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m.phase]);

  const restart = () => {
    setM(startMatch(cfg));
    setSeats({ blue: { q: gens.blue.next(), id: seats.blue.id + 1 }, red: { q: gens.red.next(), id: seats.red.id + 1 } });
    setAnswered(0);
    opStats.current = {};
    setRewards(null);
    setScreen("count");
  };

  const poses: Record<Side, Pose> =
    m.phase === "over" || m.phase === "roundOver"
      ? { blue: (m.roundWinner ?? m.winner) === "blue" ? "win" : "ready", red: (m.roundWinner ?? m.winner) === "red" ? "win" : "ready" }
      : screen === "intro" || screen === "count"
        ? { blue: "ready", red: "ready" }
        : { blue: "pull", red: "pull" };

  const blueLabel = s.mode === "duo" ? "اللاعب الأزرق" : "أنت";
  const redLabel = s.mode === "solo" ? aiProfiles[s.ai].label : s.mode === "duo" ? "اللاعب الأحمر" : "تدريب";
  const panelsOff = !live;

  return (
    <div className={cn("mt-match", `mode-${s.mode}`, screen === "intro" && "is-intro")}>
      {/* HUD */}
      <header className="mt-hud">
        <div className="mt-team is-blue">
          <span className="mt-badge" aria-hidden>★</span>
          <span>
            <b>{blueLabel}</b>
            <small>{digits(String(m.blue.correct), s.arabic)} صحيحة</small>
          </span>
        </div>
        <div className="mt-hud-mid">
          {cfg.roundsToWin > 1 ? (
            <span className="mt-rounds" aria-label={`الجولات: الأزرق ${m.blue.rounds} والأحمر ${m.red.rounds}`}>
              <bdi dir="ltr">{digits(`${m.blue.rounds} : ${m.red.rounds}`, s.arabic)}</bdi>
            </span>
          ) : null}
          {m.phase === "sudden" ? <span className="mt-clock is-sudden">الإجابة الصحيحة التالية تفوز!</span> : m.left !== null ? <span className={cn("mt-clock", m.left <= 10 && "is-low")}>{digits(String(Math.ceil(m.left)), s.arabic)}</span> : null}
          <div className="flex gap-2">
            <RoundBtn label="إيقاف مؤقت" onClick={() => setPaused(true)} tone="dark">
              <Icon name="pause" size={24} />
            </RoundBtn>
            <RoundBtn label={s.sound ? "إيقاف المؤثرات" : "تشغيل المؤثرات"} onClick={toggleSound} tone="dark">
              <Icon name={s.sound ? "speaker" : "mute"} size={24} />
            </RoundBtn>
            <button type="button" onClick={toggleMusic} aria-pressed={music} aria-label={music ? "إيقاف الموسيقى" : "تشغيل الموسيقى"} title={music ? "إيقاف الموسيقى" : "تشغيل الموسيقى"} className={cn("mt-music", !music && "is-off")}>
              ♪
            </button>
          </div>
        </div>
        <div className="mt-team is-red">
          <span>
            <b>{redLabel}</b>
            <small>{digits(String(m.red.correct), s.arabic)} صحيحة</small>
          </span>
          <span className="mt-badge" aria-hidden>☾</span>
          {aiThinking && live ? <span className="mt-think" aria-label="ثعلوب يفكّر"><i /><i /><i /></span> : null}
        </div>
      </header>

      <Arena rope={m.rope} pull={m.lastPull} poses={poses} winner={m.phase === "over" ? m.winner : m.phase === "roundOver" ? m.roundWinner : null} reduced={reduced} />

      {/* streak cheer */}
      {m.lastPull && m[m.lastPull.side].streak >= 3 && live ? (
        <span key={m.lastPull.seq} className={cn("mt-combo", `is-${m.lastPull.side}`)}>
          {digits(String(m[m.lastPull.side].streak), s.arabic)} متتالية!
        </span>
      ) : null}

      {/* questions */}
      <div className={cn("mt-panels", s.mode === "duo" && "is-duo")}>
        <QuestionPanel key={`b${seats.blue.id}`} side="blue" q={seats.blue.q} id={seats.blue.id} arabic={s.arabic} disabled={panelsOff} onAnswer={(ok, ms, id) => submit("blue", ok, ms, id)} keys={s.mode === "duo" ? ["1", "2", "3", "4"] : ["1", "2", "3", "4"]} sound={(k) => sfx(k)} label={s.mode === "duo" ? <span className="mt-panel-tag is-blue">★ الأزرق</span> : null} />
        {s.mode === "duo" ? (
          <QuestionPanel key={`r${seats.red.id}`} side="red" q={seats.red.q} id={seats.red.id} arabic={s.arabic} disabled={panelsOff} onAnswer={(ok, ms, id) => submit("red", ok, ms, id)} keys={["7", "8", "9", "0"]} sound={(k) => sfx(k)} label={<span className="mt-panel-tag is-red">☾ الأحمر</span>} />
        ) : null}
      </div>
      {s.mode === "duo" ? <p className="mt-rotate">أدِر الجهاز أفقيًا ليلعب كل واحد في جهته</p> : null}

      {/* intro and countdown */}
      {screen === "intro" ? (
        <div className="mt-overlay is-clear">
          <p className="mt-intro-line">الفريقان جاهزان… أمسكوا الحبل!</p>
          <button type="button" className="mt-skip" onClick={() => setScreen("count")}>تخطَّ</button>
        </div>
      ) : null}
      {screen === "count" && count !== null ? (
        <div className="mt-overlay is-clear" aria-live="assertive">
          <span key={count} className="mt-count">{count > 0 ? digits(String(count), s.arabic) : "انطلق!"}</span>
        </div>
      ) : null}
      {m.phase === "roundOver" ? (
        <div className="mt-overlay is-clear">
          <span className={cn("mt-banner", `is-${m.roundWinner}`)}>{m.roundWinner === "blue" ? `جولة للأزرق!` : m.roundWinner === "red" ? `جولة للأحمر!` : "تعادل!"}</span>
        </div>
      ) : null}
      {m.phase === "over" && screen === "play" ? (
        <div className="mt-overlay is-clear">
          <span className={cn("mt-banner", `is-${m.winner}`)}>{m.winner === "blue" ? (s.mode === "solo" ? "فزت!" : "فاز الأزرق!") : m.winner === "red" ? (s.mode === "solo" ? "فاز ثعلوب هذه المرة!" : "فاز الأحمر!") : "تعادل رائع!"}</span>
        </div>
      ) : null}

      {paused ? (
        <div className="mt-overlay" role="dialog" aria-modal="true" aria-label="إيقاف مؤقت">
          <div className="mt-sheet">
            <h2>استراحة قصيرة</h2>
            <div className="mt-sheet-actions">
              <button type="button" className="mt-cta" autoFocus onClick={() => setPaused(false)}>
                <Icon name="play" size={26} />
                أكمل
              </button>
              <button type="button" className="mt-cta is-soft" onClick={() => { setPaused(false); restart(); }}>ابدأ من جديد</button>
              <Link href="/games" className="mt-cta is-soft">عالم الألعاب</Link>
            </div>
          </div>
        </div>
      ) : null}

      {screen === "result" ? <Results s={s} m={m} answered={answered} rewards={rewards} onReplay={restart} onSettings={() => setScreen("home")} /> : null}
    </div>
  );
}

function Results({ s, m, answered, rewards, onReplay, onSettings }: { s: Settings; m: MatchState; answered: number; rewards: RewardResult | null; onReplay: () => void; onSettings: () => void }) {
  const young = s.band <= 2;
  const youWon = s.mode === "solo" ? m.winner === "blue" : null;
  const title =
    s.mode === "duo" ? (m.winner === "draw" ? "تعادل رائع!" : `فاز ${m.winner === "blue" ? "الأزرق" : "الأحمر"}، وأحسن الاثنان!`) : youWon ? "أحسنت يا بطل!" : m.winner === "draw" ? "تعادل رائع!" : "رائع، لقد تطورت مهاراتك!";
  const stat = (label: string, v: string) => (
    <div className="mt-stat">
      <b>{digits(v, s.arabic)}</b>
      <span>{label}</span>
    </div>
  );
  return (
    <div className="mt-overlay" role="dialog" aria-modal="true" aria-label="النتيجة">
      <div className="mt-sheet is-result">
        <div className="mt-result-kids" aria-hidden>
          <img src={`${ART}/${m.winner === "red" ? "win-red" : m.winner === "blue" ? "win-blue" : "idle"}.webp`} alt="" />
        </div>
        <h2>{title}</h2>
        {s.mode === "duo" ? (
          <div className="mt-stats">
            {stat("صحيحة للأزرق", String(m.blue.correct))}
            {stat("صحيحة للأحمر", String(m.red.correct))}
          </div>
        ) : (
          <div className="mt-stats">
            {stat("إجابات صحيحة", String(m.blue.correct))}
            {!young ? stat("الدقة", `${accuracy(m.blue)}%`) : null}
            {!young ? stat("أطول سلسلة", String(m.blue.best)) : null}
          </div>
        )}
        {rewards?.points ? <p className="mt-points">+{digits(String(rewards.points), s.arabic)} نقطة</p> : null}
        {rewards?.unlocked.length ? <p className="mt-new-badge">وسام جديد: {rewards.unlocked.map((b) => badges.find((x) => x.id === b.id)?.name).join("، ")}</p> : null}
        <p className="mt-next-line">هل أنت مستعد لتحدٍّ جديد؟</p>
        <div className="mt-sheet-actions">
          <button type="button" className="mt-cta" autoFocus onClick={onReplay}>
            <Icon name="replay" size={26} />
            العب مرة أخرى
          </button>
          <button type="button" className="mt-cta is-soft" onClick={onSettings}>غيّر الإعدادات</button>
          <Link href="/games" className="mt-cta is-soft">عالم الألعاب</Link>
        </div>
      </div>
    </div>
  );
}
