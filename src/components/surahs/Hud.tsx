import type { ReactNode } from "react";
import { toIndic } from "@/data/surahs";

/** Faceted gem, awarded for each surah memorised. */
export function Gem({ size = 24 }: { size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24">
      <path d="M6.5 3.5h11L22 9l-10 12L2 9z" fill="#8FE3F5" />
      <path d="M2 9h20L12 21z" fill="#4CC4E0" />
      <path d="M8.5 9 12 21l3.5-12z" fill="#B8F0FA" />
      <path d="M6.5 3.5 8.5 9h7l2-5.5z" fill="#D9F8FD" />
      <path d="M6.5 3.5h11L22 9l-10 12L2 9z" fill="none" stroke="#1C7E98" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

/** Counter pill in the game HUD (stars, gems). */
export function StatChip({ icon, value, label }: { icon: ReactNode; value: number; label: string }) {
  return (
    <span className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#2a2578] pe-1.5 ps-4 font-display text-lg font-bold text-cream ring-2 ring-white/10" title={label}>
      <span className="sr-only">{label}: </span>
      {toIndic(value)}
      <span className="grid size-9 place-items-center rounded-full bg-[#1b1856]">{icon}</span>
    </span>
  );
}
