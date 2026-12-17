"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { characterImages } from "@/lib/brand-assets";
import { appHref } from "@/lib/app-href";
import { useProgress } from "@/lib/progress";
import { useSession } from "@/lib/app-auth";
import { stories } from "@/data/stories";
import { KI, type KIconId } from "./KIcons";
import { Avatar, PlayTri } from "./parts";
import { TopActions } from "./TopActions";
import { buddyInfo, readRecent, useProfile } from "./state";

/** Progress-id prefixes that count for each stop of the daily trip. */
const STOPS: { key: string; label: string; icon: KIconId; tint: string; prefixes: string[]; href: (nextStory: string) => string }[] = [
  { key: "story", label: "اقرأ قصة", icon: "book", tint: "#ff8a5c", prefixes: ["story:"], href: (s) => `/app/stories/${s}` },
  { key: "game", label: "العب لعبة", icon: "game", tint: "#4aa8ff", prefixes: ["mathtug:", "challenge:"], href: () => "/app/library?tab=games" },
  { key: "values", label: "حديقة القيم", icon: "tree", tint: "#46c27a", prefixes: ["value:"], href: () => "/app/library?tab=values" },
  { key: "learn", label: "حروف وأرقام", icon: "letters", tint: "#b07cff", prefixes: ["harf:", "adad:", "learn:"], href: () => "/app/library?tab=learn" },
  { key: "art", label: "ارسم وكوّن", icon: "palette", tint: "#ffb21f", prefixes: ["art:"], href: () => "/app/library?tab=art" },
];

const DAILY_KEY = "jamool.app.daily.v1";
const today = () => new Date().toLocaleDateString("en-CA");

/** Remembers which activities were already done when today began, so only new ones count. */
function useDailyBase(ids: string[]) {
  const [base, setBase] = useState<string[] | null>(null);
  useEffect(() => {
    let rec: { date: string; base: string[] } | null = null;
    try {
      rec = JSON.parse(window.localStorage.getItem(DAILY_KEY) || "null");
    } catch {
      rec = null;
    }
    if (!rec || rec.date !== today()) {
      rec = { date: today(), base: ids };
      try {
        window.localStorage.setItem(DAILY_KEY, JSON.stringify(rec));
      } catch {
        /* private mode: the journey simply restarts each visit */
      }
    }
    setBase(rec.base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return base;
}

/** Today's path: five stops through the platform, one big step at a time. */
function DailyJourney({ nextStory }: { nextStory: string }) {
  const p = useProgress();
  const buddy = useProfile().profile.buddy;
  const peek = characterImages[buddy];
  const base = useDailyBase(p.ids);
  const seen = new Set(base ?? p.ids);
  const done = STOPS.map((s) => p.ids.some((id) => !seen.has(id) && s.prefixes.some((x) => id.startsWith(x))));
  const count = done.filter(Boolean).length;
  const cur = done.indexOf(false);
  const all = cur === -1;

  const W = 360;
  const rowH = 124;
  const top = 100;
  const xs = [W * 0.5 + 62, W * 0.5 - 40, W * 0.5 + 54, W * 0.5 - 56, W * 0.5 + 30];
  const pts = xs.map((x, i) => [x, top + i * rowH] as const);
  const chest: readonly [number, number] = [W / 2, top + STOPS.length * rowH - 6];
  const all6 = [...pts, chest];
  const d = all6.reduce((acc, [x, y], i) => {
    if (i === 0) return `M ${x} ${y}`;
    const [px, py] = all6[i - 1];
    const my = (py + y) / 2;
    return `${acc} C ${px} ${my}, ${x} ${my}, ${x} ${y}`;
  }, "");
  const H = chest[1] + 90;
  const upto = all ? 5 : cur;

  return (
    <section className="k-trip" aria-label="رحلتك اليومية">
      <div className="banner">
        <div>
          <small>رحلتك اليومية</small>
          <h2>{all ? "أنجزت رحلة اليوم!" : "خمس محطات في جمّول"}</h2>
        </div>
        <span className="cnt"><b>{count}</b>/{STOPS.length}</span>
        <i className="bar" aria-hidden><u style={{ width: `${(count / STOPS.length) * 100}%` }} /></i>
      </div>

      <div className="road" style={{ height: H, maxWidth: W }}>
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden>
          <path d={d} className="rail" />
          <path d={d} className="rail on" pathLength={5} style={{ strokeDasharray: `${upto} 6` }} />
        </svg>

        {STOPS.map((s, i) => {
          const isDone = done[i];
          const isNow = i === cur;
          const [x, y] = pts[i];
          return (
            <Link
              key={s.key}
              href={appHref(s.href(nextStory))}
              className={`node${isDone ? " done" : ""}${isNow ? " now" : ""}`}
              style={{ left: `${(x / W) * 100}%`, top: y, ["--t" as string]: s.tint }}
            >
              {isNow && <span className="tip">ابدأ</span>}
              <span className="orb">
                {isDone ? (
                  <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m5 12.5 4.5 4.5L19 7" /></svg>
                ) : (
                  <KI id={s.icon} size={isNow ? 54 : 44} />
                )}
              </span>
              <span className="lbl">{s.label}</span>
              {isNow && (
                <Image className={`peek ${x > W / 2 ? "l" : "r"}`} src={peek.src} alt="" width={peek.width} height={peek.height} sizes="80px" />
              )}
            </Link>
          );
        })}

        <div className={`prize${all ? " open" : ""}`} style={{ left: "50%", top: chest[1] }}>
          <span className="orb"><KI id="gift" size={52} /></span>
          <span className="lbl">{all ? "كنزك اليوم!" : "كنز اليوم"}</span>
        </div>
      </div>
    </section>
  );
}

/** One calm screen: who is here, what to continue, and today's path. */
export function HomeView() {
  const { profile } = useProfile();
  const session = useSession();
  const p = useProgress();
  const h = new Date().getHours();
  const hi = h < 12 ? "صباح الخير" : h < 18 ? "مرحبًا" : "مساء الخير";
  const meta = session?.user.user_metadata as { full_name?: string } | undefined;
  const who = (meta?.full_name || "").split(" ")[0] || profile.name || "أهلًا بك";
  const next = stories.find((s) => !p.has(`story:${s.slug}`)) ?? stories[0];
  const recent = readRecent();
  const href = appHref(recent?.href ?? `/stories/${next.slug}`);
  const cover = next.cover;

  return (
    <div className="k-screen k-home">
      <header className="k-htop">
        <Link href="/app/me" className="who" aria-label="ملفّي">
          <span className="ring"><Avatar id={profile.buddy} size={52} /></span>
          <span className="hello">
            <small>{hi}</small>
            <b>{who}</b>
          </span>
        </Link>
        <TopActions />
      </header>

      <Link href={href} className="k-cont">
        <span className="pic" style={{ background: `linear-gradient(${cover.sky}, ${cover.ground})` }}>
          {cover.image ? <Image src={cover.image.src} alt="" fill sizes="120px" /> : null}
        </span>
        <span className="tt">
          <small>{recent ? "أكمل من حيث توقّفت" : "مغامرة اليوم"}</small>
          <strong>{recent?.title ?? next.title}</strong>
        </span>
        <span className="pl"><PlayTri size={22} color="#1f2a5c" /></span>
      </Link>

      <DailyJourney nextStory={next.slug} />
    </div>
  );
}
