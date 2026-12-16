"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { characterImages, type CharacterId } from "@/lib/brand-assets";
import { games, gameHref } from "@/data/games";
import { library, type LibraryItem } from "@/data/jamool-library";
import { sectionById } from "@/data/sections";
import { valueLessons } from "@/data/values";
import { worlds as platformWorlds } from "@/data/worlds";
import { KI, type KIconId } from "./KIcons";
import { Chevron } from "./parts";

/**
 * "Library" is the door to the whole platform. Its tabs are the platform's
 * five character worlds; each shows that world's sections and content, and
 * every card opens the real platform page, so nothing differs between the
 * website and the app.
 */
type Card = { title: string; tag?: string; href: string; icon: KIconId; from: string; to: string; img?: string; hero?: CharacterId };
type Sec = { id: keyof typeof sectionById; icon: KIconId };
type World = { id: CharacterId; label: string; color: string; deep: string; sections: Sec[]; cards: Card[]; cardsTitle: string };

const kindIcon: Record<LibraryItem["kind"], KIconId> = { story: "book", video: "popcorn", audio: "headphones", photos: "photos" };
const palette: Record<CharacterId, [string, string]> = {
  jamool: ["#FFD58A", "#F5A63A"], thaloob: ["#FFC7B5", "#F0563A"], zizou: ["#C6DCFF", "#2F7BEA"], noor: ["#D9CCFF", "#8D6BE8"], maha: ["#BFEDE3", "#1E9E96"],
};
const noorIcon: Record<string, KIconId> = { "/noor/tardeed": "quran", "/noor/tasmee": "headphones", "/noor/letters": "letters", "/noor/numbers": "star" };

const worldData: World[] = [
  {
    id: "jamool", label: "جمّول", color: "#F5A63A", deep: "#B8650E", cardsTitle: "حكايات وفيديو",
    sections: [{ id: "stories", icon: "book" }, { id: "learn", icon: "letters" }],
    cards: library.map((it) => ({
      title: it.title, tag: it.badge, href: it.href, icon: kindIcon[it.kind], from: "from" in it.thumb ? it.thumb.from : palette[it.hero][0], to: "to" in it.thumb ? it.thumb.to : palette[it.hero][1],
      img: "src" in it.thumb ? it.thumb.src : undefined, hero: "src" in it.thumb ? undefined : it.hero,
    })),
  },
  {
    id: "thaloob", label: "ثعلوب", color: "#F0563A", deep: "#A8301A", cardsTitle: "الألعاب",
    sections: [{ id: "games", icon: "game" }, { id: "competitions", icon: "trophy" }],
    cards: games.map((g) => ({ title: g.title, tag: g.status === "ready" ? g.ages : "قريبًا", href: g.status === "ready" ? gameHref(g) : "/games", icon: "game", from: "#FFC7B5", to: "#F0563A", img: g.cover, hero: g.cover ? undefined : "thaloob" })),
  },
  {
    id: "zizou", label: "زيزو", color: "#2F7BEA", deep: "#1A4FA6", cardsTitle: "قصتك بطلها أنت",
    sections: [{ id: "ai", icon: "robot" }],
    cards: [
      { title: "استوديو زيزو", tag: "أنشئ قصة", href: "/ai", icon: "robot", from: "#C6DCFF", to: "#2F7BEA", hero: "zizou" },
      { title: "مكتبة القصص", tag: "قصص المجتمع", href: "/ai/library", icon: "book", from: "#D9CCFF", to: "#8D6BE8", hero: "zizou" },
    ],
  },
  {
    id: "noor", label: "نور", color: "#8D6BE8", deep: "#5A3BB8", cardsTitle: "مجرّات نور",
    sections: [{ id: "surahs", icon: "quran" }, { id: "learn", icon: "letters" }],
    cards: (platformWorlds.find((w) => w.hero === "noor")?.items ?? []).map((it) => ({ title: it.title, tag: it.tag, href: it.href, icon: noorIcon[it.href] ?? "quran", from: "#D9CCFF", to: "#8D6BE8", hero: "noor" })),
  },
  {
    id: "maha", label: "مها", color: "#1E9E96", deep: "#0F6A64", cardsTitle: "ألوان وقيم",
    sections: [{ id: "art", icon: "palette" }, { id: "values", icon: "tree" }],
    cards: [
      { title: "الرسم الحر", tag: "فن", href: "/art/draw", icon: "palette", from: "#BFEDE3", to: "#1E9E96", hero: "maha" },
      { title: "التلوين", tag: "فن", href: "/art/color", icon: "palette", from: "#FFE0D6", to: "#F0563A", hero: "maha" },
      { title: "الاستوديو", tag: "فن", href: "/art/studio", icon: "palette", from: "#FFE7A3", to: "#F5A63A", hero: "maha" },
      ...valueLessons.map((v) => ({ title: v.name, tag: "قيمة", href: `/values/${v.id}`, icon: "tree" as KIconId, from: "#E2F3D3", to: v.petal, hero: "noor" as CharacterId })),
    ],
  },
];

export function LibraryView() {
  const q = useSearchParams().get("world");
  const [world, setWorld] = useState<CharacterId>(worldData.some((w) => w.id === q) ? (q as CharacterId) : "jamool");
  const w = worldData.find((x) => x.id === world)!;
  const mascot = characterImages[w.id];

  return (
    <div className="k-screen">
      <header className="k-head" style={{ ["--k-glow" as string]: w.color, minHeight: 176 }}>
        <div className="k-stars-bg" aria-hidden />
        <div className="ic">
          <span className="badge"><KI id="book" size={44} /></span>
          <h1>المكتبة</h1>
        </div>
        <p>كل عوالم جمّول وأقسامها في مكان واحد</p>
        <Image className="mascot" src={mascot.src} alt="" width={mascot.width} height={mascot.height} sizes="140px" />
      </header>

      <div className="k-worldtabs" role="tablist" aria-label="عوالم الشخصيات">
        {worldData.map((x) => (
          <button key={x.id} role="tab" aria-selected={world === x.id} onClick={() => setWorld(x.id)} style={{ ["--c" as string]: x.color }}>
            <span className="face">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={characterImages[x.id].src} alt="" width={characterImages[x.id].width} height={characterImages[x.id].height} />
            </span>
            {x.label}
          </button>
        ))}
      </div>

      <section className="k-sec" style={{ paddingTop: 18 }} aria-label="الأقسام">
        <h2 className="k-h">الأقسام</h2>
        <div className="k-list">
          {w.sections.map((s) => {
            const sec = sectionById[s.id];
            return (
              <Link key={s.id + w.id} href={sec.href} className="k-secrow" style={{ ["--c" as string]: w.color }}>
                <span className="ic"><KI id={s.icon} size={46} /></span>
                <span className="tx">
                  {sec.name}
                  <small>{sec.tagline}</small>
                </span>
                <span className="go"><Chevron size={18} /></span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="k-sec" aria-label={w.cardsTitle}>
        <h2 className="k-h">{w.cardsTitle}</h2>
        <div className="k-cards" style={{ padding: "14px 0 0" }}>
          {w.cards.map((c, i) => (
            <Link key={c.title + i} href={c.href} className={`k-card ${i === 0 && w.cards.length > 3 && w.id === "jamool" ? "feature" : ""}`}>
              <div className="pic" style={{ ["--f" as string]: c.from, ["--t" as string]: c.to }}>
                {c.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="cover" src={c.img} alt="" loading="lazy" />
                ) : c.hero ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="hero" src={characterImages[c.hero].src} alt="" loading="lazy" />
                ) : null}
                <span className="kind"><KI id={c.icon} size={30} /></span>
                {c.tag ? <span className="badge">{c.tag}</span> : null}
              </div>
              <div className="cap">{c.title}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
