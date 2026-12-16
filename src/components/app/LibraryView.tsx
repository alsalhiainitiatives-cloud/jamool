"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { characterImages } from "@/lib/brand-assets";
import { useProgress } from "@/lib/progress";
import { library, type LibraryFilter, type LibraryItem } from "@/data/jamool-library";
import { KI, type KIconId } from "./KIcons";
import { PageHead } from "./PageHead";

const tabs: { id: LibraryFilter; label: string; icon: KIconId }[] = [
  { id: "all", label: "المقترحة", icon: "heart" },
  { id: "story", label: "قصص", icon: "book" },
  { id: "video", label: "فيديو", icon: "popcorn" },
  { id: "audio", label: "استماع", icon: "headphones" },
  { id: "photos", label: "صور", icon: "photos" },
];
const kindIcon: Record<LibraryItem["kind"], KIconId> = { story: "book", video: "popcorn", audio: "headphones", photos: "photos" };

/** Stories read in the app itself; the rest open in their own full-screen players. */
const hrefFor = (it: LibraryItem) => (it.kind === "story" ? `/app/story/${it.href.split("/").pop()}` : it.href);
const doneKey = (it: LibraryItem) => (it.kind === "story" ? `story:${it.href.split("/").pop()}` : it.kind === "video" ? "watch:" : it.kind === "audio" ? `listen:${it.story}` : "photos:");

export function LibraryView() {
  const q = useSearchParams().get("tab");
  const [tab, setTab] = useState<LibraryFilter>(tabs.some((t) => t.id === q) ? (q as LibraryFilter) : "all");
  const p = useProgress();
  const items = library.filter((it) => tab === "all" || it.kind === tab);

  return (
    <div className="k-screen">
      <PageHead icon="book" title="المكتبة" sub="حكايات وفيديوهات تنتظرك" mascot="jamool" glow="#6b45d2" />

      <div className="k-cats" role="tablist" aria-label="نوع المحتوى" style={{ paddingTop: 18 }}>
        {tabs.map((t) => (
          <button key={t.id} role="tab" className="k-cat" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
            <KI id={t.icon} on={tab === t.id} size={58} anim={tab === t.id} />
            {t.label}
          </button>
        ))}
      </div>

      <div className="k-cards">
        {items.map((it, i) => {
          const thumb = it.thumb;
          const done = it.kind === "story" && p.has(doneKey(it));
          return (
            <Link key={it.id} href={hrefFor(it)} className={`k-card ${i === 0 && tab === "all" ? "feature" : ""} ${done ? "done" : ""}`}>
              <div className="pic" style={"src" in thumb ? undefined : ({ ["--f" as string]: thumb.from, ["--t" as string]: thumb.to } as React.CSSProperties)}>
                {"src" in thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="cover" src={thumb.src} alt="" loading="lazy" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="hero" src={characterImages[it.hero].src} alt="" loading="lazy" />
                )}
                <span className="kind"><KI id={kindIcon[it.kind]} size={30} /></span>
                <span className="badge">{it.badge}</span>
              </div>
              <div className="cap">{it.title}</div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
