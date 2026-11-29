import Link from "next/link";
import type { ReactNode } from "react";
import { WorldIcon as Glyph } from "@/components/ui/WorldIcon";
import type { PlanetLook } from "@/data/surahs";
import { Planet } from "./Planet";
import { SpaceBackdrop } from "./SpaceBackdrop";

/** Big yellow "back" pill, as in the space maps. */
export function BackPill({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-saffron py-1 pe-5 ps-2 font-display text-sm font-bold text-navy shadow-[0_4px_0_#d9942a] transition-transform hover:-translate-y-0.5 active:translate-y-[3px] sm:text-base"
    >
      <span className="grid size-8 place-items-center rounded-full bg-navy text-saffron">
        <Glyph name="back" size={18} />
      </span>
      {label}
    </Link>
  );
}

/**
 * Full-screen dark space stage used by every page in Noor's world: it fills
 * the viewport under the header, keeps safe margins on phones with notches,
 * and puts the back pill top-start and an optional info icon bottom-end.
 */
export function SpaceStage({ back, info, children }: { back: { href: string; label: string }; info?: ReactNode; children: ReactNode }) {
  return (
    <div className="stage-h relative isolate overflow-hidden bg-navy-deep">
      <SpaceBackdrop moon={false} />
      <div className="safe-x safe-b relative mx-auto w-full max-w-6xl pt-4 sm:pt-6">
        <BackPill {...back} />
        {children}
      </div>
      {info ? <div className="safe-x absolute bottom-4 end-0 z-20 sm:bottom-6">{info}</div> : null}
    </div>
  );
}

/** Planet + title header for a landing page. */
export function LandingHeader({ look, eyebrow, title, chips, glyph }: { look: PlanetLook; eyebrow: string; title: string; chips?: string[]; glyph?: string }) {
  return (
    <header className="mt-3 flex flex-col items-center gap-1 text-center sm:flex-row sm:gap-6 sm:text-start">
      <div className="@container relative w-28 shrink-0 animate-float sm:w-36">
        <Planet look={look} glow className="w-full" />
        {glyph ? (
          <span aria-hidden className="absolute inset-0 grid place-items-center font-display text-[38cqw] font-extrabold leading-none text-white [text-shadow:0_3px_0_rgb(0_0_0/0.25)]">
            {glyph}
          </span>
        ) : null}
      </div>
      <div>
        <p className="eyebrow text-saffron">{eyebrow}</p>
        <h1 className="text-3xl text-cream sm:text-4xl lg:text-5xl">{title}</h1>
        {chips?.length ? (
          <ul className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
            {chips.map((t) => (
              <li key={t} className="rounded-full bg-white/10 px-3 py-0.5 text-sm font-bold text-cream ring-1 ring-white/15">
                {t}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </header>
  );
}

/** Previous / next planet links under a landing page. */
export function PlanetHops({ prev, next }: { prev?: { href: string; label: string; look: PlanetLook }; next?: { href: string; label: string; look: PlanetLook } }) {
  const hop = (h: { href: string; label: string; look: PlanetLook }, dir: "prev" | "next") => (
    <Link
      href={h.href}
      className={`group flex items-center gap-2 rounded-full bg-white/8 p-1.5 ring-2 ring-white/10 transition-colors hover:bg-white/15 sm:gap-3 ${dir === "next" ? "flex-row-reverse justify-self-end ps-4" : "justify-self-start pe-4"}`}
    >
      <Planet look={h.look} className="w-12 shrink-0 transition-transform duration-500 group-hover:rotate-12 sm:w-14" />
      <span className={dir === "next" ? "text-end" : "text-start"}>
        <span className="block text-xs text-[#c9c6f5]">{dir === "next" ? "الكوكب التالي" : "الكوكب السابق"}</span>
        <span className="whitespace-nowrap font-display text-base font-bold text-cream sm:text-lg">{h.label}</span>
      </span>
    </Link>
  );
  return (
    <nav aria-label="التنقل بين الكواكب" className="mt-8 grid grid-cols-2 gap-3">
      {prev ? hop(prev, "prev") : <span />}
      {next ? hop(next, "next") : null}
    </nav>
  );
}
