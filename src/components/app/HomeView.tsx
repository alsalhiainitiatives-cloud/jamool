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
import { Bush, HomeScene, Tree, todOf } from "./HomeScene";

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

/** "Start your daily trip": a winding road of five stops through the whole platform. */
function DailyJourney({ nextStory }: { nextStory: string }) {
  const p = useProgress();
  const base = useDailyBase(p.ids);
  const seen = new Set(base ?? p.ids);
  const done = STOPS.map((s) => p.ids.some((id) => !seen.has(id) && s.prefixes.some((x) => id.startsWith(x))));
  const count = done.filter(Boolean).length;
  const cur = done.indexOf(false); // the stop to do now (-1 = all done)
  const all = cur === -1;

  // zig-zag road: x% of each node, evenly spaced rows
  const xs = [74, 28, 72, 30, 70];
  const rowH = 104;
  const H = STOPS.length * rowH + 140;
  const pts = xs.map((x, i) => [x, 76 + i * rowH] as const);
  const d = pts.reduce((acc, [x, y], i) => {
    if (i === 0) return `M ${x} ${y}`;
    const [px, py] = pts[i - 1];
    const my = (py + y) / 2;
    return `${acc} C ${px} ${my}, ${x} ${my}, ${x} ${y}`;
  }, "");
  const total = 4 * 135;

  return (
    <section className="k-trip" aria-label="رحلتك اليومية">
      <div className="head">
        <div>
          <h2>{all ? "أنجزت رحلتك اليوم!" : "ابدأ رحلتك اليومية"}</h2>
          <p>{all ? "عُد غدًا لرحلة جديدة" : `${count} من ${STOPS.length} محطات`}</p>
        </div>
        <div className="meter" aria-hidden>
          {STOPS.map((s, i) => (
            <i key={s.key} className={done[i] ? "on" : ""} />
          ))}
        </div>
      </div>

      <div className="road" style={{ height: H }}>
        <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden>
          <path d={d} className="bed" vectorEffect="non-scaling-stroke" />
          <path d={d} className="dash" vectorEffect="non-scaling-stroke" />
          <path d={d} className="fill" vectorEffect="non-scaling-stroke" pathLength={total} style={{ strokeDasharray: total, strokeDashoffset: total * (1 - Math.max(0, cur === -1 ? STOPS.length - 1 : cur) / (STOPS.length - 1)) }} />
        </svg>

                <svg className="side l" width="70" height="110" viewBox="-30 -100 60 110" aria-hidden><Tree x={0} y={0} a="#ff9d6c" b="#ffc58a" /></svg>
        <svg className="side r" width="60" height="100" viewBox="-30 -100 60 110" aria-hidden><Tree x={0} y={0} s={0.9} a="#ffd36a" b="#ffe9a0" flip /></svg>
        <svg className="side b1" width="46" height="34" viewBox="-24 -30 48 34" aria-hidden><Bush x={0} y={0} /></svg>
        {STOPS.map((s, i) => {
          const isDone = done[i];
          const isNow = i === cur;
          const [x, y] = pts[i];
          return (
            <Link
              key={s.key}
              href={appHref(s.href(nextStory))}
              className={`stop${isDone ? " done" : ""}${isNow ? " now" : ""}`}
              style={{ left: `${x}%`, top: y, ["--t" as string]: s.tint }}
            >
              <span className="orb">
                <KI id={s.icon} size={isNow ? 50 : 42} />
                {isDone && (
                  <span className="tick" aria-hidden>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7" /></svg>
                  </span>
                )}
              </span>
              <span className="lbl">{s.label}</span>
              {isNow && <span className="go">هيا!</span>}
            </Link>
          );
        })}

        <div className={`chest${all ? " open" : ""}`} style={{ top: 76 + STOPS.length * rowH - 30 }} aria-label={all ? "حصلت على الكنز" : "كنز اليوم"}>
          <KI id="gift" size={64} />
          <span>{all ? "كنزك اليوم!" : "الكنز ينتظرك"}</span>
        </div>
      </div>
    </section>
  );
}

/** One calm screen: a greeting, today's adventure, the daily trip, four doors. */
export function HomeView() {
  const { profile } = useProfile();
  const session = useSession();
  const p = useProgress();
  const b = buddyInfo[profile.buddy];
  const img = characterImages[profile.buddy];
  const h = new Date().getHours();
  const hi = h < 12 ? "صباح الخير" : h < 18 ? "مرحبًا" : "مساء الخير";
  const meta = session?.user.user_metadata as { full_name?: string } | undefined;
  const who = (meta?.full_name || "").split(" ")[0] || profile.name || "أهلًا بك";
  const next = stories.find((s) => !p.has(`story:${s.slug}`)) ?? stories[0];
  const recent = readRecent();
  const href = appHref(recent?.href ?? `/stories/${next.slug}`);
  const [tod, setTod] = useState<"day" | "dusk" | "night">("day");
  useEffect(() => setTod(todOf(new Date().getHours())), []);

  return (
    <div className={`k-screen k-home ${tod}`}>
      <HomeScene tod={tod} />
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

      <section className="k-friend">
        <div className="bubble"><b>{who}</b>{tod === "night" ? "ليلة هادئة! قصة قبل النوم؟" : "هيا نلعب ونتعلّم اليوم!"}</div>
        <Image className="buddy" src={img.src} alt="" width={img.width} height={img.height} priority sizes="240px" />
        <i className="b1" /><i className="b2" />
      </section>

      <Link href={href} className="k-today" style={{ ["--k-glow" as string]: b.deep }}>
        <span className="pl"><PlayTri size={24} color="#1f2a5c" /></span>
        <span className="tt">
          <small>{recent ? "أكمل من حيث توقّفت" : "مغامرة اليوم"}</small>
          <strong>{recent?.title ?? next.title}</strong>
        </span>
        <KI id="star" size={40} />
      </Link>

      <DailyJourney nextStory={next.slug} />

    </div>
  );
}
