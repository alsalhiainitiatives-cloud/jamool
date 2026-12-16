"use client";

import Link from "next/link";
import { games, gameHref } from "@/data/games";
import { PlayTri } from "./parts";
import { PageHead } from "./PageHead";
import { KI } from "./KIcons";
import { rememberRecent } from "./state";

export function PlayView() {
  const ready = games.filter((g) => g.status === "ready");
  const soon = games.filter((g) => g.status !== "ready");
  return (
    <div className="k-screen" >
      <PageHead icon="game" title="ألعاب" sub="العب وتعلّم مع ثعلوب" mascot="thaloob" glow="#2f6fe0" />

      <div className="k-games">
        {ready.map((g) => (
          <Link key={g.slug} href={gameHref(g)} className="k-game" onClick={() => rememberRecent({ title: g.title, href: gameHref(g), kind: "game" })}>
            <div className="pic">
              {g.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={g.cover} alt="" loading="lazy" />
              ) : null}
              {g.isNew ? <span className="tag">جديد</span> : null}
              <b className="ttl">{g.title}</b>
              <span className="playb"><PlayTri size={26} color="#1f2a5c" /></span>
            </div>
            <div className="meta">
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
                  <KI id="game" size={34} on={false} />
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
