"use client";

import Image from "next/image";
import Link from "next/link";
import { brand, characterImages } from "@/lib/brand-assets";
import { useProgress } from "@/lib/progress";
import { stories } from "@/data/stories";
import { KI, type KIconId } from "./KIcons";
import { Avatar, PlayTri, Tick, digits } from "./parts";
import { buddyInfo, readRecent, useProfile } from "./state";

const cats: { tab: string; label: string; icon: KIconId }[] = [
  { tab: "all", label: "المقترحة", icon: "heart" },
  { tab: "story", label: "قصص", icon: "book" },
  { tab: "video", label: "فيديو", icon: "popcorn" },
  { tab: "audio", label: "استماع", icon: "headphones" },
  { tab: "photos", label: "صور", icon: "photos" },
];

const worlds: { href: string; title: string; sub: string; art: "jamool" | "noor" | "thaloob" | "maha" | "zizou"; icon: KIconId; c1: string; c2: string }[] = [
  { href: "/app/library", title: "القصص والفيديو", sub: "اقرأ وشاهد واستمع", art: "jamool", icon: "book", c1: "#FFC24D", c2: "#E8861A" },
  { href: "/app/learn", title: "الحروف والأرقام", sub: "تعلّم باللعب", art: "noor", icon: "letters", c1: "#A58AF5", c2: "#6B45D2" },
  { href: "/app/play", title: "الألعاب", sub: "تحدّيات ممتعة", art: "thaloob", icon: "game", c1: "#FF8265", c2: "#DC4A2E" },
  { href: "/art/draw", title: "الرسم والتلوين", sub: "ارسم ما تحب", art: "maha", icon: "palette", c1: "#3FD0BF", c2: "#12968A" },
  { href: "/ai", title: "زيزو الذكي", sub: "اسأل واكتشف", art: "zizou", icon: "robot", c1: "#62B6FF", c2: "#2B78E0" },
];

/** A dotted trail that winds from stone to stone. */
function Trail({ n }: { n: number }) {
  const H = 120;
  const x = (i: number) => (i % 2 ? 26 : 74);
  let d = "";
  for (let i = 0; i < n - 1; i++) {
    const y = H / 2 + i * H + 6;
    d += `M${x(i)} ${y} C${x(i)} ${y + H / 2},${x(i + 1)} ${y + H / 2},${x(i + 1)} ${y + H} `;
  }
  return (
    <svg className="trail" viewBox={`0 0 100 ${n * H}`} preserveAspectRatio="none" aria-hidden>
      <path d={d} fill="none" stroke="#e0d4b8" strokeWidth="6" strokeLinecap="round" strokeDasharray="0.1 14" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function HomeView() {
  const { profile } = useProfile();
  const p = useProgress();
  if (!profile) return null;
  const b = buddyInfo[profile.buddy];
  const img = characterImages[profile.buddy];
  const h = new Date().getHours();
  const hi = h < 12 ? "صباح الخير" : h < 18 ? "مرحبًا" : "مساء الخير";

  const nextStory = stories.find((s) => !p.has(`story:${s.slug}`)) ?? stories[0];
  const recent = readRecent();
  const doneStories = p.countPrefix("story:");
  const playedGame = ["treasure:", "mathtug:", "thaaloob-run:"].some((x) => p.countPrefix(x) > 0);

  const steps: { href: string; title: string; sub: string; icon: KIconId; c: string; done: boolean }[] = [
    { href: `/app/story/${nextStory.slug}`, title: "حكاية اليوم", sub: nextStory.title, icon: "book", c: "#8D6BE8", done: doneStories > 0 },
    { href: "/app/learn", title: "حرف جديد", sub: "تعلّم وانطق", icon: "letters", c: "#F5A63A", done: p.countPrefix("learn:") > 0 },
    { href: "/app/play", title: "لعبة ممتعة", sub: "تحدَّ نفسك", icon: "game", c: "#2F7BEA", done: playedGame },
    { href: "/art/draw", title: "وقت الرسم", sub: "ارسم ما تحب", icon: "palette", c: "#F0563A", done: p.countPrefix("art:") + p.countPrefix("color:") > 0 },
    { href: "/values", title: "حديقة القيم", sub: "قيمة جميلة", icon: "tree", c: "#5DAA3A", done: p.countPrefix("harvest:") + p.countPrefix("storygame:value-") > 0 },
  ];
  const nowIdx = steps.findIndex((s) => !s.done);
  const thumb = nextStory.cover;

  return (
    <div className="k-screen">
      <section className="k-hero" style={{ ["--k-bg" as string]: b.color, ["--k-glow" as string]: b.deep }} aria-label="الترحيب">
        <div className="k-stars-bg" aria-hidden />
        <header className="k-top">
          <Image className="logo" src={brand.logo.src} alt="جمّول" width={brand.logo.width} height={brand.logo.height} priority />
          <div className="end">
            <Link href="/app/me" className="k-pill" aria-label={`نجومي: ${p.stars}`} style={{ paddingInlineStart: 8 }}>
              <KI id="star" size={32} />
              {digits(p.stars)}
            </Link>
            <Link href="/app/me" aria-label="ملفّي"><Avatar id={profile.buddy} size={46} /></Link>
          </div>
        </header>
        <div className="k-hello">
          <small>{hi}</small>
          <h1>{profile.name || b.name}</h1>
          <p>ماذا نلعب اليوم؟</p>
        </div>
        <div className="k-buddy">
          <Image className="k-buddy-img" src={img.src} alt={b.name} width={img.width} height={img.height} priority sizes="240px" />
        </div>
      </section>

      <Link href={recent?.href ?? `/app/story/${nextStory.slug}`} className="k-continue">
        <span className="thumb" style={{ ["--f" as string]: thumb.sky, ["--t" as string]: thumb.ground }}>
          {thumb.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb.image.src} alt="" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="hero" src={characterImages[nextStory.hero].src} alt="" />
          )}
        </span>
        <span>
          <small>{recent ? "أكمل من حيث توقّفت" : "ابدأ من هنا"}</small>
          <strong>{recent?.title ?? nextStory.title}</strong>
        </span>
        <span className="go"><PlayTri size={24} color="#ffc43d" /></span>
      </Link>

      <div className="k-cats" aria-label="ماذا تحب أن تفعل؟">
        {cats.map((c) => (
          <Link key={c.tab} href={`/app/library?tab=${c.tab}`} className="k-cat">
            <KI id={c.icon} size={58} />
            {c.label}
          </Link>
        ))}
      </div>

      <section className="k-sec" aria-labelledby="path-h">
        <h2 id="path-h" className="k-h">رحلة اليوم</h2>
        <p className="k-sub">خمس محطات صغيرة، أنجزها واجمع النجوم.</p>
        <div className="k-path">
          <Trail n={steps.length} />
          {steps.map((s, i) => (
            <div key={s.href} className={`k-step ${i % 2 ? "r" : ""} ${i === nowIdx ? "now" : ""}`} style={i % 2 ? { paddingInlineEnd: "12%" } : { paddingInlineStart: "12%" }}>
              <Link href={s.href} className={`k-stone ${i === nowIdx ? "now" : ""}`} style={{ ["--c" as string]: s.c }} aria-label={s.title}>
                <KI id={s.icon} size={62} anim={i === nowIdx} />
                {s.done ? <span className="tick"><Tick color="#fff" size={18} /></span> : null}
              </Link>
              <div className="lbl">
                {s.title}
                <small>{s.sub}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="k-sec" aria-labelledby="worlds-h">
        <h2 id="worlds-h" className="k-h">اختر عالمك</h2>
        <div className="k-worlds">
          {worlds.map((w) => (
            <Link key={w.href} href={w.href} className="k-world" style={{ ["--c1" as string]: w.c1, ["--c2" as string]: w.c2 }}>
              <span className="badge"><KI id={w.icon} size={32} /></span>
              <Image className="art" src={characterImages[w.art].src} alt="" width={characterImages[w.art].width} height={characterImages[w.art].height} sizes="140px" />
              <b>{w.title}</b>
              <span className="t">{w.sub}</span>
            </Link>
          ))}
          <Link href="/noor" className="k-world" style={{ ["--c1" as string]: "#37C9B6", ["--c2" as string]: "#0E8378" }}>
            <span className="badge"><KI id="quran" size={32} /></span>
            <Image className="art" src={characterImages.noor.src} alt="" width={characterImages.noor.width} height={characterImages.noor.height} sizes="140px" />
            <b>قصار السور</b>
            <span className="t">استمع واحفظ</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
