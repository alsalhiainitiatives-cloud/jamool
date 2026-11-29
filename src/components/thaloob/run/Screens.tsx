"use client";

/** Menu screens: title, difficulty, world map, level path and level card. */
import { useMemo } from "react";
import { cn } from "@/lib/cn";
import { difficulties, difficultyById, type DifficultyId } from "@/lib/thaaloob-run/difficulty";
import { levelsOf, missionText, type Level } from "@/lib/thaaloob-run/levels";
import { powerById } from "@/lib/thaaloob-run/powers";
import { levelUnlocked, nextToPlay, worldStars, worldUnlocked, type Save } from "@/lib/thaaloob-run/save";
import { buildTrack } from "@/lib/thaaloob-run/track";
import { worlds, worldById, type WorldId } from "@/lib/thaaloob-run/worlds";
import { CoinIcon, GearIcon, HangerIcon, InfinityIcon, LockIcon, MapIcon, PlayIcon, PowerIcon, StarIcon, TargetIcon, TrophyIcon } from "./icons";
import { Btn, Panel, RoundBtn, Stars, TopBar, ar } from "./ui";

export type Nav = "title" | "difficulty" | "worlds" | "levels" | "brief" | "shop" | "achievements" | "settings";

export function Title({ save, onPlay, onNav, onEndless, onPractice }: { save: Save; onPlay: () => void; onNav: (n: Nav) => void; onEndless: () => void; onPractice: () => void }) {
  const next = nextToPlay(save);
  const d = difficultyById(save.settings.difficulty);
  return (
    <div className="ta-screen ta-title-screen">
      <TopBar save={save}>
        <RoundBtn label="خزانة ثعلوب" onClick={() => onNav("shop")}>
          <HangerIcon size={26} />
        </RoundBtn>
        <RoundBtn label="الإنجازات" onClick={() => onNav("achievements")}>
          <TrophyIcon size={28} />
        </RoundBtn>
        <RoundBtn label="الإعدادات" onClick={() => onNav("settings")}>
          <GearIcon size={26} />
        </RoundBtn>
      </TopBar>
      <div className="ta-title-col">
        <h1 className="ta-logo">
          <span className="ta-logo-main">ثعلوب</span>
          <span className="ta-logo-sub">وصائد الكنوز</span>
          <span className="ta-logo-en" lang="en" dir="ltr">
            Thaaloob Adventure
          </span>
        </h1>
        <Btn size="xl" onClick={onPlay} className="ta-play">
          <PlayIcon size={34} />
          <span>
            العب
            <small>{worldById(next.world).short} · المرحلة {ar(next.n)}</small>
          </span>
        </Btn>
        <div className="ta-mode-row">
          <Btn tone="cream" onClick={() => onNav("worlds")}>
            <MapIcon size={28} /> خريطة المغامرة
          </Btn>
          <Btn tone="cream" onClick={onEndless}>
            <InfinityIcon size={28} /> انطلاق حر
          </Btn>
          <Btn tone="cream" onClick={onPractice}>
            <TargetIcon size={26} /> تدريب
          </Btn>
        </div>
        <button type="button" className="ta-diff-chip" onClick={() => onNav("difficulty")}>
          <span className="ta-diff-dots" aria-hidden>
            {difficulties.map((x, i) => (
              <i key={x.id} className={cn(i <= difficulties.indexOf(d) && "on")} />
            ))}
          </span>
          <span>
            طريقة اللعب: <b>{d.name}</b>
          </span>
          <span className="ta-diff-change">تغيير</span>
        </button>
      </div>
    </div>
  );
}

export function DifficultyPicker({ value, onPick, onBack }: { value: DifficultyId; onPick: (d: DifficultyId) => void; onBack: () => void }) {
  return (
    <div className="ta-screen ta-center">
      <Panel title="اختر طريقة اللعب" onBack={onBack} wide>
        <p className="ta-lead">العمر مجرد اقتراح؛ اختر ما يناسبك، ويمكنك التغيير في أي وقت.</p>
        <div className="ta-diff-grid">
          {difficulties.map((d, i) => (
            <button key={d.id} type="button" className={cn("ta-diff-card", value === d.id && "is-on")} onClick={() => onPick(d.id)} aria-pressed={value === d.id}>
              <span className="ta-diff-level" aria-hidden>
                {Array.from({ length: 4 }, (_, k) => (
                  <StarIcon key={k} on={k <= i} size={20} />
                ))}
              </span>
              <b>{d.name}</b>
              <small>مقترح لعمر {d.ages}</small>
              <span>{d.blurb}</span>
            </button>
          ))}
        </div>
      </Panel>
    </div>
  );
}

export function WorldMap({ save, selected, onSelect, onOpen, onBack }: { save: Save; selected: WorldId; onSelect: (w: WorldId) => void; onOpen: (w: WorldId) => void; onBack: () => void }) {
  return (
    <div className="ta-screen ta-worlds-screen">
      <TopBar save={save} onBack={onBack} />
      <h2 className="ta-screen-title">خريطة المغامرة</h2>
      <ul className="ta-world-cards">
        {worlds.map((w, i) => {
          const open = worldUnlocked(save, w.id);
          const stars = worldStars(save, w.id);
          const prev = worlds[i - 1];
          return (
            <li key={w.id}>
              <button
                type="button"
                className={cn("ta-world-card", selected === w.id && "is-on", !open && "is-locked")}
                onMouseEnter={() => onSelect(w.id)}
                onFocus={() => onSelect(w.id)}
                onClick={() => (open ? onOpen(w.id) : onSelect(w.id))}
                aria-label={`${w.name}${open ? "" : "، مغلق"}`}
              >
                <span className="ta-world-art" style={{ background: `linear-gradient(170deg, ${w.palette.skyTop}, ${w.palette.skyBottom} 55%, ${w.palette.ground})` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- pre-rendered from the game's own 3D scene */}
                  <img src={`/assets/thaloob/run/world-${w.id}.webp`} alt="" loading="lazy" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />
                  <span className="ta-world-no">{ar(i + 1)}</span>
                  {!open && (
                    <span className="ta-world-lock">
                      <LockIcon size={44} />
                    </span>
                  )}
                </span>
                <span className="ta-world-info">
                  <b>{w.name}</b>
                  <small>{open ? w.blurb : `أكمل «${worldById(prev.id).name}» لتفتح هذا العالم`}</small>
                  <span className="ta-world-progress">
                    <span className="ta-bar" aria-hidden>
                      <i style={{ width: `${(stars / 30) * 100}%`, background: w.badge }} />
                    </span>
                    <span className="ta-world-stars">
                      <StarIcon size={18} /> {ar(stars)} / {ar(30)}
                    </span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Ten nodes on a winding path. */
export function LevelPath({ save, world, onPick, onBack }: { save: Save; world: WorldId; onPick: (l: Level) => void; onBack: () => void }) {
  const list = levelsOf(world);
  const w = worldById(world);
  const current = list.find((l) => levelUnlocked(save, l.id) && !(save.levels[l.id]?.stars ?? 0));
  const pts = list.map((_, i) => ({ x: 8 + (i / 9) * 84, y: 50 + Math.sin(i * 1.15) * 26 }));
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
  return (
    <div className="ta-screen ta-levels-screen">
      <TopBar save={save} onBack={onBack} backLabel="رجوع إلى الخريطة" />
      <h2 className="ta-screen-title">
        {w.name}
        <small>
          <StarIcon size={20} /> {ar(worldStars(save, world))} / {ar(30)}
        </small>
      </h2>
      <div className="ta-path">
        <svg className="ta-path-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path d={d} fill="none" stroke="#FFF4DE" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="0.1 4.2" vectorEffect="non-scaling-stroke" />
        </svg>
        <ol>
          {list.map((l, i) => {
            const open = levelUnlocked(save, l.id);
            const rec = save.levels[l.id];
            return (
              <li key={l.id} style={{ insetInlineStart: `${100 - pts[i].x}%`, top: `${pts[i].y}%` }}>
                <button
                  type="button"
                  className={cn("ta-node", !open && "is-locked", current?.id === l.id && "is-current", (rec?.stars ?? 0) > 0 && "is-done")}
                  disabled={!open}
                  onClick={() => onPick(l)}
                  aria-label={`المرحلة ${ar(l.n)}: ${l.name}${open ? "" : "، مغلقة"}${rec?.stars ? `، ${ar(rec.stars)} نجوم` : ""}`}
                  style={{ ["--tint" as string]: w.badge }}
                >
                  {open ? <b>{ar(l.n)}</b> : <LockIcon size={26} />}
                  {current?.id === l.id ? <span className="ta-node-here" aria-hidden /> : null}
                </button>
                {open ? <Stars n={rec?.stars ?? 0} size={16} className="ta-node-stars" /> : null}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

const roleIntro: Record<string, string> = {
  gap: "حُفر وجداول صغيرة: اسحب للأعلى لتقفز فوقها.",
  high: "حواجز مرتفعة: اسحب للأسفل لتنزلق تحتها.",
  mover: "عربات تتحرك نحوك: غيّر طريقك يمينًا أو يسارًا.",
  low: "عقبات منخفضة: اقفز فوقها.",
  block: "عقبات كبيرة: غيّر طريقك.",
};

export function Brief({ save, level, onStart, onBack, onDifficulty }: { save: Save; level: Level; onStart: () => void; onBack: () => void; onDifficulty: () => void }) {
  const d = difficultyById(save.settings.difficulty);
  const goal = useMemo(() => {
    const t = buildTrack({ mode: "adventure", difficulty: d.id, level });
    t.ensure(1e6);
    const coins = t.pickups.filter((p) => p.type === "coin").length;
    return Math.max(1, Math.round(coins * 0.6));
  }, [level, d.id]);
  const rec = save.levels[level.id];
  const firstTime = !save.seen.includes("controls");
  return (
    <div className="ta-screen ta-center">
      <Panel title={level.name} onBack={onBack} className="ta-brief">
        <p className="ta-brief-where">
          {worldById(level.world).name} · المرحلة {ar(level.n)}
          {rec?.stars ? (
            <>
              {" "}
              · <Stars n={rec.stars} size={16} />
            </>
          ) : null}
        </p>
        <ul className="ta-goals">
          <li>
            <StarIcon size={30} />
            <span>أكمل المرحلة حتى الكنز</span>
          </li>
          <li>
            <StarIcon size={30} />
            <span>
              اجمع {ar(goal)} عملة <CoinIcon size={20} />
            </span>
          </li>
          <li>
            <StarIcon size={30} />
            <span>{missionText(level.mission)}</span>
          </li>
        </ul>
        {level.intro ? (
          <div className="ta-new">
            <span className="ta-new-tag">جديد!</span>
            {level.intro.kind === "power" ? (
              <>
                <PowerIcon id={level.intro.power} size={44} />
                <span>
                  <b>{powerById(level.intro.power).name}</b>
                  {powerById(level.intro.power).blurb}
                </span>
              </>
            ) : (
              <span>{roleIntro[level.intro.role]}</span>
            )}
          </div>
        ) : null}
        {firstTime ? <Controls /> : null}
        <button type="button" className="ta-diff-chip ta-diff-chip-sm" onClick={onDifficulty}>
          <span>
            طريقة اللعب: <b>{d.name}</b>
          </span>
          <span className="ta-diff-change">تغيير</span>
        </button>
        <Btn size="lg" onClick={onStart} className="ta-go">
          <PlayIcon size={28} /> انطلق!
        </Btn>
      </Panel>
    </div>
  );
}

export function Controls() {
  return (
    <div className="ta-controls-help" aria-label="طريقة التحكم">
      <span>
        <i className="ta-swipe ta-swipe-x" aria-hidden />
        اسحب يمينًا ويسارًا لتغيّر الطريق
      </span>
      <span>
        <i className="ta-swipe ta-swipe-up" aria-hidden />
        اسحب للأعلى لتقفز
      </span>
      <span>
        <i className="ta-swipe ta-swipe-down" aria-hidden />
        اسحب للأسفل لتنزلق
      </span>
      <small>على الحاسوب: الأسهم أو WASD، والمسافة للقفز، وEsc للإيقاف.</small>
    </div>
  );
}
