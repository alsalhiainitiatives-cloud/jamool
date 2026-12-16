"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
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
import { VoiceMic } from "@/components/jamool/VoiceMic";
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
        <form className="box" role="search" onSubmit={(e) => e.preventDefault()}>
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث في عالم جمّول" enterKeyHint="search" type="search" aria-label="ابحث في عالم جمّول" />
          <VoiceMic onText={(t) => setQ(t.replace(/[.،؟!]/g, ""))} label="ابحث بصوتك" className="mic size-12 bg-white shadow-sm" />
          <button type="submit" className="go" aria-label="بحث">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden>
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="M15.5 15.5L21 21" />
            </svg>
          </button>
        </form>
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

type Note = { id: string; icon: KIconId; tone: string; title: string; text: string; when: string; href?: string; cta?: string };

function useNotes(): Note[] {
  const p = useProgress();
  const session = useSession();
  const next = stories.find((s) => !p.has(`story:${s.slug}`)) ?? stories[0];
  const earned = badges.filter((x) => p.countPrefix(x.prefix) >= x.count);
  const notes: Note[] = [];
  if (session === null) notes.push({ id: "login", icon: "shield", tone: "#4C6FFF", title: "احفظ تقدّمك", text: "سجّل الدخول لتبقى نجومك وإنجازاتك محفوظة على كل أجهزتك.", when: "للأسرة", href: "/app/account", cta: "تسجيل الدخول" });
  notes.push({ id: `story:${next.slug}`, icon: "book", tone: "#F5A63A", title: "حكاية اليوم جاهزة", text: next.title, when: "اليوم", href: `/stories/${next.slug}`, cta: "اقرأ الآن" });
  earned.slice(0, 3).forEach((b) => notes.push({ id: `badge:${b.id}`, icon: "trophy", tone: "#E9A400", title: `شارة جديدة: ${b.name}`, text: "أحسنت! تجد كل شاراتك في صفحة «أنا».", when: "إنجاز", href: "/app/me", cta: "عرض الشارات" }));
  if (p.stars > 0) notes.push({ id: `stars:${Math.floor(p.stars / 5)}`, icon: "star", tone: "#FF8A3D", title: `جمعتَ ${p.stars} نجمة`, text: "واصل اللعب والتعلّم لتجمع المزيد.", when: "تقدّمك" });
  notes.push({ id: "welcome", icon: "heart", tone: "#E5604D", title: "أهلًا بك في منصة جمّول", text: "قصص وألعاب وحروف ورسم في مكان واحد آمن للأطفال.", when: "ترحيب" });
  return notes;
}

function Notes({ onClose }: { onClose: () => void }) {
  const notes = useNotes();
  const router = useRouter();
  const read = useSyncExternalStore(subRead, readSnap, () => "").split(",");
  const latest = useRef(notes);
  latest.current = notes;
  useEffect(() => () => markRead(latest.current.map((n) => n.id)), []);
  const fresh = notes.filter((n) => !read.includes(n.id));
  const old = notes.filter((n) => read.includes(n.id));
  const row = (n: Note, isNew: boolean) => {
    const go = () => { if (n.href) { onClose(); router.push(appHref(n.href)); } };
    return (
      <li key={n.id} className={isNew ? "n new" : "n"} style={{ ["--c" as string]: n.tone }}>
        <span className="ic"><KI id={n.icon} size={34} /></span>
        <div className="tx">
          <div className="top"><b>{n.title}</b><time>{n.when}</time></div>
          <p>{n.text}</p>
          {n.href ? <button type="button" className="cta" onClick={go}>{n.cta ?? "افتح"}</button> : null}
        </div>
      </li>
    );
  };
  return (
    <div className="k-overlay k-top-sheet" role="dialog" aria-modal="true" aria-label="الإشعارات" onClick={onClose}>
      <div className="k-sheet k-notes" onClick={(e) => e.stopPropagation()}>
        <div className="nhead">
          <span className="bellbig"><KI id="bell" size={40} /></span>
          <div>
            <h2>الإشعارات</h2>
            <p>{fresh.length ? `${fresh.length} جديد` : "أنت على اطّلاع بكل شيء"}</p>
          </div>
          <button className="k-roundx" onClick={onClose} aria-label="إغلاق">✕</button>
        </div>
        <div className="nbody">
          {fresh.length ? (
            <>
              <h3>جديد</h3>
              <ul>{fresh.map((n) => row(n, true))}</ul>
            </>
          ) : null}
          {old.length ? (
            <>
              <h3>سابقًا</h3>
              <ul>{old.map((n) => row(n, false))}</ul>
            </>
          ) : null}
        </div>
        {fresh.length ? <button className="markall" onClick={() => markRead(notes.map((n) => n.id))}>تعليم الكل كمقروء</button> : null}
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
