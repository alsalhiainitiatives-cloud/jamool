"use client";

/** Shared pieces of the game's interface: buttons, panels, counters. */
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { totalStars, type Save } from "@/lib/thaaloob-run/save";
import { BackIcon, CoinIcon, GemIcon, HomeIcon, KeyIcon, StarIcon } from "./icons";
import { audio } from "./audio";

export const ar = (n: number) => n.toLocaleString("ar-SA");

export function Btn({
  children, onClick, tone = "gold", size = "md", className, disabled, label, href,
}: {
  children: ReactNode;
  onClick?: () => void;
  tone?: "gold" | "teal" | "cream" | "coral" | "ghost" | "violet";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  disabled?: boolean;
  label?: string;
  href?: string;
}) {
  const cls = cn("ta-btn", `ta-btn-${tone}`, `ta-btn-${size}`, className);
  if (href) {
    return (
      <Link href={href} className={cls} aria-label={label} onClick={() => audio.sfx("tap")}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={cls}
      disabled={disabled}
      aria-label={label}
      onClick={(e) => {
        audio.sfx("tap");
        (e.currentTarget as HTMLButtonElement).blur();
        onClick?.();
      }}
    >
      {children}
    </button>
  );
}

export function RoundBtn({ children, onClick, label, tone = "cream", href, className }: { children: ReactNode; onClick?: () => void; label: string; tone?: "cream" | "gold" | "navy"; href?: string; className?: string }) {
  const cls = cn("ta-round", `ta-round-${tone}`, className);
  if (href)
    return (
      <Link href={href} className={cls} aria-label={label} title={label}>
        {children}
      </Link>
    );
  return (
    <button
      type="button"
      className={cls}
      aria-label={label}
      title={label}
      onClick={(e) => {
        audio.sfx("tap");
        (e.currentTarget as HTMLButtonElement).blur();
        onClick?.();
      }}
    >
      {children}
    </button>
  );
}

export function Panel({ children, className, title, onBack, wide }: { children: ReactNode; className?: string; title?: string; onBack?: () => void; wide?: boolean }) {
  return (
    <section className={cn("ta-panel", wide && "ta-panel-wide", className)} aria-label={title}>
      {(title || onBack) && (
        <header className="ta-panel-head">
          {onBack ? (
            <RoundBtn label="رجوع" onClick={onBack}>
              <BackIcon size={24} />
            </RoundBtn>
          ) : null}
          {title ? <h2 className="ta-panel-title">{title}</h2> : null}
        </header>
      )}
      {children}
    </section>
  );
}

/** Coins, gems, keys and stars in the top bar. */
export function Wallet({ save }: { save: Save }) {
  return (
    <div className="ta-wallet" aria-label="كنوزي">
      <span className="ta-chip" title="العملات">
        <CoinIcon size={26} />
        <b>{ar(save.wallet)}</b>
        <span className="sr-only">عملة</span>
      </span>
      <span className="ta-chip" title="النجوم">
        <StarIcon size={24} />
        <b>{ar(totalStars(save))}</b>
        <span className="sr-only">نجمة</span>
      </span>
      <span className="ta-chip ta-hide-xs" title="الجواهر">
        <GemIcon i={1} size={24} />
        <b>{ar(save.gemsTotal)}</b>
        <span className="sr-only">جوهرة</span>
      </span>
      <span className="ta-chip ta-hide-xs" title="المفاتيح">
        <KeyIcon size={24} />
        <b>{ar(save.keys)}</b>
        <span className="sr-only">مفتاح</span>
      </span>
    </div>
  );
}

export function TopBar({ save, children, home = true, onBack, backLabel = "رجوع" }: { save: Save; children?: ReactNode; home?: boolean; onBack?: () => void; backLabel?: string }) {
  return (
    <div className="ta-topbar">
      {onBack ? (
        <RoundBtn label={backLabel} onClick={onBack}>
          <BackIcon size={26} />
        </RoundBtn>
      ) : home ? (
        <RoundBtn label="العودة إلى عالم الألعاب" href="/games">
          <HomeIcon size={26} />
        </RoundBtn>
      ) : null}
      <Wallet save={save} />
      <div className="ta-topbar-end">{children}</div>
    </div>
  );
}

export function Stars({ n, of = 3, size = 26, className }: { n: number; of?: number; size?: number; className?: string }) {
  return (
    <span className={cn("ta-stars", className)} aria-label={`${ar(n)} من ${ar(of)} نجوم`}>
      {Array.from({ length: of }, (_, i) => (
        <StarIcon key={i} on={i < n} size={size} />
      ))}
    </span>
  );
}

export function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="ta-toggle">
      <span>
        <b>{label}</b>
        {hint ? <small>{hint}</small> : null}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={on}
        onChange={(e) => {
          audio.sfx("tap");
          onChange(e.target.checked);
        }}
      />
      <i aria-hidden />
    </label>
  );
}
