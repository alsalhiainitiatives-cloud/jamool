import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Character } from "@/components/brand/Character";
import { PageBody, SectionShell } from "@/components/layout/Shell";
import { Planet } from "@/components/surahs/Planet";
import { SpaceBackdrop } from "@/components/surahs/SpaceBackdrop";
import { BackPill } from "@/components/surahs/SpaceStage";
import { noorGalaxyById, type NoorGalaxyId } from "@/data/noor";

export const metadata: Metadata = { title: "عالم نور" };

/* Short names only: children read the pictures, not the text. */
const ring: { id: NoorGalaxyId; label: string; x: number; y: number; delay: string; icon: ReactNode }[] = [
  { id: "tardeed", label: "ترديد الآيات", x: 80, y: 24, delay: "0s", icon: <EarIcon /> },
  { id: "tasmee", label: "تسميع الآيات", x: 20, y: 24, delay: "-1.4s", icon: <MicIcon /> },
  { id: "letters", label: "أحرف الهجاء", x: 80, y: 76, delay: "-0.7s", icon: <span className="font-display font-extrabold">أ ب</span> },
  { id: "numbers", label: "الأعداد", x: 20, y: 76, delay: "-2.1s", icon: <span className="font-display font-extrabold">١٢٣</span> },
];

export default function NoorPage() {
  return (
    <SectionShell section="surahs">
      <PageBody className="pt-6 sm:pt-8">
        <div className="mb-4">
          <BackPill href="/#sections" label="كل الأقسام" />
        </div>

        <section aria-label="عالم نور" className="relative aspect-[3/4] overflow-hidden rounded-[2rem] bg-navy-deep shadow-lift ring-4 ring-white/10 sm:aspect-[16/10] sm:rounded-[2.5rem]">
          <SpaceBackdrop moon={false} />

          <h1 className="absolute inset-x-0 top-[4%] text-center font-display text-3xl font-extrabold text-cream drop-shadow-[0_3px_0_rgb(0_0_0/0.25)] sm:text-5xl">عالم نور</h1>

          {/* Star threads from Noor to each galaxy, and the orbit she sits in */}
          <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
            <ellipse cx="50" cy="52" rx="31" ry="27" fill="none" stroke="#fff" strokeOpacity="0.14" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            {ring.map((g) => (
              <line
                key={g.id}
                x1="50"
                y1="52"
                x2={g.x}
                y2={g.y}
                stroke="#FFE7A3"
                strokeOpacity="0.75"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray="0.1 11"
                vectorEffect="non-scaling-stroke"
                className="animate-[thread_2.2s_linear_infinite] motion-reduce:animate-none"
              />
            ))}
          </svg>

          {/* Noor */}
          <div className="absolute left-1/2 top-[54%] h-[40%] -translate-x-1/2 -translate-y-1/2 sm:h-[52%]">
            <span aria-hidden className="absolute inset-[-12%] rounded-full bg-[radial-gradient(circle,#8d6be855_0%,#8d6be800_65%)] motion-safe:animate-sun" />
            <Character id="noor" height={300} priority className="relative !h-full !w-auto animate-float" />
          </div>

          {/* The four galaxies */}
          {ring.map((g) => {
            const galaxy = noorGalaxyById[g.id];
            return (
              <Link
                key={g.id}
                href={galaxy.href}
                aria-label={g.label}
                className="group absolute flex w-[30%] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 sm:w-[17%]"
                style={{ left: `${g.x}%`, top: `${g.y}%` }}
              >
                <span className="@container relative block w-full animate-bob transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:scale-110 group-active:scale-95" style={{ animationDelay: g.delay }}>
                  <Planet look={galaxy.look} glow className="w-full" />
                  <span aria-hidden className="absolute inset-0 grid place-items-center text-[20cqw] text-white [text-shadow:0_3px_0_rgb(0_0_0/0.25)]">
                    {g.icon}
                  </span>
                </span>
                <span className="whitespace-nowrap rounded-full bg-white px-3 py-1 font-display text-sm font-bold text-navy shadow-sticker sm:px-4 sm:text-lg">{g.label}</span>
              </Link>
            );
          })}
        </section>
      </PageBody>
    </SectionShell>
  );
}

function EarIcon() {
  return (
    <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="13" width="4.5" height="7" rx="2" fill="currentColor" />
      <rect x="16.5" y="13" width="4.5" height="7" rx="2" fill="currentColor" />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
    </svg>
  );
}
