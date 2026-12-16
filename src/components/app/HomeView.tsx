"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { characterImages } from "@/lib/brand-assets";
import { useProgress } from "@/lib/progress";
import { stories } from "@/data/stories";
import { Avatar, Hills, PlayTri, StarIcon, Tick, digits } from "./parts";
import { buddyInfo, readRecent, useProfile, type Recent } from "./state";

const worlds = [
  { href: "/app/library", title: "القصص والفيديو", sub: "اقرأ وشاهد واستمع", art: "jamool", c1: "#FFC24D", c2: "#F08A1C", cd: "#B8650E" },
  { href: "/app/learn", title: "الحروف والأرقام", sub: "تعلّم باللعب", art: "noor", c1: "#9C7CF0", c2: "#6B45D2", cd: "#4A2E9C" },
  { href: "/app/play", title: "الألعاب", sub: "تحدّيات ممتعة", art: "thaloob", c1: "#FF7A5E", c2: "#E04A2E", cd: "#A8321C" },
  { href: "/art/draw", title: "الرسم", sub: "لوّن وأبدع", art: "maha", c1: "#35C7B7", c2: "#12968A", cd: "#0B6C63" },
  { href: "/ai", title: "زيزو الذكي", sub: "اسأل واكتشف", art: "zizou", c1: "#5BB0FF", c2: "#2B78E0", cd: "#1B54A8" },
] as const;

/** A friendly line for the time of day, said by the child's own buddy. */
function greeting(name: string) {
  const h = new Date().getHours();
  const hi = h < 12 ? "صباح الخير" : h < 18 ? "مرحبًا" : "مساء الخير";
  return name ? `${hi} يا ${name}! ماذا نلعب اليوم؟` : `${hi}! ماذا نلعب اليوم؟`;
}

/** A dotted trail that winds from stone to stone. */
function Trail({ n }: { n: number }) {
  const H = 118;
  const x = (i: number) => (i % 2 ? 26 : 74);
  let d = "";
  for (let i = 0; i < n - 1; i++) {
    const y = H / 2 + i * H + 6;
    d += `M${x(i)} ${y} C${x(i)} ${y + H / 2},${x(i + 1)} ${y + H / 2},${x(i + 1)} ${y + H} `;
  }
  return (
    <svg className="trail" viewBox={`0 0 100 ${n * H}`} preserveAspectRatio="none" aria-hidden>
      <path d={d} fill="none" stroke="#e3d3ad" strokeWidth="7" strokeLinecap="round" strokeDasharray="0.1 14" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function HomeView() {
  const { profile } = useProfile();
  const p = useProgress();
  const [recent, setRecent] = useState<Recent | null>(null);
  const [line, setLine] = useState("");
  useEffect(() => {
    setRecent(readRecent());
    setLine(greeting(profile?.name ?? ""));
  }, [profile?.name]);
  if (!profile) return null;
  const b = buddyInfo[profile.buddy];
  const img = characterImages[profile.buddy];

  const nextStory = stories.find((s) => !p.has(`story:${s.slug}`)) ?? stories[0];
  const doneStories = p.countPrefix("story:");
  const doneLetters = p.countPrefix("learn:");
  const playedGame = ["treasure:", "mathtug:", "thaaloob-run:"].some((x) => p.countPrefix(x) > 0);
  const painted = p.countPrefix("art:") + p.countPrefix("color:") > 0;
  const valued = p.countPrefix("harvest:") + p.countPrefix("storygame:value-") > 0;

  const steps = [
    { href: `/app/story/${nextStory.slug}`, title: "حكاية اليوم", sub: nextStory.title, icon: "/assets/icons/stories.webp", c: "#8D6BE8", cd: "#5E3FB8", done: doneStories > 0 },
    { href: "/app/learn", title: "حرف جديد", sub: "تعلّم وانطق", icon: "/assets/icons/learn.webp", c: "#FFB020", cd: "#D98200", done: doneLetters > 0 },
    { href: "/app/play", title: "لعبة ممتعة", sub: "تحدَّ نفسك", icon: "/assets/icons/games.webp", c: "#3E8EF7", cd: "#1C5FB0", done: playedGame },
    { href: "/art/draw", title: "وقت الرسم", sub: "ارسم ما تحب", icon: "/assets/icons/art.webp", c: "#FF6F59", cd: "#C9462F", done: painted },
    { href: "/values", title: "حديقة القيم", sub: "قيمة جميلة", icon: "/assets/icons/values.webp", c: "#4FBF4A", cd: "#2F8A2B", done: valued },
  ];
  const nowIdx = steps.findIndex((s) => !s.done);

  return (
    <div className="k-screen">
      <header className="k-top">
        <Link href="/app/me" className="k-me" aria-label="ملفّي">
          <Avatar id={profile.buddy} />
          <b>{profile.name || b.name}</b>
        </Link>
        <Link href="/app/me" className="k-stars" aria-label={`نجومي: ${p.stars}`}>
          <StarIcon />
          {digits(p.stars)}
        </Link>
      </header>

      <section className="k-hero" aria-label="الترحيب">
        <div className="k-sun" aria-hidden />
        <div className="k-cloud c1" aria-hidden />
        <div className="k-cloud c2" aria-hidden />
        <p className="k-bubble" aria-live="polite">{line || greeting("")}</p>
        <div className="k-buddy">
          <Image className="k-buddy-img" src={img.src} alt={b.name} width={img.width} height={img.height} priority sizes="240px" />
        </div>
        <Hills />
      </section>

      <Link href={recent?.href ?? `/app/story/${nextStory.slug}`} className="k-continue">
        <span className="play"><PlayTri /></span>
        <span>
          <small>{recent ? "أكمل من حيث توقّفت" : "ابدأ من هنا"}</small>
          <strong>{recent?.title ?? nextStory.title}</strong>
        </span>
      </Link>

      <section className="k-sec" aria-labelledby="path-h">
        <h2 id="path-h" className="k-h">رحلة اليوم</h2>
        <p className="k-sub">خمس محطات صغيرة، أنجزها واجمع النجوم.</p>
        <div className="k-path">
          <Trail n={steps.length} />
          {steps.map((s, i) => (
            <div key={s.href} className={`k-step ${i % 2 ? "r" : "l"} ${i === nowIdx ? "now" : ""}`} style={i % 2 ? { paddingInlineEnd: "12%" } : { paddingInlineStart: "12%" }}>
              <Link href={s.href} className={`k-stone ${i === nowIdx ? "now" : ""}`} style={{ ["--c" as string]: s.c, ["--cd" as string]: s.cd }} aria-label={s.title}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.icon} alt="" width={58} height={58} />
                {s.done ? <span className="tick"><Tick /></span> : null}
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
            <Link key={w.href} href={w.href} className="k-world" style={{ ["--c1" as string]: w.c1, ["--c2" as string]: w.c2, ["--cd" as string]: w.cd }}>
              <Image className="art" src={characterImages[w.art].src} alt="" width={characterImages[w.art].width} height={characterImages[w.art].height} sizes="140px" />
              <b>{w.title}</b>
              <span className="t">{w.sub}</span>
            </Link>
          ))}
          <Link href="/noor" className="k-world" style={{ ["--c1" as string]: "#2FC4B2", ["--c2" as string]: "#0F8F82", ["--cd" as string]: "#0B6C63" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="art" src="/assets/icons/surahs.webp" alt="" width={140} height={110} />
            <b>قصار السور</b>
            <span className="t">استمع واحفظ</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
