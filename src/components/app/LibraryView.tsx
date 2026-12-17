"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { characterImages, type CharacterId } from "@/lib/brand-assets";
import { appHref } from "@/lib/app-href";
import { games, gameCategories, gameHref, type GameCategory } from "@/data/games";
import { library, filters, type LibraryFilter, type LibraryItem } from "@/data/jamool-library";
import { letters, numbers, letterArt, artSrc } from "@/data/letters";
import { sections } from "@/data/sections";
import { valueLessons } from "@/data/values";
import { KI, type KIconId } from "./KIcons";
import { TopActions } from "./TopActions";
import { Avatar } from "./parts";
import { useProfile } from "./state";
import { useProgress } from "@/lib/progress";

/**
 * "Library": every section of the platform is a tab; each section has its own
 * icon row of sub-areas, and every sub-area shows its content right here, so a
 * child reaches what they want in two taps. The section title and its
 * character stay; everything below uses the app's ink icons.
 */
type Card = { title: string; soon?: boolean; tag?: string; href: string; icon: KIconId; from: string; to: string; img?: string; hero?: CharacterId };
type Tile = { label: string; big: string; img?: string; href: string; pid?: string };
type IconCard = { title: string; sub: string; icon: KIconId; href: string };
type View = { kind: "arcade"; cards: Card[] } | { kind: "media"; cards: Card[] } | { kind: "icons"; items: IconCard[] } | { kind: "tiles"; tiles: Tile[] };
type Sub = { id: string; label: string; icon: KIconId; view: View };

const sectionIcon: Record<string, KIconId> = { stories: "book", learn: "letters", surahs: "quran", games: "game", art: "palette", ai: "robot", values: "tree", competitions: "trophy" };
const sectionColor: Record<string, string> = { stories: "#F5A63A", learn: "#8D6BE8", surahs: "#1E9E96", games: "#F0563A", art: "#E2709E", ai: "#2F7BEA", values: "#5DAA3A", competitions: "#E3A10D" };
const kindIcon: Record<LibraryItem["kind"], KIconId> = { story: "book", video: "popcorn", audio: "headphones", photos: "photos" };
const filterIcon: Record<LibraryFilter, KIconId> = { all: "heart", story: "book", video: "popcorn", audio: "headphones", photos: "photos" };
const palette: Record<CharacterId, [string, string]> = {
  jamool: ["#FFD58A", "#F5A63A"], thaloob: ["#FFC7B5", "#F0563A"], zizou: ["#C6DCFF", "#2F7BEA"], noor: ["#D9CCFF", "#8D6BE8"], maha: ["#BFEDE3", "#1E9E96"],
};
const gameIcon: Record<GameCategory, KIconId> = { educational: "letters", intelligence: "bulb", multiplayer: "friends", interactive: "game", puzzles: "puzzle", adventure: "compass" };
const valueIcon: Record<string, KIconId> = { honesty: "shield", cooperation: "puzzle", respect: "smile", generosity: "gift" };

const libCard = (it: LibraryItem): Card => ({
  title: it.title, tag: it.badge, href: it.href, icon: kindIcon[it.kind],
  from: "from" in it.thumb ? it.thumb.from : palette[it.hero][0], to: "to" in it.thumb ? it.thumb.to : palette[it.hero][1],
  img: "src" in it.thumb ? it.thumb.src : undefined, hero: "src" in it.thumb ? undefined : it.hero,
});
const gameCard = (g: (typeof games)[number]): Card => ({
  title: g.title, soon: g.status !== "ready", tag: g.status === "ready" ? g.ages : "قريبًا", href: g.status === "ready" ? gameHref(g) : "/games", icon: "game",
  from: "#FFC7B5", to: "#F0563A", img: g.cover, hero: g.cover ? undefined : "thaloob",
});
const one = (title: string, sub: string, icon: KIconId, href: string): View => ({ kind: "icons", items: [{ title, sub, icon, href }] });

const subsFor = (id: string): Sub[] => {
  switch (id) {
    case "stories":
      return filters.map((f) => ({ id: f.id, label: f.label, icon: filterIcon[f.id], view: { kind: "media", cards: library.filter((it) => f.id === "all" || it.kind === f.id).map(libCard) } }));
    case "learn":
      return [
        { id: "letters", label: "الحروف", icon: "letters", view: { kind: "tiles", tiles: letters.map((l, i) => ({ label: l.name, big: l.char, img: letterArt(l), href: `/noor/letters/${i + 1}`, pid: `harf:${i + 1}` })) } },
        { id: "numbers", label: "الأرقام", icon: "numbers", view: { kind: "tiles", tiles: numbers.map((n) => ({ label: n.name, big: n.indic, img: artSrc(n.art), href: `/noor/numbers/${n.value}`, pid: `adad:${n.value}` })) } },
        { id: "play", label: "أنشطة", icon: "game", view: one("أنشطة وتدريبات", "العب وتعلّم", "game", "/learn") },
      ];
    case "surahs":
      return [
        { id: "modes", label: "قصار السور", icon: "quran", view: { kind: "icons", items: [
          { title: "ترديد الآيات", sub: "استمع وردّد", icon: "quran", href: "/noor/tardeed" },
          { title: "تسميع الآيات", sub: "سمّع ما حفظت", icon: "mic", href: "/noor/tasmee" },
        ] } },
      ];
    case "games":
      return [
        { id: "all", label: "الكل", icon: "star", view: { kind: "arcade", cards: games.map(gameCard) } },
        ...gameCategories.map((c): Sub => ({ id: c.value, label: c.label.replace("الألعاب ", "").replace("ألعاب ", ""), icon: gameIcon[c.value], view: { kind: "arcade", cards: games.filter((g) => g.categories.includes(c.value)).map(gameCard) } })),
      ];
    case "art":
      return [
        { id: "draw", label: "الرسم الحر", icon: "brush", view: one("الرسم الحر", "لوحة بيضاء وفرشاة", "brush", "/art/draw") },
        { id: "color", label: "التلوين", icon: "palette", view: one("التلوين", "اختر صفحة ولوّنها", "palette", "/art/color") },
        { id: "studio", label: "الاستوديو", icon: "easel", view: one("الاستوديو", "ابتكر لوحتك", "easel", "/art/studio") },
      ];
    case "ai":
      return [
        { id: "create", label: "أنشئ قصتك", icon: "wand", view: one("أنشئ قصتك مع زيزو", "قصة بطلها أنت", "wand", "/ai") },
        { id: "lib", label: "مكتبة قصص زيزو", icon: "book", view: one("مكتبة قصص زيزو", "قصص المجتمع", "book", "/ai/library") },
      ];
    case "values":
      return valueLessons.map((v): Sub => ({
        id: v.id, label: v.name, icon: valueIcon[v.id] ?? "heart",
        view: { kind: "icons", items: [
          { title: `موقف: ${v.name}`, sub: "ماذا نفعل؟", icon: valueIcon[v.id] ?? "heart", href: `/values/${v.id}` },
          { title: "لوّن القيمة", sub: "تلوين", icon: "palette", href: `/values/${v.id}/color` },
          { title: "قصة القيمة", sub: "اقرأ", icon: "book", href: `/values/${v.id}/story` },
        ] },
      }));
    case "competitions":
      return [
        { id: "culture", label: "ثقافية", icon: "bulb", view: one("المسابقات الثقافية", "اختبر معلوماتك", "bulb", "/competitions") },
        { id: "creative", label: "إبداعية", icon: "brush", view: one("المسابقات الإبداعية", "شارك بإبداعك", "brush", "/competitions/creative") },
      ];
    default:
      return [];
  }
};


/** Games get their own look: one big featured game, a grid of the rest, and a quiet "coming soon" shelf. */
function Arcade({ cards }: { cards: Card[] }) {
  const ready = cards.filter((c) => !c.soon);
  const soon = cards.filter((c) => c.soon);
  const [first, ...rest] = ready;
  const cover = (c: Card) =>
    c.img ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={c.img} alt="" loading="lazy" />
    ) : c.hero ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img className="ch" src={characterImages[c.hero].src} alt="" loading="lazy" />
    ) : null;
  return (
    <div className="k-arc">
      {first ? (
        <Link href={appHref(first.href)} className="feat" style={{ ["--f" as string]: first.from, ["--t" as string]: first.to }}>
          {cover(first)}
          <span className="shade" aria-hidden />
          <span className="meta">
            {first.tag ? <em>{first.tag}</em> : null}
            <strong>{first.title}</strong>
          </span>
          <span className="play" aria-hidden><svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5.5v13l11-6.5z" fill="#1f2a5c" /></svg></span>
        </Link>
      ) : null}
      {rest.length ? (
        <div className="grid">
          {rest.map((c, i) => (
            <Link key={c.title + i} href={appHref(c.href)} className="g" style={{ ["--f" as string]: c.from, ["--t" as string]: c.to }}>
              {cover(c)}
              <span className="shade" aria-hidden />
              <span className="meta">
                <strong>{c.title}</strong>
                {c.tag ? <em>{c.tag}</em> : null}
              </span>
              <span className="play" aria-hidden><svg viewBox="0 0 24 24" width="20" height="20"><path d="M8 5.5v13l11-6.5z" fill="#1f2a5c" /></svg></span>
            </Link>
          ))}
        </div>
      ) : null}
      {soon.length ? (
        <>
          <h3 className="soon-h">قريبًا في جمّول</h3>
          <ul className="soon">
            {soon.map((c, i) => (
              <li key={c.title + i}>
                <span className="lk" aria-hidden><KI id="game" size={34} /></span>
                <b>{c.title}</b>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}

const TILE_HUES: [string, string][] = [["#8d6be8", "#6f4fd0"], ["#19d3c5", "#0fb5b0"], ["#ff6f8e", "#ff4f78"], ["#ffb21f", "#ff9a0a"], ["#4aa8ff", "#2f88ea"], ["#5fcf6d", "#3fb454"]];

export function LibraryView() {
  const prog = useProgress();
  const { profile } = useProfile();
  const q = useSearchParams().get("tab");
  const [tab, setTab] = useState<string>(sections.some((s) => s.id === q) ? (q as string) : "stories");
  const [subId, setSubId] = useState<string | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const sec = sections.find((s) => s.id === tab)!;
  const color = sectionColor[tab] ?? "#F5A63A";
  const subs = subsFor(tab);
  const sub = subs.find((x) => x.id === subId) ?? subs[0];
  const mascot = characterImages[sec.guide];

  useEffect(() => {
    strip.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [tab]);

  return (
    <div className="k-screen k-lib">
      <header className="k-libhead">
        <div className="k-stars-bg" aria-hidden />
        <div className="bar">
          <Link href="/app/me" className="who" aria-label="ملفّي">
            <span className="ring"><Avatar id={profile.buddy} size={50} /></span>
            <span className="ttl">
              <h1>المكتبة</h1>
              <p>اختر قسمًا وابدأ</p>
            </span>
          </Link>
          <TopActions tone="dark" />
        </div>
      </header>

      <div className="k-sectabs" role="tablist" aria-label="أقسام المنصة" ref={strip}>
        {sections.map((s) => (
          <button key={s.id} role="tab" aria-selected={tab === s.id} onClick={() => { setTab(s.id); setSubId(null); }} style={{ ["--c" as string]: sectionColor[s.id] }}>
            <KI id={sectionIcon[s.id]} on={tab === s.id} size={46} anim={tab === s.id} />
            <span>{s.name}</span>
          </button>
        ))}
      </div>

      <section className="k-secintro" style={{ ["--c" as string]: color }}>
        <div>
          <h2>{sec.name}</h2>
          <p>{sec.tagline}</p>
        </div>
        <Image src={mascot.src} alt="" width={mascot.width} height={mascot.height} sizes="120px" />
      </section>

      <div className="k-cats" role="tablist" aria-label="أقسام فرعية" hidden={subs.length < 2}>
        {subs.map((f) => (
          <button key={f.id} className="k-cat" role="tab" aria-selected={sub.id === f.id} onClick={() => setSubId(f.id)}>
            <KI id={f.icon} on={sub.id === f.id} size={42} />
            {f.label}
          </button>
        ))}
      </div>

      {sub.view.kind === "arcade" ? (
        <Arcade cards={sub.view.cards} />
      ) : sub.view.kind === "media" ? (
        <div className="k-cards shelf">
          {sub.view.cards.map((c, i) => (
            <Link key={c.title + i} href={appHref(c.href)} className="k-shelf">
              <div className="slot">
                <div className="bk" style={{ ["--f" as string]: c.from, ["--t" as string]: c.to }}>
                  {c.img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="cover" src={c.img} alt="" loading="lazy" />
                  ) : c.hero ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="hero" src={characterImages[c.hero].src} alt="" loading="lazy" />
                  ) : null}
                  {c.tag ? <span className="tag">{c.tag}</span> : null}
                </div>
                <i className="plank" aria-hidden />
              </div>
              <span className="cap">{c.title}</span>
            </Link>
          ))}
        </div>
      ) : sub.view.kind === "tiles" ? (
        <div className="k-tiles">
          {sub.view.tiles.map((t, i) => {
            const done = t.pid ? prog.has(t.pid) : false;
            const hue = TILE_HUES[i % TILE_HUES.length];
            return (
              <Link key={t.href} href={appHref(t.href)} className={`k-tile${done ? " done" : ""}`} style={{ ["--a" as string]: hue[0], ["--b" as string]: hue[1], ["--i" as string]: Math.min(i, 14) }}>
                <i className="blob" aria-hidden />
                {t.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.img} alt="" loading="lazy" />
                ) : null}
                <b>{t.big}</b>
                <span>{t.label}</span>
                {done ? <em aria-label="أنجزته">★</em> : null}
              </Link>
            );
          })}
        </div>
      ) : (
        <div className={`k-icards${sub.view.items.length === 1 ? " one" : ""}`}>
          {sub.view.items.map((it) => (
            <Link key={it.href} href={appHref(it.href)} className="k-icard" style={{ ["--c" as string]: color }}>
              <span className="big"><KI id={it.icon} size={sub.view.kind === "icons" && sub.view.items.length === 1 ? 104 : 76} anim /></span>
              <b>{it.title}</b>
              <small>{it.sub}</small>
              <span className="go">ابدأ</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
