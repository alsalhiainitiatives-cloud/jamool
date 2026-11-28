"use client";

/* eslint-disable @next/next/no-img-element -- small counting sprites */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { check, shapeName, type Question, type Shape } from "@/lib/math-tug/questions";
import type { Side } from "@/lib/math-tug/match";
import { cn } from "@/lib/cn";

const GEM: Record<Shape, string> = {
  round: "/assets/thaloob/game/gem-round.webp",
  tri: "/assets/thaloob/game/gem-tri.webp",
  square: "/assets/thaloob/game/gem-square.webp",
  hex: "/assets/thaloob/game/gem-hex.webp",
  heart: "/assets/thaloob/game/gem-heart.webp",
  star: "/assets/thaloob/game/gem-star.webp",
};

const AR = "٠١٢٣٤٥٦٧٨٩";
/** Western → Arabic-Indic digits when asked; minus and decimal marks follow. */
export const digits = (s: string, arabic: boolean) => {
  const t = s.replace(/-(?=\d)/g, "−");
  return arabic ? t.replace(/\d/g, (d) => AR[+d]).replace(/(\d|[٠-٩])\.(?=[\d٠-٩])/g, "$1٫") : t;
};

/** A value: fractions stacked, everything else as text. */
function Val({ text, arabic }: { text: string; arabic: boolean }) {
  const m = text.match(/^(−|-)?(\d+)\/(\d+)$/);
  if (m) {
    return (
      <span className="mt-frac">
        {m[1] ? <span className="me-0.5">−</span> : null}
        <span className="mt-frac-in">
          <span>{digits(m[2], arabic)}</span>
          <span>{digits(m[3], arabic)}</span>
        </span>
      </span>
    );
  }
  return <>{digits(text, arabic)}</>;
}

/** The expression, isolated left-to-right inside the Arabic page. */
export function Expr({ expr, arabic, fill }: { expr: string; arabic: boolean; fill?: string }) {
  return (
    <bdi dir="ltr" className="mt-expr">
      {expr.split(" ").map((tk, i) =>
        tk === "?" ? (
          <span key={i} className={cn("mt-gap", fill && "is-filled")}>
            {fill ? <Val text={fill} arabic={arabic} /> : "?"}
          </span>
        ) : tk.endsWith("^?") ? (
          <span key={i}>
            {digits(tk.slice(0, -2), arabic)}
            <sup className={cn("mt-gap is-sup", fill && "is-filled")}>{fill ? digits(fill, arabic) : "?"}</sup>
          </span>
        ) : (
          <span key={i} className={/^[+−×÷=:<>،()]$/.test(tk) ? "mt-sym" : undefined}>
            <Val text={tk} arabic={arabic} />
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
        <img key={k} src={GEM[v.item]} alt="" className={cn(k >= n - faded && "is-gone")} style={{ animationDelay: `${k * 40}ms` }} />
      ))}
    </span>
  );
  if (v.kind === "count") return <div className="mt-visual" aria-label={`${v.n} أشياء`}>{row(v.n)}</div>;
  if (v.how === "minus") return <div className="mt-visual">{row(v.a, v.b)}</div>;
  return (
    <div className="mt-visual is-groups">
      {row(v.a)}
      <span className="mt-vsign">{v.how === "plus" ? "+" : ""}</span>
      {row(v.b)}
    </div>
  );
}

type Props = {
  side: Side;
  q: Question;
  /** Sequence number of this question for this side (sent with the answer). */
  id: number;
  arabic: boolean;
  disabled: boolean;
  onAnswer: (correct: boolean, ms: number, id: number) => void;
  /** Keys that pick choices 1..4 for this side. */
  keys?: string[];
  showHint?: boolean;
  /** Practice: pause longer after a miss and show the worked answer. */
  teach?: boolean;
  label?: ReactNode;
  sound: (s: "good" | "oops" | "tap") => void;
};

/**
 * One player's question and big answer buttons. A press is accepted once
 * per question; right answers glow and move on, a miss shows the right
 * answer kindly (and the hint in practice) before the next question.
 */
export function QuestionPanel({ side, q, id, arabic, disabled, onAnswer, keys, showHint, teach, label, sound }: Props) {
  const shown = useRef(performance.now());
  const [picked, setPicked] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const locked = useRef(false);

  useEffect(() => {
    shown.current = performance.now();
    locked.current = false;
    setPicked(null);
    setHint(false);
  }, [id]);

  const choose = (c: string) => {
    if (disabled || locked.current) return;
    locked.current = true;
    setPicked(c);
    const ok = check(q, c);
    sound(ok ? "good" : "oops");
    const ms = performance.now() - shown.current;
    window.setTimeout(() => onAnswer(ok, ms, id), ok ? 420 : teach ? 2200 : 1100);
  };

  useEffect(() => {
    if (!keys) return;
    const onKey = (e: KeyboardEvent) => {
      const k = keys.indexOf(e.key);
      if (k >= 0 && q.choices[k] !== undefined) {
        e.preventDefault();
        choose(q.choices[k]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const correct = picked !== null && check(q, picked);
  return (
    <section className={cn("mt-panel", `is-${side}`, disabled && "is-off")} aria-label={side === "blue" ? "أسئلة الفريق الأزرق" : "أسئلة الفريق الأحمر"}>
      {label}
      <div key={id} className="mt-q">
        <p className="mt-prompt">{q.prompt}</p>
        <Visual q={q} />
        {q.expr ? <Expr expr={q.expr} arabic={arabic} fill={picked && correct ? q.answer : undefined} /> : null}
        {picked !== null && !correct ? (
          <p className="mt-teach" role="status">
            الجواب: <bdi dir="ltr">{q.kind === "shape" ? shapeName[q.answer as Shape] : <Val text={q.answer} arabic={arabic} />}</bdi>
            {teach ? <span className="block text-base font-bold opacity-80">{q.hint}</span> : null}
          </p>
        ) : null}
      </div>
      <div className={cn("mt-choices", q.choices.length === 2 && "is-two", q.choices.length === 3 && "is-three")} role="group" aria-label="الإجابات">
        {q.choices.map((c, k) => {
          const isPicked = picked === c;
          const isRight = picked !== null && check(q, c);
          return (
            <button key={`${id}-${c}`} type="button" disabled={disabled || picked !== null} onClick={() => choose(c)} className={cn("mt-choice", isPicked && (isRight ? "is-right" : "is-wrong"), !isPicked && isRight && "is-reveal")} aria-label={q.kind === "shape" ? shapeName[c as Shape] : undefined}>
              {keys ? <span className="mt-key" aria-hidden>{digits(keys[k], arabic)}</span> : null}
              {q.kind === "shape" ? <img src={GEM[c as Shape]} alt="" className="h-[70%] w-auto" /> : <bdi dir="ltr"><Val text={c} arabic={arabic} /></bdi>}
            </button>
          );
        })}
      </div>
      {showHint && !picked ? (
        <button type="button" className="mt-hint-btn" onClick={() => setHint((h) => !h)}>
          {hint ? q.hint : "تلميح"}
        </button>
      ) : null}
    </section>
  );
}
