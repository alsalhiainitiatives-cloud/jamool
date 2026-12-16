"use client";

import Image from "next/image";
import Link from "next/link";
import { characterImages } from "@/lib/brand-assets";
import { games, gameHref } from "@/data/games";
import { PlayTri } from "./parts";
import { rememberRecent } from "./state";

export function PlayView() {
  const ready = games.filter((g) => g.status === "ready");
  const soon = games.filter((g) => g.status !== "ready");
  return (
    <div className="k-screen" style={{ ["--k-accent" as string]: "#3E8EF7", ["--k-accent-deep" as string]: "#1C5FB0" }}>
      <header className="k-head">
        <div className="dots" />
        <h1>ألعاب</h1>
        <p>العب وتعلّم مع ثعلوب</p>
        <Image className="mascot" src={characterImages.thaloob.src} alt="" width={characterImages.thaloob.width} height={characterImages.thaloob.height} sizes="120px" />
      </header>

      <div className="k-games">
        {ready.map((g) => (
          <Link key={g.slug} href={gameHref(g)} className="k-game" onClick={() => rememberRecent({ title: g.title, href: gameHref(g), kind: "game" })}>
            <div className="pic">
              {g.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={g.cover} alt="" loading="lazy" />
              ) : null}
              {g.isNew ? <span className="tag">جديد</span> : null}
              <span className="playb"><PlayTri /></span>
            </div>
            <div className="meta">
              <b>{g.title}</b>
              <span>{g.ages}</span>
              <div className="k-skills">
                {g.skills.slice(0, 3).map((s) => (
                  <i key={s}>{s}</i>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {soon.length ? (
        <section className="k-sec">
          <h2 className="k-h">قريبًا <small>ألعاب قيد الإعداد</small></h2>
          <div className="k-list">
            {soon.map((g) => (
              <div key={g.slug} className="k-row" style={{ opacity: 0.75 }}>
                <span className="ic">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/icons/games.webp" alt="" width={32} height={32} />
                </span>
                <span>
                  {g.title}
                  <small>{g.ages}</small>
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
