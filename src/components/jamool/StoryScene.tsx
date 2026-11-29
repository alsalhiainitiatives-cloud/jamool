import { StoryCover } from "@/components/features/StoryCover";
import { Character } from "@/components/brand/Character";
import type { Story } from "@/data/stories";
import type { CharacterId } from "@/lib/brand-assets";
import { cn } from "@/lib/cn";

/**
 * The picture page of a story spread. It is composed from the words on
 * the page: whoever is named appears, the time of day sets the sky, things
 * that are mentioned float in as props, and a quoted line becomes a speech
 * bubble over the one who said it — so every page reads like a picture book
 * (or a comic, when the friends talk). A real painting can replace it per
 * page later without changing the book.
 */

const names: [CharacterId, RegExp][] = [
  ["jamool", /جمّول|جمول/],
  ["thaloob", /ثعلوب/],
  ["noor", /نور/],
  ["maha", /مها/],
  ["zizou", /زيزو/],
];

const props: [RegExp, string][] = [
  [/نجم/, "⭐"],
  [/خريطة/, "🗺️"],
  [/نخل|تمر/, "🌴"],
  [/صخرة/, "🪨"],
  [/ماء|عين/, "💧"],
  [/إناء|الإناء/, "🏺"],
  [/زهر|بذور|زرع/, "🌸"],
  [/لوحة|لوحتها|ترسم|رسمت/, "🖼️"],
  [/فرشاة|ألوان|الألوان/, "🎨"],
  [/شمس/, "☀️"],
  [/كتاب/, "📖"],
  [/حقيبت/, "🎒"],
  [/قلب/, "💛"],
  [/سؤال|يسأل|سأل/, "❓"],
  [/ضوء|الضوء/, "💡"],
];

type Sky = { top: string; bottom: string; orb: string; ground: string; night: boolean };

function skyFor(story: Story, text: string): Sky {
  if (/ليل|ليلة|مساء|النجوم|القمر/.test(text)) return { top: "#1E2A66", bottom: "#4B3C9E", orb: "#FFF3C4", ground: "#2A2160", night: true };
  if (/غروب|الغروب/.test(text)) return { top: "#FF9E6B", bottom: "#FFD9A0", orb: "#FFF1C2", ground: "#E07A3A", night: false };
  return { top: story.cover.sky, bottom: "#FFFFFF", orb: story.cover.orb, ground: story.cover.ground, night: false };
}

export function whoIsOnPage(story: Story, text: string): CharacterId[] {
  const found = names.filter(([, re]) => re.test(text)).map(([id]) => id);
  if (!found.length) return [story.hero];
  return (found.includes(story.hero) ? [story.hero, ...found.filter((id) => id !== story.hero)] : found).slice(0, 3);
}

function bubbleFor(story: Story, text: string): { who: CharacterId; line: string } | null {
  const m = text.match(/«([^»]+)»/);
  if (!m || m.index === undefined) return null;
  const before = text.slice(0, m.index);
  let who: CharacterId = story.hero;
  let at = -1;
  for (const [id, re] of names) {
    const all = [...before.matchAll(new RegExp(re.source, "g"))];
    const last = all.at(-1);
    if (last?.index !== undefined && last.index > at) {
      at = last.index;
      who = id;
    }
  }
  const line = m[1].length > 48 ? `${m[1].slice(0, 46)}…` : m[1];
  return { who, line };
}

export function StoryScene({ story, text, index, className }: { story: Story; text: string; index: number; className?: string }) {
  if (story.cover.image) return <StoryCover story={story} className={cn("size-full", className)} />;

  const sky = skyFor(story, text);
  const cast = whoIsOnPage(story, text);
  const bubble = bubbleFor(story, text);
  const stuff = props.filter(([re]) => re.test(text)).map(([, p]) => p).slice(0, 3);
  const flip = index % 2 === 1; // alternate the layout from page to page

  return (
    <div className={cn("@container relative size-full overflow-hidden", className)} style={{ background: `linear-gradient(180deg, ${sky.top} 0%, ${sky.bottom} 100%)` }}>
      {/* sun or moon */}
      <span aria-hidden className={cn("absolute top-[9%] aspect-square w-[20%] rounded-full", flip ? "left-[10%]" : "right-[10%]")} style={{ background: sky.orb, boxShadow: `0 0 0 3cqw ${sky.orb}55, 0 0 0 7cqw ${sky.orb}22` }} />
      {sky.night
        ? [12, 30, 48, 66, 84].map((x, k) => <span key={x} aria-hidden className="absolute size-[1.2cqw] animate-twinkle rounded-full bg-white" style={{ left: `${x}%`, top: `${8 + ((k * 13) % 22)}%`, animationDelay: `${k * 0.5}s` }} />)
        : null}
      {/* one soft hill */}
      <svg aria-hidden viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[34%] w-full">
        <path d={flip ? "M0 14 C 30 2, 60 10, 100 18 V40 H0z" : "M0 18 C 40 10, 70 2, 100 14 V40 H0z"} fill={sky.ground} />
      </svg>

      {/* things from the story */}
      {stuff.map((p, k) => (
        <span key={p} aria-hidden className="absolute animate-[hover-float_4s_ease-in-out_infinite] text-[9cqw] drop-shadow-[0_6px_6px_rgb(0_0_0/0.18)]" style={{ [flip ? "right" : "left"]: `${8 + k * 14}%`, top: `${30 + (k % 2) * 14}%`, animationDelay: `${k * -1.3}s` }}>
          {p}
        </span>
      ))}

      {/* the cast */}
      <div className={cn("absolute inset-x-[4%] bottom-[7%] flex items-end justify-center gap-[2%]", flip && "flex-row-reverse")}>
        {cast.map((id, k) => (
          <div key={id} className="relative" style={{ height: `${(cast.length === 1 ? 68 : cast.length === 2 ? 58 : 48) - (k === 0 ? 0 : 6)}cqh` }}>
            <Character id={id} decorative sizes="360px" className="!h-full !w-auto drop-shadow-[0_10px_10px_rgb(0_0_0/0.22)]" />
            {bubble?.who === id ? (
              <span className="absolute bottom-[96%] left-1/2 w-max max-w-[44cqw] -translate-x-1/2 animate-pop rounded-[2cqw] border-[0.5cqw] border-[#26213f] bg-white px-[2.4cqw] py-[1.4cqw] text-center text-[3.4cqw] font-extrabold leading-snug text-[#26213f] shadow-[0.8cqw_0.8cqw_0_#26213f]">
                {bubble.line}
                <span aria-hidden className="absolute left-1/2 top-full size-[2.6cqw] -translate-x-1/2 -translate-y-1/2 rotate-45 border-b-[0.5cqw] border-r-[0.5cqw] border-[#26213f] bg-white" />
              </span>
            ) : null}
          </div>
        ))}
      </div>
      {/* a printed-plate frame */}
      <span aria-hidden className="pointer-events-none absolute inset-[3%] rounded-[2cqw] ring-[0.4cqw] ring-white/70" />
    </div>
  );
}
