"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { WorldControlIcon as Icon } from "@/components/ui/WorldControlIcon";
import { levels, MAX_COMMANDS, mazes } from "@/data/treasure";
import { cn } from "@/lib/cn";
import { LevelShell, Nudge, useLevel } from "./LevelShell";
import { ART, Sprite, THALOOB, Twinkle } from "./pieces";

type Dir = "up" | "down" | "left" | "right";
const delta: Record<Dir, [number, number]> = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
const dirLabel: Record<Dir, string> = { up: "إلى الأعلى", down: "إلى الأسفل", left: "إلى اليسار", right: "إلى اليمين" };
const dirRot: Record<Dir, number> = { up: 0, right: 90, down: 180, left: 270 };
const keyDir: Record<string, Dir> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };

/** Level 3: plan Thaloob's route with arrow commands, then watch him walk it. */
export function MindMaze() {
  const api = useLevel(3, mazes.length);
  return (
    <LevelShell level={levels[2]} api={api} prize={<Sprite src={ART.map} alt="" className="h-32 w-auto" />}>
      <Maze key={api.round} grid={mazes[api.round]} api={api} />
    </LevelShell>
  );
}

function find(grid: string[], ch: string): [number, number] {
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r].indexOf(ch);
    if (c >= 0) return [r, c];
  }
  return [0, 0];
}

function Arrow({ d, size = 26 }: { d: Dir; size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden style={{ transform: `rotate(${dirRot[d]}deg)` }}>
      <path d="M20 4 L35 20 L26 20 L26 35 L14 35 L14 20 L5 20 Z" fill="#20264D" transform="translate(1.5 2)" opacity="0.25" />
      <path d="M20 4 L35 20 L26 20 L26 35 L14 35 L14 20 L5 20 Z" fill="#42B9BA" stroke="#20264D" strokeWidth="2.6" strokeLinejoin="round" />
    </svg>
  );
}

function Maze({ grid, api }: { grid: string[]; api: ReturnType<typeof useLevel> }) {
  const start = useMemo(() => find(grid, "S"), [grid]);
  const goal = useMemo(() => find(grid, "G"), [grid]);
  const [cmds, setCmds] = useState<{ d: Dir; n: number }[]>([]);
  const [pos, setPos] = useState<[number, number]>(start);
  const [face, setFace] = useState<Dir>("left");
  const [state, setState] = useState<"plan" | "run" | "bump" | "short" | "win">("plan");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const rows = grid.length;
  const cols = grid[0].length;
  const open = (r: number, c: number) => r >= 0 && c >= 0 && r < rows && c < cols && !"#o".includes(grid[r][c]);

  const add = (d: Dir) => {
    if (state !== "plan") return;
    api.sfx("tap", dirRot[d] / 30);
    setCmds((cs) => {
      const last = cs[cs.length - 1];
      if (last && last.d === d && last.n < 6) return [...cs.slice(0, -1), { d, n: last.n + 1 }];
      return cs.length >= MAX_COMMANDS ? cs : [...cs, { d, n: 1 }];
    });
  };
  const undo = () => state === "plan" && setCmds((cs) => (cs.length && cs[cs.length - 1].n > 1 ? [...cs.slice(0, -1), { ...cs[cs.length - 1], n: cs[cs.length - 1].n - 1 }] : cs.slice(0, -1)));

  const run = () => {
    if (state !== "plan" || !cmds.length) return;
    setState("run");
    const steps = cmds.flatMap((c) => Array<Dir>(c.n).fill(c.d));
    let [r, c] = start;
    steps.forEach((d, i) => {
      timers.current.push(
        window.setTimeout(() => {
          const [dr, dc] = delta[d];
          setFace(d);
          if (!open(r + dr, c + dc)) {
            api.sfx("oops");
            setState("bump");
            timers.current.forEach(clearTimeout);
            timers.current.push(window.setTimeout(() => { setPos(start); setState("plan"); }, 1500));
            api.hint();
            return;
          }
          r += dr;
          c += dc;
          setPos([r, c]);
          api.sfx("step", i % 5);
          if (r === goal[0] && c === goal[1]) {
            timers.current.forEach(clearTimeout);
            setState("win");
            window.setTimeout(() => api.sfx("good"), 200);
            window.setTimeout(api.next, 1800);
          } else if (i === steps.length - 1) {
            setState("short");
            timers.current.push(window.setTimeout(() => { setPos(start); setState("plan"); }, 1500));
          }
        }, 420 * (i + 1)),
      );
    });
  };

  // keyboard: arrows add steps, Enter runs, Backspace removes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (keyDir[e.key]) { e.preventDefault(); add(keyDir[e.key]); }
      else if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "BUTTON") run();
      else if (e.key === "Backspace") undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const msg = { plan: cmds.length ? "أكمل خطتك ثم اضغط «انطلق»" : "خطّط طريق ثعلوب إلى المخرج", run: "ثعلوب في الطريق…", bump: "طريق مسدود! عدّل خطتك", short: "اقتربت! أضف خطوات أخرى", win: "وصل ثعلوب!" }[state];

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center gap-4 px-3 pb-6 lg:flex-row lg:items-start lg:justify-center lg:gap-10 lg:pt-[2vh]">
      <div className="tq-maze" style={{ ["--cols" as string]: cols, ["--rows" as string]: rows } as CSSProperties} role="img" aria-label={`متاهة ${rows.toLocaleString("ar-EG")} في ${cols.toLocaleString("ar-EG")}`}>
        {grid.flatMap((row, r) =>
          [...row].map((ch, c) => (
            <span key={`${r}-${c}`} className={cn("tq-cell", ch === "#" && "is-wall", "SG".includes(ch) && "is-gate")}>
              <Sprite src={ch === "#" ? ART.hedge : ART.path} className={cn("absolute inset-0 h-full w-full", ch === "#" && "tq-hedge")} />
              {ch === "o" ? <Sprite src={ART.rock} className="absolute inset-[8%] h-[84%] w-[84%]" /> : null}
            </span>
          )),
        )}
        {/* the way in and the way out: gaps in the hedge wall, clearly marked */}
        <span className="tq-maze-door is-in" style={{ ["--r" as string]: start[0], ["--c" as string]: start[1] } as CSSProperties} aria-hidden>
          <span className="tq-door-tag">البداية</span>
        </span>
        <span className="tq-maze-door is-out" style={{ ["--r" as string]: goal[0], ["--c" as string]: goal[1] } as CSSProperties}>
          <span className="tq-door-glow" aria-hidden />
          <img src={ART.map} alt="قطعة الخريطة عند المخرج" className={cn("tq-door-prize", state !== "win" && "tq-float")} />
          <span className="tq-door-tag is-out">المخرج</span>
          {state === "win" ? <Twinkle /> : null}
        </span>
        <span className={cn("tq-maze-hero", state === "bump" && "tq-bump")} style={{ ["--r" as string]: pos[0], ["--c" as string]: pos[1] } as CSSProperties}>
          <img src={THALOOB} alt="ثعلوب" className={cn("tq-maze-fox", face === "right" && "-scale-x-100")} />
        </span>
      </div>

      <div className="flex w-full max-w-md flex-col items-center gap-3">
        <Nudge text={msg} />
        <ol className="tq-plan" aria-label="الخطة">
          {cmds.length ? (
            cmds.map((c, i) => (
              <li key={i} className="tq-cmd" aria-label={`${c.n.toLocaleString("ar-EG")} ${dirLabel[c.d]}`}>
                <Arrow d={c.d} size={22} />
                <span className="font-display text-lg font-extrabold">{c.n.toLocaleString("ar-EG")}</span>
              </li>
            ))
          ) : (
            <li className="px-3 py-2 text-base font-bold text-[#20264D]/55">اضغط الأسهم لترسم الطريق</li>
          )}
        </ol>
        <div className="tq-pad" role="group" aria-label="الأسهم">
          {(["up", "left", "right", "down"] as Dir[]).map((d) => (
            <button key={d} type="button" onClick={() => add(d)} disabled={state !== "plan"} aria-label={dirLabel[d]} className={cn("tq-arrow", `tq-arrow-${d}`)}>
              <Arrow d={d} size={34} />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={undo} disabled={state !== "plan" || !cmds.length} className="tq-soft">
            امسح خطوة
          </button>
          <button type="button" onClick={run} disabled={state !== "plan" || !cmds.length} className="tq-cta">
            انطلق
            <Icon name="play" size={24} />
          </button>
        </div>
      </div>
    </div>
  );
}
