"use client";

import Image from "next/image";
import Link from "next/link";
import { characterImages } from "@/lib/brand-assets";
import { appHref } from "@/lib/app-href";
import { useProgress } from "@/lib/progress";
import { stories } from "@/data/stories";
import { KI, type KIconId } from "./KIcons";
import { Avatar, PlayTri, digits } from "./parts";
import { buddyInfo, readRecent, useProfile } from "./state";

const quick: { tab: string; label: string; icon: KIconId }[] = [
  { tab: "stories", label: "قصص", icon: "book" },
  { tab: "games", label: "ألعاب", icon: "game" },
  { tab: "art", label: "رسم", icon: "palette" },
  { tab: "learn", label: "حروف", icon: "letters" },
];

/** One calm screen: a greeting, one big invitation to play, four doors. */
export function HomeView() {
  const { profile } = useProfile();
  const p = useProgress();
  if (!profile) return null;
  const b = buddyInfo[profile.buddy];
  const img = characterImages[profile.buddy];
  const h = new Date().getHours();
  const hi = h < 12 ? "صباح الخير" : h < 18 ? "مرحبًا" : "مساء الخير";
  const next = stories.find((s) => !p.has(`story:${s.slug}`)) ?? stories[0];
  const recent = readRecent();
  const href = appHref(recent?.href ?? `/stories/${next.slug}`);

  return (
    <div className="k-screen k-home">
      <header className="k-htop">
        <Link href="/app/me" className="who" aria-label="ملفّي">
          <Avatar id={profile.buddy} size={54} />
          <span>
            <small>{hi}</small>
            <b>{profile.name || b.name}</b>
          </span>
        </Link>
        <Link href="/app/me" className="k-pill k-stars" aria-label={`نجومي: ${p.stars}`}>
          <KI id="star" size={30} />
          {digits(p.stars)}
        </Link>
      </header>

      <Link href={href} className="k-big" style={{ ["--k-glow" as string]: b.deep }}>
        <div className="k-stars-bg" aria-hidden />
        <div className="tx">
          <small>{recent ? "أكمل من حيث توقّفت" : "مغامرة اليوم"}</small>
          <strong>{recent?.title ?? next.title}</strong>
          <span className="go">
            <PlayTri size={22} color="#1f2a5c" />
            ابدأ
          </span>
        </div>
        <Image className="buddy" src={img.src} alt="" width={img.width} height={img.height} priority sizes="220px" />
      </Link>

      <nav className="k-quick" aria-label="أقسام سريعة">
        {quick.map((q) => (
          <Link key={q.tab} href={`/app/library?tab=${q.tab}`}>
            <span className="tile"><KI id={q.icon} size={50} /></span>
            {q.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
