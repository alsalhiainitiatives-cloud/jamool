"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/jamool/icons";
import { characterImages } from "@/lib/brand-assets";
import { useProgress } from "@/lib/progress";
import { library, type LibraryFilter, type LibraryItem } from "@/data/jamool-library";
import { Hills } from "./parts";

const tabs: { id: LibraryFilter; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "story", label: "قصص" },
  { id: "video", label: "فيديو" },
  { id: "audio", label: "استماع" },
  { id: "photos", label: "صور" },
];
const kindIcon: Record<LibraryItem["kind"], IconName> = { story: "book", video: "play", audio: "speaker", photos: "slides" };

/** Stories read in the app itself; the rest open in their own full-screen players. */
const hrefFor = (it: LibraryItem) => (it.kind === "story" ? `/app/story/${it.href.split("/").pop()}` : it.href);
const doneKey = (it: LibraryItem) => (it.kind === "story" ? `story:${it.href.split("/").pop()}` : it.kind === "video" ? "watch:" : it.kind === "audio" ? `listen:${it.story}` : "photos:");

export function LibraryView() {
  const [tab, setTab] = useState<LibraryFilter>("all");
  const p = useProgress();
  const items = library.filter((it) => tab === "all" || it.kind === tab);

  return (
    <div className="k-screen" style={{ ["--k-accent" as string]: "#8D6BE8", ["--k-accent-deep" as string]: "#5E3FB8" }}>
      <header className="k-head">
        <div className="dots" />
        <h1>المكتبة</h1>
        <p>حكايات وفيديوهات تنتظرك</p>
        <Image className="mascot" src={characterImages.jamool.src} alt="" width={characterImages.jamool.width} height={characterImages.jamool.height} sizes="120px" />
      </header>

      <div className="k-seg" role="tablist" aria-label="نوع المحتوى">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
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
                <span className="kind"><Icon name={kindIcon[it.kind]} size={28} /></span>
                <span className="badge">{it.badge}</span>
              </div>
              <div className="cap">{it.title}</div>
            </Link>
          );
        })}
      </div>
      <div style={{ position: "relative", height: 110, marginTop: 18 }}><Hills /></div>
    </div>
  );
}
