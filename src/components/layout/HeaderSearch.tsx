"use client";

import Link from "next/link";
import { useState } from "react";
import { WorldIcon } from "@/components/ui/WorldIcon";
import { sections } from "@/data/sections";
import { library } from "@/data/jamool-library";
import { gameHref, games } from "@/data/games";
import { useArabicRecognition } from "@/lib/speech-recognition";

const content = [
  ...sections.map((s) => ({ title: s.name, href: s.href, kind: "قسم" })),
  ...library.map((book) => ({ title: book.title, href: book.href, kind: "مكتبة" })),
  ...games.filter((g) => g.status === "ready").map((g) => ({ title: g.title, href: gameHref(g), kind: "لعبة" })),
];
const searchKey = (text: string) => text.normalize("NFKD").replace(/\p{M}|ـ/gu, "").replace(/ى/g, "ي").replace(/ة/g, "ه").toLowerCase().trim();

export function HeaderSearch({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const mic = useArabicRecognition((words) => {
    setQuery(words.join(" "));
    mic.stop();
  });
  const terms = searchKey(query).split(/\s+/).filter(Boolean);
  const results = terms.length ? content.filter(({ title }) => terms.every((term) => searchKey(title).includes(term))).slice(0, 10) : [];

  return (
    <>
      <h2 id="header-panel-title">ابحث في جمّول</h2>
      <div className="chrome-search-field">
        <WorldIcon name="search" size={21} />
        <input autoFocus type="search" aria-label="ابحث في جمّول" placeholder="قصة، لعبة، أو عالم…" value={query} onChange={(event) => setQuery(event.target.value)} />
        {mic.supported && <button type="button" className="chrome-tool" aria-label={mic.listening ? "أوقف البحث الصوتي" : "ابحث بصوتك"} aria-pressed={mic.listening} onClick={mic.listening ? mic.stop : mic.start}><WorldIcon name="mic" size={22} /></button>}
      </div>
      {mic.listening && <p role="status">أستمع إليك… {mic.interim}</p>}
      {mic.error && <p role="status">تعذّر سماعك. يمكنك كتابة ما تبحث عنه.</p>}
      {mic.supported === false && <p>البحث الصوتي يحتاج متصفحًا يدعم التعرّف على الكلام.</p>}
      {terms.length > 0 && <p className="sr-only" role="status">{results.length ? `عدد النتائج المعروضة ${results.length}` : "لا توجد نتائج"}</p>}
      {results.length > 0 ? (
        <ul className="chrome-panel-list">
          {results.map(({ href, title, kind }) => <li key={href + title}><Link href={href} onClick={onClose}><span>{title}<small>{kind}</small></span><WorldIcon name="forward" size={17} /></Link></li>)}
        </ul>
      ) : terms.length > 0 ? <p>جرّب كلمة أخرى.</p> : null}
    </>
  );
}
