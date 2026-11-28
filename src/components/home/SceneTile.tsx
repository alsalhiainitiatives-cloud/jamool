import { Character } from "@/components/brand/Character";
import type { CharacterId } from "@/lib/brand-assets";
import type { SceneIcon } from "@/data/worlds";
import { cn } from "@/lib/cn";

const paths: Record<SceneIcon, React.ReactNode> = {
  book: <path d="M4 5.5C6.5 4 9.5 4 12 5.5V19c-2.5-1.5-5.5-1.5-8 0zM20 5.5C17.5 4 14.5 4 12 5.5V19c2.5-1.5 5.5-1.5 8 0z" />,
  star: <path d="M12 2.8l2.6 5.5 6 .8-4.4 4.1 1.1 6-5.3-2.9-5.3 2.9 1.1-6-4.4-4.1 6-.8z" />,
  cards: (
    <>
      <rect x="3" y="6" width="10" height="14" rx="2" transform="rotate(-10 8 13)" opacity="0.7" />
      <rect x="10" y="4" width="10" height="14" rx="2" transform="rotate(8 15 11)" />
    </>
  ),
  letters: <text x="12" y="17.5" textAnchor="middle" fontSize="15" fontWeight="800" fontFamily="var(--font-display)">أ ب</text>,
  maze: <path d="M4 4h16v16H4zM8 8h8v8h-4v-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" strokeWidth="2.8" />
      <path d="M15 15l5 5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  trophy: <path d="M7 3h10v4a5 5 0 0 1-10 0zM5 4H3v2a4 4 0 0 0 4 4M19 4h2v2a4 4 0 0 1-4 4M10 13h4v3h-4zM7 19h10v2H7z" />,
  brush: <path d="M19 3c-3.5 1.5-7.5 5.5-9 8.5l2.5 2.5c3-1.5 7-5.5 8.5-9zM9 13c-2.5 0-3.5 1.5-3.5 3.5 0 1-.5 1.5-1.5 2 3 .5 6.5-.5 6.5-3.5" />,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  hands: <path d="M3 12l4-4 4 3 2-2 4 3 4-1v4l-5 4-5-1-4-3-4 1z" />,
  gift: <path d="M4 9h16v4H4zM5.5 13h13v8h-13zM11 9h2v12h-2zM12 9C10 9 7 8 8 6s4 1 4 3c0-2 3-5 4-3s-2 3-4 3z" />,
  moon: <path d="M15 3a9 9 0 1 0 6 15A8 8 0 0 1 15 3z" />,
};

/**
 * A refined illustration tile for home-page cards: a soft gradient,
 * gentle rings of light, the hero standing large in the middle and a
 * single icon that says what the card holds. Calm, no busy background.
 */
export function SceneTile({ hero, icon, from, to, className }: { hero: CharacterId; icon: SceneIcon; from: string; to: string; className?: string }) {
  return (
    <div className={cn("@container relative size-full overflow-hidden", className)} style={{ background: `radial-gradient(120% 90% at 50% 15%, ${from} 0%, ${to} 100%)` }}>
      <span aria-hidden className="absolute left-1/2 top-[58%] aspect-square w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5cqw] border-white/20" />
      <span aria-hidden className="absolute left-1/2 top-[58%] aspect-square w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/18" />
      <span aria-hidden className="absolute left-1/2 top-[58%] aspect-square w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/25" />
      <span aria-hidden className="absolute bottom-[4%] left-1/2 h-[6%] w-[52%] -translate-x-1/2 rounded-[50%] bg-black/15 blur-[2cqw]" />
      <div className="absolute inset-x-0 bottom-[5%] top-[10%] flex items-end justify-center transition-transform duration-700 ease-[var(--ease-bounce)] group-hover:-translate-y-[3%] group-hover:scale-[1.06]">
        <Character id={hero} decorative sizes="320px" className="!h-full !w-auto drop-shadow-[0_2cqw_2cqw_rgb(0_0_0/0.2)]" />
      </div>
      <span className="absolute end-[6%] top-[6%] grid size-[24%] place-items-center rounded-[30%] bg-white text-[color:var(--tile)] shadow-[0_1.5cqw_0_rgb(0_0_0/0.12)] transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110" style={{ ["--tile" as string]: to }}>
        <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-[62%]">
          {paths[icon]}
        </svg>
      </span>
    </div>
  );
}
