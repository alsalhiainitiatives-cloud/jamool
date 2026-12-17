"use client";

import Image from "next/image";
import Link from "next/link";
import { appHref } from "@/lib/app-href";
import { characterImages } from "@/lib/brand-assets";
import { useProgress } from "@/lib/progress";
import { useSession } from "@/lib/app-auth";
import { stories } from "@/data/stories";
import { KI, type KIconId } from "./KIcons";
import { Avatar, PlayTri } from "./parts";
import { TopActions } from "./TopActions";
import { readRecent, useProfile } from "./state";

const cats: { tab: string; label: string; icon: KIconId; a: string; b: string }[] = [
  { tab: "stories", label: "اقرأ لي", icon: "book", a: "#19d3c5", b: "#0fb5b0" },
  { tab: "art", label: "ارسم وتخيّل", icon: "palette", a: "#ff6f8e", b: "#ff4f78" },
  { tab: "games", label: "ألعاب ذكية", icon: "game", a: "#8d6be8", b: "#6f4fd0" },
  { tab: "learn", label: "حروف وأرقام", icon: "letters", a: "#ffb21f", b: "#ff9a0a" },
  { tab: "values", label: "حديقة القيم", icon: "tree", a: "#5fcf6d", b: "#3fb454" },
  { tab: "competitions", label: "مسابقات", icon: "trophy", a: "#4aa8ff", b: "#2f88ea" },
];

/** Home in the style of a modern kids' reading app: greeting, one banner, colourful doors, a shelf list. */
export function HomeView() {
  const { profile } = useProfile();
  const session = useSession();
  const p = useProgress();
  const h = new Date().getHours();
  const hi = h < 12 ? "صباح الخير!" : h < 18 ? "مرحبًا بك!" : "مساء الخير!";
  const meta = session?.user.user_metadata as { full_name?: string } | undefined;
  const who = (meta?.full_name || "").split(" ")[0] || profile.name || "صديق جمّول";
  const next = stories.find((s) => !p.has(`story:${s.slug}`)) ?? stories[0];
  const recent = readRecent();
  const href = appHref(recent?.href ?? `/stories/${next.slug}`);
  const list = stories.filter((s) => s.slug !== next.slug).slice(0, 3);

  return (
    <div className="k-screen k-home">
      <header className="k-htop">
        <Link href="/app/me" className="who" aria-label="ملفّي">
          <span className="ring"><Avatar id={profile.buddy} size={52} /></span>
          <span className="hello">
            <b>{hi}</b>
            <small>{who}</small>
          </span>
        </Link>
        <TopActions />
      </header>

      <Link href={href} className="k-banner">
        <span className="tx">
          <strong>{recent ? "أكمل قصتك" : "اقرأ مع أسرتك"}</strong>
          <em>{recent?.title ?? next.title}</em>
          <span className="btn">{recent ? "تابع" : "ابدأ القراءة"}</span>
        </span>
        <Image className="fam" src="/assets/illustrations/family.webp" alt="" width={900} height={675} sizes="320px" priority />
      </Link>

      <nav className="k-doors2" aria-label="الأقسام">
        {cats.map((c) => (
          <Link key={c.tab} href={`/app/library?tab=${c.tab}`} style={{ ["--a" as string]: c.a, ["--b" as string]: c.b }}>
            <i className="blob" aria-hidden />
            <b>{c.label}</b>
            <span className="ic"><KI id={c.icon} size={52} /></span>
          </Link>
        ))}
      </nav>

      <div className="k-sech">
        <h2>الأكثر قراءةً هذا الأسبوع</h2>
        <Link href="/app/library?tab=stories">عرض الكل</Link>
      </div>
      <ul className="k-rows">
        {list.map((s, i) => (
          <li key={s.slug}>
            <Link href={appHref(`/stories/${s.slug}`)}>
              <span className="th">
                {s.cover.image ? <Image src={s.cover.image.src} alt="" fill sizes="72px" /> : <><i style={{ background: `linear-gradient(${s.cover.sky}, ${s.cover.ground})` }} /><Image className="ch" src={characterImages[s.hero].src} alt="" fill sizes="72px" /></>}
              </span>
              <span className="tt">
                <strong>{s.title}</strong>
                <small>مناسبة لعمر {s.age.replace("-", " – ")} سنوات</small>
              </span>
              <span className={`tag${i === 1 ? " pr" : ""}`}>{i === 1 ? "جديد" : "مجانًا"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
