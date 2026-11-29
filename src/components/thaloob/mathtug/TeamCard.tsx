"use client";

/* eslint-disable @next/next/no-img-element -- small counting sprites */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { WorldControlIcon as Icon } from "@/components/ui/WorldControlIcon";
import { check, shapeName, type Question, type Shape } from "@/lib/math-tug/questions";
import type { Side } from "@/lib/math-tug/match";
import type { Lang } from "@/lib/prefs";
import { cn } from "@/lib/cn";
import { prompt, shapeEn, type Strings } from "./i18n";
import { Emblem, type EmblemId } from "./Emblems";

const GEM: Record<Shape, string> = {
  round: "/assets/thaloob/game/gem-round.webp",
  tri: "/assets/thaloob/game/gem-tri.webp",
  square: "/assets/thaloob/game/gem-square.webp",
  hex: "/assets/thaloob/game/gem-hex.webp",
  heart: "/assets/thaloob/game/gem-heart.webp",
  star: "/assets/thaloob/game/gem-star.webp",
};

const AR = "٠١٢٣٤٥٦٧٨٩";
/** Western → Arabic-Indic digits in Arabic; the minus sign always shows as −. */
export const digits = (s: string, lang: Lang) => {
  const t = s.replace(/-(?=\d|$)/g, "−");
  return lang === "ar" ? t.replace(/\d/g, (d) => AR[+d]).replace(/(\d|[٠-٩])\.(?=[\d٠-٩]|$)/g, "$1٫") : t;
};

function Val({ text, lang }: { text: string; lang: Lang }) {
  const m = text.match(/^(−|-)?(\d+)\/(\d+)$/);
  if (m) {
    return (
      <span className="mt-frac">
        {m[1] ? <span>−</span> : null}
        <span className="mt-frac-in">
          <span>{digits(m[2], lang)}</span>
          <span>{digits(m[3], lang)}</span>
        </span>
      </span>
    );
  }
  return <>{digits(text, lang)}</>;
}

/** The expression, isolated left-to-right inside an Arabic page. */
function Expr({ expr, lang, fill }: { expr: string; lang: Lang; fill?: string }) {
  return (
    <bdi dir="ltr" className="mt-expr">
      {expr.split(" ").map((tk, i) =>
        tk === "?" ? (
          <span key={i} className={cn("mt-gap", fill && "is-filled")}>{fill ? <Val text={fill} lang={lang} /> : "?"}</span>
        ) : tk.endsWith("^?") ? (
          <span key={i}>
            {digits(tk.slice(0, -2), lang)}
            <sup className={cn("mt-gap is-sup", fill && "is-filled")}>{fill ? digits(fill, lang) : "?"}</sup>
          </span>
        ) : (
          <span key={i} className={/^[+−×÷=:<>،()]$/.test(tk) ? "mt-sym" : undefined}>
            <Val text={tk} lang={lang} />
          </span>
        ),
      )}
    </bdi>
  );
}

function Visual({ q }: { q: Question }) {
  const v = q.visual;
  if (!v) return null;
  const row = (n: number, faded = 0) => (
    <span className="mt-objs">
      {Array.from({ length: n }, (_, k) => (
        <img key={k} src={GEM[v.item]} alt="" className={cn(k >= n - faded && "is-gone")} />
      ))}
    </span>
  );
  if (v.kind === "count") return <div className="mt-visual">{row(v.n)}</div>;
  if (v.how === "minus") return <div className="mt-visual">{row(v.a, v.b)}</div>;
  return (
    <div className="mt-visual">
      {row(v.a)}
      <span className="mt-vsign">{v.how === "plus" ? "+" : "·"}</span>
      {row(v.b)}
    </div>
  );
}

/** Young players and symbol/shape questions pick from tiles; everyone else types on the keypad. */
export const usesTiles = (q: Question) => q.band === 1 || q.kind === "symbol" || q.kind === "shape";

type Props = {
  side: Side;
  name: string;
  emblem: EmblemId | "fox";
  score: number;
  q: Question;
  id: number;
  lang: Lang;
  t: Strings;
  live: boolean;
  /** The computer plays this card: it types its own answer. */
  bot?: { thinking: boolean; typing: string | null; verdict: "right" | "wrong" | null };
  onAnswer: (correct: boolean, ms: number, id: number) => void;
  sound: (s: "good" | "oops" | "tap") => void;
  /** Use the physical keyboard for this card. */
  keyboard?: boolean;
  flipped?: boolean;
  extra?: ReactNode;
};

/**
 * One team's console: header with emblem and name, the question, the
 * answer window, a chunky keypad (or answer tiles) and the big PULL key.
 * A press is accepted once per question; a miss shows the right answer
 * kindly before the next question.
 */
export function TeamCard({ side, name, emblem, score, q, id, lang, t, live, bot, onAnswer, sound, keyboard, flipped, extra }: Props) {
  const shown = useRef(performance.now());
  const [input, setInput] = useState("");
  const [result, setResult] = useState<null | "right" | "wrong">(null);
  const locked = useRef(false);
  const tiles = usesTiles(q);

  useEffect(() => {
    shown.current = performance.now();
    locked.current = false;
    setInput("");
    setResult(null);
  }, [id]);

  const submit = (value: string) => {
    if (!live || locked.current || !value) return;
    locked.current = true;
    const ok = check(q, value);
    setResult(ok ? "right" : "wrong");
    sound(ok ? "good" : "oops");
    const ms = performance.now() - shown.current;
    window.setTimeout(() => onAnswer(ok, ms, id), ok ? 450 : 1150);
  };

  const press = (k: string) => {
    if (!live || locked.current || bot) return;
    sound("tap");
    setInput((v) => {
      if (k === "-") return v.startsWith("-") ? v.slice(1) : `-${v}`;
      if ((k === "." || k === "/" || k === ":") && (v.includes(k) || !v || v === "-")) return v;
      return (v + k).slice(0, 7);
    });
  };

  // keyboard
  useEffect(() => {
    if (!keyboard || bot) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (tiles) {
        const k = Number(e.key) - 1;
        if (k >= 0 && q.choices[k] !== undefined) submit(q.choices[k]);
        return;
      }
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === "-" || e.key === "." || e.key === "/" || e.key === ":") press(e.key);
      else if (e.key === "Backspace") setInput((v) => v.slice(0, -1));
      else if (e.key === "Enter") submit(input);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // the computer's answer arrives as typed text
  useEffect(() => {
    if (!bot?.typing) return;
    setInput(bot.typing);
  }, [bot?.typing]);
  useEffect(() => {
    if (bot?.verdict) setResult(bot.verdict);
  }, [bot?.verdict]);

  const special = q.kind === "ratio" ? ":" : q.answer.includes("/") ? "/" : null;
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", special ? special : "-", "0", "."];
  const shownInput = input;
  const label = (c: string) => (q.kind === "shape" ? (lang === "ar" ? shapeName[c as Shape] : shapeEn[c as Shape]) : c);

  return (
    <section className={cn("mt-card", `is-${side}`, flipped && "is-flipped", !live && "is-idle", bot && "is-bot")} aria-label={name} dir={t.dir}>
      <header className="mt-card-head">
        <span className="mt-card-emblem">{emblem === "fox" ? <img src="/assets/characters/thaloob.webp" alt="" /> : <Emblem id={emblem} />}</span>
        <span className="mt-card-name">{name}</span>
        <span className="mt-card-score" aria-label={`${score} ${t.correct}`}>
          <Icon name="star" size={22} />
          <b>{digits(String(score), lang)}</b>
        </span>
      </header>

      <div key={id} className="mt-card-q">
        <p className="mt-prompt">{prompt(q, lang)}</p>
        <Visual q={q} />
        {q.expr ? <Expr expr={q.expr} lang={lang} fill={result === "right" ? q.answer : undefined} /> : null}
      </div>

      {tiles ? (
        <div className={cn("mt-tiles", `n${q.choices.length}`)} role="group" aria-label={t.answer}>
          {q.choices.map((c, k) => {
            const right = result && check(q, c);
            return (
              <button key={`${id}-${c}`} type="button" disabled={!live || !!result || !!bot} onClick={() => submit(c)} className={cn("mt-tile", result && right && "is-right", result === "wrong" && bot === undefined && !right && "is-dim")} aria-label={label(c)}>
                {keyboard && !bot ? <span className="mt-tile-key">{digits(String(k + 1), lang)}</span> : null}
                {q.kind === "shape" ? <img src={GEM[c as Shape]} alt="" /> : <bdi dir="ltr"><Val text={c} lang={lang} /></bdi>}
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <div className={cn("mt-display", result && `is-${result}`)} aria-live="polite">
            <bdi dir="ltr">{shownInput ? <Val text={shownInput} lang={lang} /> : bot ? null : <span className="mt-caret" />}</bdi>
            {result === "wrong" ? (
              <span className="mt-display-fix">
                {t.answerWas}: <bdi dir="ltr"><Val text={q.answer} lang={lang} /></bdi>
              </span>
            ) : null}
            {bot?.thinking && !input ? <span className="mt-display-think">{t.thinking}</span> : null}
          </div>
          <div className="mt-keys" dir="ltr" role="group" aria-label={t.answer}>
            {keys.map((k) => (
              <button key={k} type="button" className={cn("mt-key", /[-./:]/.test(k) && "is-alt")} disabled={!live || !!result || !!bot} onClick={() => press(k)} aria-label={k === "-" ? "minus" : undefined}>
                {k === "-" ? "−" : k === "." ? (lang === "ar" ? "٫" : ".") : digits(k, lang)}
              </button>
            ))}
          </div>
          <div className="mt-actions" dir="ltr">
            <button type="button" className="mt-key is-clear" disabled={!live || !!result || !!bot || !input} onClick={() => setInput((v) => v.slice(0, -1))} aria-label="⌫">
              <Icon name="erase" size={30} />
            </button>
            <button type="button" className="mt-pull" disabled={!live || !!result || !!bot || !input || input === "-"} onClick={() => submit(input)}>
              {t.pull}
              <Icon name="bolt" size={30} />
            </button>
          </div>
        </>
      )}
      {extra}
    </section>
  );
}
