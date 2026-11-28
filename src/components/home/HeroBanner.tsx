import Link from "next/link";
import type { ReactNode } from "react";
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

const leaves: [number, number, number, number][] = Array.from({ length: 16 }, (_, k) => {
  const t = k / 15;
  const x = -10 + t * 360;
  const y = 50 + Math.sin(t * Math.PI) * -10 + t * 40;
  return [x, y, (k % 2 ? 40 : -50) + k * 6, 0.9 + (k % 3) * 0.25];
});
const flies: [number, number, number][] = [[30, 70, 0], [46, 60, 1.4], [56, 78, 2.6], [22, 50, 3.4], [64, 66, 4.2], [12, 82, 5.1], [52, 42, 0.8], [40, 84, 3.9]];

const mix = (a: string, b: string, p: number) => `color-mix(in oklab, ${a} ${p}%, ${b})`;

/**
 * A storybook banner for one hero: a painted vector landscape in the hero's
 * colours (sky glow, rolling hills, a glowing path to the hero's landmark,
 * foliage in the corners), the hero on a rock ledge with a halo and
 * glowing symbols, and on the reading side a short title block.
 */
export function HeroBanner({ world, on, priority }: { world: World; on: boolean; priority?: boolean }) {
  const c = bannerCopy[world.hero];
  const { color, deep, light, page } = world;
  const sky = mix(color, "#1a1440", 55);
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: `linear-gradient(180deg, ${mix(page, "#120c35", 70)} 0%, ${sky} 45%, ${mix(color, "#ffd9f2", 60)} 100%)` }}>
      {/* ---------- landscape ---------- */}
      <svg aria-hidden viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
        <defs>
          <radialGradient id={`glow-${world.hero}`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFF4C8" stopOpacity="0.95" />
            <stop offset="0.35" stopColor={light} stopOpacity="0.55" />
            <stop offset="1" stopColor={light} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`path-${world.hero}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFE7A3" stopOpacity="0.2" />
            <stop offset="1" stopColor="#FFE7A3" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* stars and a shooting star */}
        {Array.from({ length: 34 }, (_, i) => (
          <circle key={i} cx={(i * 197) % 1600} cy={(i * 83) % 380} r={i % 5 === 0 ? 2.4 : 1.3} fill="#fff" opacity={0.35 + (i % 4) * 0.15} className="animate-twinkle" style={{ animationDelay: `${(i % 7) * 0.45}s` }} />
        ))}
        <path d="M860 230 C 980 190, 1080 160, 1180 120" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" fill="none" strokeLinecap="round" />

        {/* halo behind the hero (left, reading side is right) */}
        <circle cx="430" cy="430" r="380" fill={`url(#glow-${world.hero})`} className="origin-[430px_430px] animate-sun" />

        {/* far hills */}
        <path d="M0 640 C 180 560, 360 590, 520 610 S 900 540, 1080 580 S 1420 560, 1600 600 V900 H0z" fill={mix(color, "#ffffff", 55)} opacity="0.55" />
        <g className="max-lg:hidden"><Landmark hero={world.hero} color={color} light={light} /></g>
        {/* mid hills */}
        <path d="M0 700 C 220 640, 420 660, 620 690 S 1000 640, 1200 680 S 1480 660, 1600 690 V900 H0z" fill={mix(color, page, 55)} />
        {/* glowing path from the landmark down to the front */}
        <path d="M790 612 C 770 650, 840 680, 790 720 S 660 800, 700 900 L 790 900 C 750 810, 870 770, 870 720 S 812 650, 806 612 z" fill={`url(#path-${world.hero})`} />
        {/* near hills */}
        <path d="M0 790 C 260 740, 520 760, 760 790 S 1240 760, 1600 790 V900 H0z" fill={mix(page, "#0d0a2b", 80)} />
        {/* the ledge the hero stands on */}
        <path d="M140 760 C 200 700, 470 690, 640 720 C 700 732, 720 760, 700 790 L 120 820 z" fill={mix(deep, "#0d0a2b", 60)} />
        <path d="M170 742 C 250 712, 450 706, 610 726" stroke={mix(light, "#fff", 50)} strokeOpacity="0.35" strokeWidth="5" fill="none" strokeLinecap="round" />

        {/* bushes along the near hill */}
        <g fill={mix(color, "#0d0a2b", 40)}>
          {[[40, 800, 60], [110, 790, 44], [1250, 778, 50], [1320, 770, 70], [1410, 782, 48], [1530, 770, 64]].map(([x, y, r]) => (
            <circle key={x} cx={x} cy={y} r={r} />
          ))}
        </g>
        {/* a leafy branch reaching in from the top corner */}
        <g className="origin-top-left animate-[sway_9s_ease-in-out_infinite]">
          <path d="M-20 40 C 120 70, 240 40, 360 90" stroke={mix(deep, "#0d0a2b", 40)} strokeWidth="12" fill="none" strokeLinecap="round" />
          {leaves.map(([x, y, a, s], k) => (
            <path key={k} d="M0 0 C 14 -16, 46 -16, 60 0 C 46 16, 14 16, 0 0z" transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} fill={k % 3 === 0 ? mix(light, color, 55) : k % 3 === 1 ? mix(color, "#0d0a2b", 60) : mix(light, color, 30)} />
          ))}
        </g>
        {/* tall grass in the near corners */}
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <path key={k} d={`M${1440 + k * 28} 900 C ${1430 + k * 30} ${820 - k * 14}, ${1470 + k * 26} ${780 - k * 10}, ${1480 + k * 24} ${740 - k * 12}`} stroke={mix(light, color, 40)} strokeWidth="10" strokeLinecap="round" fill="none" opacity="0.75" />
        ))}
        {[0, 1, 2, 3].map((k) => (
          <path key={k} d={`M${30 + k * 34} 900 C ${40 + k * 30} 840, ${20 + k * 36} 800, ${50 + k * 30} ${770 - k * 14}`} stroke={mix(light, color, 30)} strokeWidth="9" strokeLinecap="round" fill="none" opacity="0.7" />
        ))}
      </svg>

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
        <span aria-hidden className="absolute -inset-x-16 -inset-y-12 -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(15_10_50/0.35),transparent)]" />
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

/** The hero's place on the far hill: palms, mesas, observatory, castle or garden. */
function Landmark({ hero, color, light }: { hero: CharacterId; color: string; light: string }): ReactNode {
  const warm = "#FFE7A3";
  const body = mix(light, "#ffffff", 45);
  const shade = mix(color, "#ffffff", 30);
  switch (hero) {
    case "noor":
      return (
        <g transform="translate(700 500) scale(0.9)">
          <path d="M0 80 V30 h20 V10 l10-14 10 14 V30 h30 V-8 c0-22 50-22 50 0 V30 h30 V10 l10-14 10 14 V30 h20 V80z" fill={body} />
          <circle cx="95" cy="-30" r="22" fill={warm} />
          <path d="M60 80 V52 a14 14 0 0 1 28 0 V80zM112 80 V52 a14 14 0 0 1 28 0 V80z" fill={warm} opacity="0.9" />
          <path d="M-40 92 C 10 70, 180 70, 220 92" stroke={warm} strokeWidth="6" fill="none" opacity="0.5" />
        </g>
      );
    case "jamool":
      return (
        <g transform="translate(660 455) scale(0.85)">
          {[0, 70, 150].map((x, k) => (
            <g key={x} transform={`translate(${x} ${k === 1 ? -20 : 0})`}>
              <path d="M30 140 C 26 100, 34 60, 30 20" stroke={shade} strokeWidth="9" fill="none" strokeLinecap="round" />
              {[-60, -20, 20, 60, 100].map((a) => (
                <ellipse key={a} cx="30" cy="20" rx="42" ry="11" transform={`rotate(${a} 30 20) translate(30 0)`} fill={body} />
              ))}
            </g>
          ))}
          <ellipse cx="110" cy="148" rx="140" ry="18" fill={warm} opacity="0.55" />
        </g>
      );
    case "thaloob":
      return (
        <g transform="translate(660 455) scale(0.85)" fill={body}>
          <path d="M0 150 V60 c0-14 10-20 24-20 h50 c14 0 24 6 24 20 v90z" />
          <path d="M120 150 V90 c0-50 110-50 110 0 v60 h-26 V100 c0-26-58-26-58 0 v50z" />
          <path d="M250 150 V40 c0-10 8-16 18-16 h30 c10 0 18 6 18 16 V150z" opacity="0.85" />
          <circle cx="175" cy="30" r="14" fill={warm} />
        </g>
      );
    case "zizou":
      return (
        <g transform="translate(700 470) scale(0.9)">
          <path d="M0 150 V90 c0-55 140-55 140 0 V150z" fill={body} />
          <path d="M80 60 L150 10" stroke={body} strokeWidth="14" strokeLinecap="round" />
          <circle cx="70" cy="110" r="12" fill={warm} />
          <circle cx="210" cy="-10" r="26" fill={shade} />
          <ellipse cx="210" cy="-10" rx="44" ry="10" fill="none" stroke={warm} strokeWidth="4" />
          <circle cx="-30" cy="20" r="12" fill={warm} opacity="0.8" />
        </g>
      );
    case "maha":
      return (
        <g transform="translate(630 440) scale(0.85)">
          {["#F0563A", "#FFC43D", "#5DAA3A", "#2F7BEA", "#8D6BE8"].map((col, k) => (
            <path key={col} d={`M${k * 16} 180 a ${170 - k * 16} ${170 - k * 16} 0 0 1 ${340 - k * 32} 0`} stroke={col} strokeWidth="14" fill="none" opacity="0.55" />
          ))}
          {[30, 120, 220, 300].map((x, k) => (
            <g key={x} transform={`translate(${x} ${150 + (k % 2) * 8})`}>
              <circle r="14" fill={["#F0563A", "#FFC43D", "#E85D9C", "#fff"][k]} />
              <circle r="5" fill={warm} />
            </g>
          ))}
        </g>
      );
    default:
      return null;
  }
}
