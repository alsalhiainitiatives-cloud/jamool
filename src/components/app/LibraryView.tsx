"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { characterImages, type CharacterId } from "@/lib/brand-assets";
import { appHref } from "@/lib/app-href";
import { games, gameHref } from "@/data/games";
import { library, filters, type LibraryFilter, type LibraryItem } from "@/data/jamool-library";
import { sections, type Section } from "@/data/sections";
import { valueLessons } from "@/data/values";
import { worlds as platformWorlds } from "@/data/worlds";
import { KI, type KIconId } from "./KIcons";
import { Chevron } from "./parts";

/**
 * "Library" shows every section of the platform as its own tab, so a child is
 * one tap from what they want. Cards open the platform's own pages, served
 * inside the app.
 */
type Card = { title: string; tag?: string; href: string; icon: KIconId; from: string; to: string; img?: string; hero?: CharacterId };

const sectionIcon: Record<string, KIconId> = { stories: "book", learn: "letters", surahs: "quran", games: "game", art: "palette", ai: "robot", values: "tree", competitions: "trophy" };
const sectionColor: Record<string, string> = { stories: "#F5A63A", learn: "#8D6BE8", surahs: "#8D6BE8", games: "#F0563A", art: "#1E9E96", ai: "#2F7BEA", values: "#5DAA3A", competitions: "#E3A10D" };
const kindIcon: Record<LibraryItem["kind"], KIconId> = { story: "book", video: "popcorn", audio: "headphones", photos: "photos" };
const filterIcon: Record<LibraryFilter, KIconId> = { all: "heart", story: "book", video: "popcorn", audio: "headphones", photos: "photos" };
const palette: Record<CharacterId, [string, string]> = {
  jamool: ["#FFD58A", "#F5A63A"], thaloob: ["#FFC7B5", "#F0563A"], zizou: ["#C6DCFF", "#2F7BEA"], noor: ["#D9CCFF", "#8D6BE8"], maha: ["#BFEDE3", "#1E9E96"],
};
const noorIcon: Record<string, KIconId> = { "/noor/tardeed": "quran", "/noor/tasmee": "headphones", "/noor/letters": "letters", "/noor/numbers": "star" };

const libCard = (it: LibraryItem): Card => ({
  title: it.title, tag: it.badge, href: it.href, icon: kindIcon[it.kind],
  from: "from" in it.thumb ? it.thumb.from : palette[it.hero][0], to: "to" in it.thumb ? it.thumb.to : palette[it.hero][1],
  img: "src" in it.thumb ? it.thumb.src : undefined, hero: "src" in it.thumb ? undefined : it.hero,
});

function cardsFor(id: string, kind: LibraryFilter): Card[] {
  switch (id) {
    case "stories":
      return library.filter((it) => kind === "all" || it.kind === kind).map(libCard);
    case "learn":
      return [
        { title: "الحروف", tag: "تعلّم", href: "/noor/letters", icon: "letters", from: "#E4D9FF", to: "#8D6BE8", hero: "jamool" },
        { title: "الأرقام", tag: "تعلّم", href: "/noor/numbers", icon: "star", from: "#FFE7A3", to: "#F5A63A", hero: "jamool" },
        { title: "أنشطة وتدريبات", tag: "العب", href: "/learn", icon: "game", from: "#C6DCFF", to: "#2F7BEA", hero: "zizou" },
      ];
    case "surahs":
      return (platformWorlds.find((w) => w.hero === "noor")?.items ?? []).map((it) => ({ title: it.title, tag: it.tag, href: it.href, icon: noorIcon[it.href] ?? "quran", from: "#D9CCFF", to: "#8D6BE8", hero: "noor" as CharacterId }));
    case "games":
      return games.map((g) => ({ title: g.title, tag: g.status === "ready" ? g.ages : "قريبًا", href: g.status === "ready" ? gameHref(g) : "/games", icon: "game" as KIconId, from: "#FFC7B5", to: "#F0563A", img: g.cover, hero: g.cover ? undefined : ("thaloob" as CharacterId) }));
    case "art":
      return [
        { title: "الرسم الحر", tag: "ارسم", href: "/art/draw", icon: "palette", from: "#BFEDE3", to: "#1E9E96", hero: "maha" },
        { title: "التلوين", tag: "لوّن", href: "/art/color", icon: "palette", from: "#FFE0D6", to: "#F0563A", hero: "maha" },
        { title: "الاستوديو", tag: "ابتكر", href: "/art/studio", icon: "photos", from: "#FFE7A3", to: "#F5A63A", hero: "maha" },
      ];
    case "ai":
      return [
        { title: "أنشئ قصتك مع زيزو", tag: "ذكاء اصطناعي", href: "/ai", icon: "robot", from: "#C6DCFF", to: "#2F7BEA", hero: "zizou" },
        { title: "مكتبة قصص زيزو", tag: "قصص المجتمع", href: "/ai/library", icon: "book", from: "#D9CCFF", to: "#8D6BE8", hero: "zizou" },
      ];
    case "values":
      return valueLessons.map((v) => ({ title: v.name, tag: "قيمة", href: `/values/${v.id}`, icon: "tree" as KIconId, from: "#E2F3D3", to: v.petal, hero: "noor" as CharacterId }));
    case "competitions":
      return [
        { title: "مسابقات المعلومات", tag: "اختبر نفسك", href: "/competitions", icon: "trophy", from: "#FFE7A3", to: "#E3A10D", hero: "thaloob" },
        { title: "مسابقة الإبداع", tag: "شارك", href: "/competitions/creative", icon: "palette", from: "#FFC7B5", to: "#F0563A", hero: "maha" },
      ];
    default:
      return [];
  }
}

export function LibraryView() {
  const q = useSearchParams().get("tab");
  const [tab, setTab] = useState<string>(sections.some((s) => s.id === q) ? (q as string) : "stories");
  const [kind, setKind] = useState<LibraryFilter>("all");
  const strip = useRef<HTMLDivElement>(null);
  const sec: Section = sections.find((s) => s.id === tab)!;
  const color = sectionColor[tab] ?? "#F5A63A";
  const cards = cardsFor(tab, kind);
  const mascot = characterImages[sec.guide];

  useEffect(() => {
    strip.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [tab]);

  return (
    <div className="k-screen k-lib">
      <header className="k-libhead">
        <div className="k-stars-bg" aria-hidden />
        <h1>المكتبة</h1>
        <p>اختر قسمًا وابدأ</p>
      </header>

      <div className="k-sectabs" role="tablist" aria-label="أقسام المنصة" ref={strip}>
        {sections.map((s) => (
          <button key={s.id} role="tab" aria-selected={tab === s.id} onClick={() => { setTab(s.id); setKind("all"); }} style={{ ["--c" as string]: sectionColor[s.id] }}>
            <KI id={sectionIcon[s.id]} on={tab === s.id} size={46} anim={tab === s.id} />
            <span>{s.name}</span>
          </button>
        ))}
      </div>

      <section className="k-secintro" style={{ ["--c" as string]: color }}>
        <div>
          <h2>{sec.name}</h2>
          <p>{sec.tagline}</p>
          <Link href={appHref(sec.href)} className="k-open">
            افتح القسم
            <Chevron size={16} />
          </Link>
        </div>
        <Image src={mascot.src} alt="" width={mascot.width} height={mascot.height} sizes="120px" />
      </section>

      {tab === "stories" ? (
        <div className="k-cats" role="tablist" aria-label="نوع المحتوى">
          {filters.map((f) => (
            <button key={f.id} className="k-cat" role="tab" aria-selected={kind === f.id} onClick={() => setKind(f.id)}>
              <KI id={filterIcon[f.id]} on={kind === f.id} size={42} />
              {f.label}
            </button>
          ))}
        </div>
      ) : null}

      <div className="k-cards">
        {cards.map((c, i) => (
          <Link key={c.title + i} href={appHref(c.href)} className="k-card">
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
    </div>
  );
}
