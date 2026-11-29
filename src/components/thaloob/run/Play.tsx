"use client";

/** Everything on screen during a run: HUD, countdown, pause and results. */
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { achievements } from "@/lib/thaaloob-run/achievements";
import { powerById, type PowerId } from "@/lib/thaaloob-run/powers";
import type { Reward } from "@/lib/thaaloob-run/save";
import type { Input, RunResult } from "@/lib/thaaloob-run/sim";
import { worldById, type WorldId } from "@/lib/thaaloob-run/worlds";
import type { RewardResult } from "@/components/jamool/Reward";
import { audio } from "./audio";
import { ArrowIcon, BadgeIcon, ChestIcon, CoinIcon, GemIcon, HeartIcon, KeyIcon, MapIcon, PauseIcon, PlayIcon, PowerIcon, RetryIcon, StarIcon } from "./icons";
import { Btn, Stars, ar } from "./ui";

export type Hud = {
  coins: number;
  coinGoal: number;
  gems: number[];
  gemTotal: number;
  keyLevel: boolean;
  key: boolean;
  hearts: number;
  maxHearts: number;
  powers: { id: PowerId; left: number; max: number }[];
  progress: number;
  checkpoints: number[];
  distance: number;
  mode: "adventure" | "endless" | "practice";
  world: WorldId;
  best: number;
};

export function HudBar({ hud, onPause }: { hud: Hud; onPause: () => void }) {
  return (
    <div className="ta-hud">
      <div className="ta-hud-row">
        <button type="button" className="ta-round ta-round-cream" aria-label="إيقاف مؤقت" onClick={(e) => { e.currentTarget.blur(); onPause(); }}>
          <PauseIcon size={26} />
        </button>
        <div className="ta-hud-chip ta-hud-coins" aria-label={`العملات ${ar(hud.coins)}`}>
          <CoinIcon size={30} />
          <b>{ar(hud.coins)}</b>
          {hud.mode === "adventure" ? <small className={cn(hud.coins >= hud.coinGoal && "ok")}>/ {ar(hud.coinGoal)}</small> : null}
        </div>
        {hud.mode === "adventure" ? (
          <div className="ta-hud-chip ta-hud-gems" aria-label={`الجواهر ${ar(hud.gems.length)} من ${ar(hud.gemTotal)}`}>
            {Array.from({ length: hud.gemTotal }, (_, i) => (
              <GemIcon key={i} i={i} size={24} empty={!hud.gems.includes(i)} />
            ))}
            {hud.keyLevel ? <KeyIcon size={24} empty={!hud.key} /> : null}
          </div>
        ) : null}
        {Number.isFinite(hud.maxHearts) ? (
          <div className="ta-hud-chip ta-hud-hearts" aria-label={`فرص المحاولة ${ar(hud.hearts)}`}>
            {Array.from({ length: hud.maxHearts }, (_, i) => (
              <HeartIcon key={i} size={24} empty={i >= hud.hearts} />
            ))}
          </div>
        ) : null}
        {hud.mode === "endless" ? (
          <div className="ta-hud-chip" aria-label={`المسافة ${ar(hud.distance)} متر`}>
            <b>{ar(hud.distance)}</b>
            <small>متر</small>
            {hud.best > 0 ? <small className="ta-hud-best">الأفضل {ar(hud.best)}</small> : null}
          </div>
        ) : null}
      </div>
      {hud.mode === "adventure" ? (
        <div className="ta-progress" aria-label={`التقدم ${Math.round(hud.progress * 100)}٪`}>
          <span className="ta-progress-fill" style={{ width: `${hud.progress * 100}%` }} />
          {hud.checkpoints.map((c, i) => (
            <span key={i} className={cn("ta-progress-flag", hud.progress >= c && "on")} style={{ insetInlineStart: `${c * 100}%` }} />
          ))}
          <span className="ta-progress-fox" style={{ insetInlineStart: `${hud.progress * 100}%` }} aria-hidden />
          <span className="ta-progress-end" aria-hidden>
            <ChestIcon size={30} />
          </span>
        </div>
      ) : null}
      {hud.powers.length ? (
        <div className="ta-powers" aria-live="polite">
          {hud.powers.map((p) => (
            <span key={p.id} className="ta-power" title={powerById(p.id).name} style={{ ["--p" as string]: `${(p.left / p.max) * 360}deg`, ["--c" as string]: powerById(p.id).color }}>
              <PowerIcon id={p.id} size={30} />
              <span className="sr-only">
                {powerById(p.id).name}: {ar(Math.ceil(p.left))} ثانية
              </span>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function TouchPad({ onInput }: { onInput: (i: Input) => void }) {
  const b = (i: Input, dir: "up" | "down" | "left" | "right", label: string) => (
    <button
      type="button"
      className={cn("ta-pad-btn", `ta-pad-${dir}`)}
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onInput(i);
      }}
    >
      <ArrowIcon dir={dir} size={34} />
    </button>
  );
  return (
    <div className="ta-pad">
      {b("left", "left", "يسار")}
      <div className="ta-pad-mid">
        {b("jump", "up", "اقفز")}
        {b("slide", "down", "انزلق")}
      </div>
      {b("right", "right", "يمين")}
    </div>
  );
}

export function Countdown({ n, gentle, onTap }: { n: number; gentle: boolean; onTap: () => void }) {
  if (gentle)
    return (
      <button type="button" className="ta-ready" onClick={onTap}>
        <span>هيا بنا!</span>
        <small>اضغط هنا أو اسحب لننطلق</small>
      </button>
    );
  return (
    <div className="ta-count" aria-live="assertive">
      <span key={n}>{n > 0 ? ar(n) : "انطلق!"}</span>
    </div>
  );
}

export function PauseMenu({ onResume, onRestart, onExit, music, sfx, setMusic, setSfx, exitLabel }: { onResume: () => void; onRestart?: () => void; onExit: () => void; music: number; sfx: number; setMusic: (v: number) => void; setSfx: (v: number) => void; exitLabel: string }) {
  return (
    <div className="ta-overlay" role="dialog" aria-modal="true" aria-label="اللعبة متوقفة">
      <div className="ta-panel ta-pause">
        <h2 className="ta-panel-title">استراحة قصيرة</h2>
        <Btn size="lg" onClick={onResume}>
          <PlayIcon size={28} /> متابعة
        </Btn>
        {onRestart ? (
          <Btn tone="cream" onClick={onRestart}>
            <RetryIcon size={24} /> من البداية
          </Btn>
        ) : null}
        <div className="ta-vol">
          <label>
            الموسيقى
            <input type="range" min={0} max={1} step={0.05} value={music} onChange={(e) => setMusic(Number(e.target.value))} />
          </label>
          <label>
            المؤثرات
            <input type="range" min={0} max={1} step={0.05} value={sfx} onChange={(e) => setSfx(Number(e.target.value))} />
          </label>
        </div>
        <Btn tone="ghost" onClick={onExit}>
          <MapIcon size={24} /> {exitLabel}
        </Btn>
      </div>
    </div>
  );
}

const cheers = ["مغامرة رائعة!", "أحسنت يا بطل!", "ثعلوب فخور بك!", "يا لها من رحلة!"];
const softCheers = ["أصبحت أقرب إلى الكنز!", "مغامرة رائعة!", "هل نجرب طريقًا آخر؟", "كل جولة تجعلك أمهر!"];

export function Results({
  result, reward, platform, levelName, hasNext, onNext, onRetry, onMap, missionLabel, coinGoal,
}: {
  result: RunResult;
  reward: Reward;
  platform: RewardResult | null;
  levelName: string;
  hasNext: boolean;
  onNext: () => void;
  onRetry: () => void;
  onMap: () => void;
  missionLabel: string;
  coinGoal: number;
}) {
  const [shown, setShown] = useState(0);
  const [coins, setCoins] = useState(0);
  const adventure = result.mode === "adventure";
  const total = reward.coins + reward.starBonus;
  useEffect(() => {
    if (!adventure || shown >= result.stars) return;
    const t = setTimeout(() => {
      setShown((s) => s + 1);
      audio.sfx("star");
    }, shown ? 450 : 700);
    return () => clearTimeout(t);
  }, [shown, result.stars, adventure]);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now() + 500;
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 1100));
      setCoins(Math.round(total * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [total]);
  const cheer = adventure ? cheers[(result.coins + result.stars) % cheers.length] : softCheers[result.distance % softCheers.length];
  const newAch = reward.achievements.map((id) => achievements.find((a) => a.id === id)!).filter(Boolean);
  return (
    <div className="ta-results">
      <div className="ta-panel ta-results-card">
        <p className="ta-results-ribbon">{cheer}</p>
        <h2 className="ta-panel-title">{levelName}</h2>
        {adventure ? (
          <ul className="ta-results-stars">
            {[
              { ok: result.finished, label: "وصلت إلى الكنز" },
              { ok: result.starCoins, label: `${ar(result.coins)} من ${ar(coinGoal)} عملة` },
              { ok: result.starMission, label: missionLabel },
            ].map((s, i) => (
              <li key={i} className={cn(s.ok && "ok", i < shown && "pop")}>
                <StarIcon on={i < shown} size={i === 1 ? 64 : 52} />
                <small>{s.label}</small>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ta-results-dist">
            <b>{ar(result.distance)}</b> متر
            {reward.newBest ? <span className="ta-best">رقمك الأفضل!</span> : null}
          </p>
        )}
        <div className="ta-results-loot">
          <span>
            <CoinIcon size={30} /> <b>+{ar(coins)}</b>
            {reward.starBonus ? <small>(منها {ar(reward.starBonus)} مكافأة النجوم)</small> : null}
          </span>
          {reward.newGems ? (
            <span>
              <GemIcon i={0} size={26} /> <b>+{ar(reward.newGems)}</b> جوهرة جديدة
            </span>
          ) : null}
          {reward.newKey ? (
            <span>
              <KeyIcon size={26} /> مفتاح كنز جديد!
            </span>
          ) : null}
        </div>
        {reward.unlockedWorld ? <p className="ta-unlock">فتحت عالمًا جديدًا: «{worldById(reward.unlockedWorld).name}»!</p> : null}
        {newAch.length || platform?.unlocked.length ? (
          <ul className="ta-new-ach">
            {newAch.map((a) => (
              <li key={a.id}>
                <BadgeIcon icon={a.icon} size={34} />
                <span>
                  <b>إنجاز جديد: {a.name}</b>
                  <small>{a.hint}</small>
                </span>
              </li>
            ))}
            {platform?.unlocked.map((b) => (
              <li key={b.id}>
                <BadgeIcon icon="star" size={34} />
                <span>
                  <b>شارة في جمّول: {b.name}</b>
                  <small>{b.hint}</small>
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="ta-results-actions">
          {adventure && hasNext && result.finished ? (
            <Btn size="lg" onClick={onNext}>
              المرحلة التالية <ArrowIcon dir="left" size={26} />
            </Btn>
          ) : null}
          <Btn tone={adventure && hasNext ? "cream" : "gold"} size={adventure && hasNext ? "md" : "lg"} onClick={onRetry}>
            <RetryIcon size={24} /> {adventure ? "العب مرة أخرى" : "جولة جديدة"}
          </Btn>
          <Btn tone="ghost" onClick={onMap}>
            <MapIcon size={24} /> {adventure ? "الخريطة" : "القائمة"}
          </Btn>
        </div>
      </div>
    </div>
  );
}

export function Toasts({ items }: { items: { id: number; text: string; tone?: string }[] }) {
  return (
    <div className="ta-toasts" aria-live="polite">
      {items.map((t) => (
        <span key={t.id} className={cn("ta-toast", t.tone && `ta-toast-${t.tone}`)}>
          {t.text}
        </span>
      ))}
    </div>
  );
}

export { Stars };
