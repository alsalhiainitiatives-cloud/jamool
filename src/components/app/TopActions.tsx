"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { characterImages } from "@/lib/brand-assets";
import { appHref } from "@/lib/app-href";
import { useProgress } from "@/lib/progress";
import { useSession } from "@/lib/app-auth";
import { games, gameHref } from "@/data/games";
import { library } from "@/data/jamool-library";
import { letters, numbers } from "@/data/letters";
import { sections } from "@/data/sections";
import { stories } from "@/data/stories";
import { surahs } from "@/data/surahs";
import { valueLessons } from "@/data/values";
import { badges } from "@/data/badges";
import { KI, type KIconId } from "./KIcons";

/* ---------------------------------------------------------------- search */
type Hit = { title: string; sub: string; icon: KIconId; href: string; key: string };

const norm = (s: string) =>
  s.replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").trim().toLowerCase();

const sectionIcon: Record<string, KIconId> = { stories: "book", learn: "letters", surahs: "quran", games: "game", art: "palette", ai: "robot", values: "tree", competitions: "trophy" };

function buildIndex(): Hit[] {
  const out: Hit[] = [];
  const add = (title: string, sub: string, icon: KIconId, href: string) => out.push({ title, sub, icon, href, key: `${sub}|${title}|${href}` });
  sections.forEach((s) => add(s.name, "قسم", sectionIcon[s.id], s.href));
  library.forEach((it) => add(it.title, it.kind === "story" ? "قصة" : it.kind === "video" ? "فيديو" : it.kind === "audio" ? "حكاية مسموعة" : "صور", it.kind === "story" ? "book" : it.kind === "video" ? "popcorn" : it.kind === "audio" ? "headphones" : "photos", it.href));
  stories.forEach((s) => add(s.title, "قصة", "book", `/stories/${s.slug}`));
  games.forEach((g) => add(g.title, "لعبة", "game", g.status === "ready" ? gameHref(g) : "/games"));
  letters.forEach((l, i) => add(`حرف ${l.name} ${l.char}`, "الحروف", "letters", `/noor/letters/${i + 1}`));
  numbers.forEach((n) => add(`${n.name} ${n.indic}`, "الأرقام", "numbers", `/noor/numbers/${n.value}`));
  surahs.forEach((s) => {
    add(`ترديد سورة ${s.name}`, "قصار السور", "quran", `/noor/tardeed/${s.slug}`);
    add(`تسميع سورة ${s.name}`, "قصار السور", "mic", `/noor/tasmee/${s.slug}`);
  });
  valueLessons.forEach((v) => add(v.name, "حديقة القيم", "tree", `/values/${v.id}`));
  add("الرسم الحر", "الرسم والتلوين", "brush", "/art/draw");
  add("التلوين", "الرسم والتلوين", "palette", "/art/color");
  add("الاستوديو", "الرسم والتلوين", "easel", "/art/studio");
  add("أنشئ قصتك مع زيزو", "عالم زيزو", "wand", "/ai");
  add("مكتبة قصص زيزو", "عالم زيزو", "book", "/ai/library");
  add("المسابقات الثقافية", "المسابقات", "bulb", "/competitions");
  add("المسابقات الإبداعية", "المسابقات", "brush", "/competitions/creative");
  return out;
}

function SearchSheet({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const router = useRouter();
  const index = useMemo(() => buildIndex().map((h) => ({ h, n: norm(`${h.title} ${h.sub}`) })), []);
  const nq = norm(q);
  const hits = nq.length < 2 ? [] : index.filter((x) => nq.split(" ").every((w) => x.n.includes(w))).slice(0, 30).map((x) => x.h);
  const fox = characterImages.thaloob;

  return (
    <div className="k-overlay k-top-sheet" role="dialog" aria-modal="true" aria-label="بحث" onClick={onClose}>
      <div className="k-sheet k-find" onClick={(e) => e.stopPropagation()}>
        <div className="head">
          <h2>ابحث في جمّول</h2>
          <button className="k-roundx" onClick={onClose} aria-label="إغلاق">✕</button>
        </div>
        <label className="box">
          <KI id="search" size={34} />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="اكتب أو قُل ما تريد" enterKeyHint="search" type="search" />
        </label>
        {hits.length === 0 ? (
          <div className="empty">
            <Image src={fox.src} alt="" width={fox.width} height={fox.height} sizes="120px" />
            <p>{nq.length < 2 ? "اكتب حرفين أو أكثر." : "لم أجد شيئًا، جرّب كلمة أخرى."}</p>
          </div>
        ) : (
          <ul className="hits">
            {hits.map((h) => (
              <li key={h.key}>
                <Link href={appHref(h.href)} onClick={(e) => { e.preventDefault(); onClose(); router.push(appHref(h.href)); }}>
                  <span className="ic"><KI id={h.icon} size={40} /></span>
                  <span className="tx">{h.title}<small>{h.sub}</small></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------- notifications */
const READ = "jamool.app.notif.read.v1";
let readRaw: string | undefined;
const readers = new Set<() => void>();
const readSnap = () => {
  if (readRaw === undefined) {
    try {
      readRaw = window.localStorage.getItem(READ) ?? "";
    } catch {
      readRaw = "";
    }
  }
  return readRaw;
};
const subRead = (l: () => void) => (readers.add(l), () => readers.delete(l));
function markRead(ids: string[]) {
  const next = Array.from(new Set([...readSnap().split(",").filter(Boolean), ...ids])).join(",");
  readRaw = next;
  try {
    window.localStorage.setItem(READ, next);
  } catch {
    /* ignore */
  }
  readers.forEach((l) => l());
}

type Note = { id: string; icon: KIconId; title: string; text: string; href?: string };

function useNotes(): Note[] {
  const p = useProgress();
  const session = useSession();
  const next = stories.find((s) => !p.has(`story:${s.slug}`)) ?? stories[0];
  const earned = badges.filter((x) => p.countPrefix(x.prefix) >= x.count);
  const notes: Note[] = [{ id: "welcome", icon: "star", title: "أهلًا بك في جمّول!", text: "قصص وألعاب وحروف ورسم في مكان واحد." }];
  notes.push({ id: `story:${next.slug}`, icon: "book", title: "حكاية اليوم جاهزة", text: next.title, href: `/stories/${next.slug}` });
  if (p.stars > 0) notes.push({ id: `stars:${Math.floor(p.stars / 5)}`, icon: "trophy", title: `جمعتَ ${p.stars} نجمة`, text: "أحسنت! واصل اللعب لتجمع المزيد." });
  earned.slice(0, 3).forEach((b) => notes.push({ id: `badge:${b.id}`, icon: "trophy", title: `شارة جديدة: ${b.name}`, text: "تجدها في صفحة «أنا».", href: "/app/me" }));
  if (session === null) notes.push({ id: "login", icon: "shield", title: "احفظ تقدّمك", text: "يمكن لوليّ الأمر تسجيل الدخول لمتابعة الحساب.", href: "/app/account" });
  return notes;
}

function Notes({ onClose }: { onClose: () => void }) {
  const notes = useNotes();
  const router = useRouter();
  const read = useSyncExternalStore(subRead, readSnap, () => "").split(",");
  useEffect(() => {
    const t = window.setTimeout(() => markRead(notes.map((n) => n.id)), 1200);
    return () => window.clearTimeout(t);
  }, [notes]);
  return (
    <div className="k-overlay k-top-sheet" role="dialog" aria-modal="true" aria-label="الإشعارات" onClick={onClose}>
      <div className="k-sheet k-find" onClick={(e) => e.stopPropagation()}>
        <div className="head">
          <h2>الإشعارات</h2>
          <button className="k-roundx" onClick={onClose} aria-label="إغلاق">✕</button>
        </div>
        <ul className="hits notes">
          {notes.map((n) => {
            const body = (
              <>
                <span className="ic"><KI id={n.icon} size={40} /></span>
                <span className="tx">{n.title}<small>{n.text}</small></span>
                {!read.includes(n.id) ? <i className="new" aria-label="جديد" /> : null}
              </>
            );
            return (
              <li key={n.id}>
                {n.href ? (
                  <Link href={appHref(n.href)} onClick={(e) => { e.preventDefault(); onClose(); router.push(appHref(n.href!)); }}>{body}</Link>
                ) : (
                  <div className="row">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- the pair */
/** Search and notification buttons for the top of the main screens. */
export function TopActions({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [open, setOpen] = useState<"search" | "bell" | null>(null);
  const notes = useNotes();
  const read = useSyncExternalStore(subRead, readSnap, () => "all").split(",");
  const unread = read[0] === "all" ? 0 : notes.filter((n) => !read.includes(n.id)).length;
  return (
    <>
      <div className={`k-actions ${tone}`}>
        <button className="k-act" onClick={() => setOpen("search")} aria-label="بحث"><KI id="search" size={34} /></button>
        <button className="k-act" onClick={() => setOpen("bell")} aria-label={unread ? `الإشعارات، ${unread} جديد` : "الإشعارات"}>
          <KI id="bell" size={34} />
          {unread ? <i className="dot">{unread}</i> : null}
        </button>
      </div>
      {open === "search" ? <SearchSheet onClose={() => setOpen(null)} /> : null}
      {open === "bell" ? <Notes onClose={() => setOpen(null)} /> : null}
    </>
  );
}
