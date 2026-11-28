import Link from "next/link";
import { Character } from "@/components/brand/Character";
import type { CharacterId } from "@/lib/brand-assets";
import type { World } from "@/data/worlds";
import { cn } from "@/lib/cn";

type Copy = { eyebrow: string; headline: string; sub: string; chips: { label: string; href: string }[]; cta: string; glyphs: string[] };

/* A few words per hero; the picture does the rest. */
export const bannerCopy: Record<CharacterId, Copy> = {
  jamool: {
    eyebrow: "أصدقاؤنا في رحلة الحكايات",
    headline: "في كل كتاب مغامرة جديدة",
    sub: "نقرأ القصص ونعيش الحكايات ونسافر بخيالنا معًا",
    chips: [
      { label: "القصص", href: "/stories" },
      { label: "الكتب", href: "/stories" },
      { label: "الحكايات المصوّرة", href: "/stories" },
    ],
    cta: "اكتشف عالم جمّول",
    glyphs: ["★", "✦", "❋"],
  },
  thaloob: {
    eyebrow: "أصدقاؤنا في رحلة التحدّي",
    headline: "كل لغز ينتظر بطلًا ذكيًا",
    sub: "نلعب ونفكّر ونتحدّى أنفسنا كل يوم",
    chips: [
      { label: "الألعاب", href: "/games" },
      { label: "الألغاز", href: "/games" },
      { label: "المسابقات", href: "/competitions" },
    ],
    cta: "اكتشف عالم ثعلوب",
    glyphs: ["؟", "★", "✦"],
  },
  zizou: {
    eyebrow: "أصدقاؤنا في رحلة الخيال",
    headline: "قصتك… وبطلها أنت",
    sub: "زيزو يكتب لك حكاية باسمك وصورتك وخيالك",
    chips: [
      { label: "قصص مشهورة", href: "/ai" },
      { label: "قصة جديدة", href: "/ai" },
    ],
    cta: "اكتشف عالم زيزو",
    glyphs: ["✦", "☾", "★"],
  },
  noor: {
    eyebrow: "أصدقاؤنا في رحلة المعرفة",
    headline: "مع كل حرف تبدأ حكاية",
    sub: "هيا نردّد السور ونتعلّم الحروف ونكتشف الأرقام معًا",
    chips: [
      { label: "قصار السور", href: "/noor/tardeed" },
      { label: "الحروف", href: "/noor/letters" },
      { label: "الأرقام", href: "/noor/numbers" },
    ],
    cta: "اكتشف عالم نور",
    glyphs: ["أ", "ب", "٣"],
  },
  maha: {
    eyebrow: "أصدقاؤنا في رحلة الألوان",
    headline: "لوّن عالمك بأجمل القيم",
    sub: "نرسم ونلوّن ونزرع الخير في قلوبنا",
    chips: [
      { label: "الرسم", href: "/art" },
      { label: "التلوين", href: "/art" },
      { label: "القيم", href: "/values" },
    ],
    cta: "اكتشف عالم مها",
    glyphs: ["♥", "✿", "✦"],
  },
};

const flies: [number, number, number][] = [[30, 70, 0], [46, 60, 1.4], [56, 78, 2.6], [22, 50, 3.4], [64, 66, 4.2], [12, 82, 5.1], [52, 42, 0.8], [40, 84, 3.9]];

/**
 * A storybook banner for one hero: a painted landscape of the hero's world
 * drifting slowly behind, the hero on the rock ledge in the foreground with
 * glowing symbols, and on the reading side a short title block.
 */
export function HeroBanner({ world, on, priority }: { world: World; on: boolean; priority?: boolean }) {
  const c = bannerCopy[world.hero];
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: world.page }}>
      {/* a clean field of the hero's colour with a warm light behind the hero */}
      <span aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(55% 75% at 28% 58%, color-mix(in oklab, ${world.light} 55%, ${world.color}) 0%, ${world.color} 38%, ${world.page} 78%)` }} />
      <span aria-hidden className={cn("absolute left-[28%] top-[58%] aspect-square w-[min(70vw,calc(var(--stage)*0.95))] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_244_210/0.55),transparent)] transition-all duration-[1600ms] ease-[var(--ease-soft)] max-lg:left-1/2 max-lg:top-[38%]", on ? "scale-100 opacity-100" : "scale-75 opacity-0")} />

      {/* fireflies rising through the scene */}
      {flies.map(([x, y, d], k) => (
        <span key={k} aria-hidden className="absolute size-1.5 rounded-full bg-[#FFE7A3] shadow-[0_0_10px_3px_rgb(255_220_140/0.8)] animate-[drift-up_7s_ease-in-out_infinite]" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />
      ))}

      {/* ---------- the hero ---------- */}
      <div className={cn("absolute bottom-[10%] left-[3%] h-[62%] transition-all delay-150 duration-[900ms] ease-[var(--ease-bounce)] max-lg:left-1/2 max-lg:bottom-[44%] max-lg:h-[40%] max-lg:-translate-x-1/2 lg:left-[9%] lg:h-[76%]", on ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0")}>
        <Character id={world.hero} decorative priority={priority} sizes="620px" className="relative !h-full !w-auto drop-shadow-[0_20px_22px_rgb(0_0_0/0.35)]" />
        {/* glowing symbols */}
        {c.glyphs.map((g, k) => (
          <span
            key={k}
            aria-hidden
            className={cn("absolute font-display font-extrabold text-[#FFE7A3] [text-shadow:0_0_18px_rgb(255_210_120/0.95),0_0_40px_rgb(255_190_90/0.6)] animate-[hover-float_5s_ease-in-out_infinite]", k === 0 && "-left-[4%] top-[2%] text-[clamp(2.4rem,4.5vw,4.4rem)]", k === 1 && "-left-[10%] top-[52%] text-[clamp(2rem,3.6vw,3.6rem)]", k === 2 && "-right-[8%] top-[22%] text-[clamp(1.8rem,3.4vw,3.2rem)]")}
            style={{ animationDelay: `${k * -1.6}s` }}
          >
            {g}
          </span>
        ))}
      </div>

      {/* ---------- the title block (reading side) ---------- */}
      <div className={cn("absolute isolate right-[7%] top-1/2 w-[min(40rem,44%)] -translate-y-[54%] text-right font-display transition-all delay-300 duration-[900ms] ease-[var(--ease-soft)] max-lg:inset-x-[6%] max-lg:bottom-[13%] max-lg:top-auto max-lg:w-auto max-lg:translate-y-0 max-lg:text-center", on ? "opacity-100" : "translate-x-8 opacity-0")}>
        <p className="flex items-center gap-4 text-[clamp(0.95rem,1.4vw,1.25rem)] font-bold text-[#FFE7A3] max-lg:justify-center">
          {c.eyebrow}
          <span aria-hidden className="h-0.5 w-20 rounded-full bg-[#FFE7A3]/70 max-lg:hidden" />
        </p>
        <h2 className="relative mt-1 inline-block text-[clamp(3.6rem,9vw,8.5rem)] font-extrabold leading-[1.05] text-white [text-shadow:0_6px_30px_rgb(0_0_0/0.25)]">
          {world.name}
          <svg aria-hidden viewBox="0 0 24 24" className="absolute -left-6 top-[8%] size-[0.32em] animate-twinkle text-white" fill="currentColor">
            <path d="M12 1c.7 6.2 2.8 8.3 11 11-8.2 2.7-10.3 4.8-11 11-.7-6.2-2.8-8.3-11-11 8.2-2.7 10.3-4.8 11-11z" />
          </svg>
        </h2>
        <p className="mt-2 text-[clamp(1.5rem,3vw,2.8rem)] font-extrabold leading-tight text-white">{c.headline}</p>
        <p className="mt-3 text-[clamp(1rem,1.6vw,1.5rem)] font-bold leading-relaxed text-white/85 max-lg:hidden">{c.sub}</p>

        <div className="mt-6 flex flex-wrap gap-3 max-lg:mt-4 max-lg:justify-center">
          {c.chips.map((chip) => (
            <Link key={chip.label} href={chip.href} className="rounded-full bg-white/18 px-5 py-2 text-[clamp(0.95rem,1.4vw,1.25rem)] font-bold text-white ring-1 ring-white/25 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white/30">
              {chip.label}
            </Link>
          ))}
        </div>

        <Link
          href={world.href}
          className="group mt-7 inline-flex min-h-[4.25rem] items-center gap-4 rounded-full bg-[#FFD866] px-9 text-[clamp(1.2rem,2vw,1.8rem)] font-extrabold text-navy-deep shadow-[0_8px_0_#d9a83a,0_24px_40px_-14px_rgb(0_0_0/0.5)] transition-transform hover:-translate-y-1 active:translate-y-1 max-lg:mt-5 max-lg:min-h-14"
        >
          <PlayIcon />
          {c.cta}
        </Link>
      </div>
    </div>
  );
}

function PlayIcon() {
  return (
    <svg aria-hidden width="26" height="26" viewBox="0 0 24 24" fill="currentColor" className="transition-transform group-hover:scale-110">
      <path d="M17 4.5v15L5.5 12z" />
    </svg>
  );
}
