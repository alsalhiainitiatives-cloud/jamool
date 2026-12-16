"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { characterImages, type CharacterId } from "@/lib/brand-assets";
import { appHref } from "@/lib/app-href";
import { useProgress } from "@/lib/progress";
import { useSession } from "@/lib/app-auth";
import { characters } from "@/data/characters";
import { sections } from "@/data/sections";
import { stories } from "@/data/stories";
import { KI, type KIconId } from "./KIcons";
import { Avatar, PlayTri } from "./parts";
import { TopActions } from "./TopActions";
import { buddyInfo, readRecent, useProfile } from "./state";

const ORDER: CharacterId[] = ["jamool", "noor", "thaloob", "maha", "zizou"];
const sectionIcon: Record<string, KIconId> = { stories: "book", learn: "letters", surahs: "quran", games: "game", art: "palette", ai: "robot", values: "tree", competitions: "trophy" };

/** Each hero opens the sections they guide; the first one is the main door. */
const worlds = ORDER.map((id) => {
  const c = characters.find((x) => x.id === id)!;
  return { ...c, color: buddyInfo[id].color, deep: buddyInfo[id].deep, soft: buddyInfo[id].soft, secs: sections.filter((s) => s.guide === id) };
});

/**
 * Walk into a world: the hero's colour blooms from the tapped button across the
 * whole screen, the library opens underneath, and the colour melts away.
 */
function enterWorld(from: HTMLElement, color: string, go: () => void) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return go();
  const r = from.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const far = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = `position:fixed;z-index:70;left:${cx}px;top:${cy}px;width:${far * 2}px;height:${far * 2}px;margin:${-far}px 0 0 ${-far}px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff6cf 0,${color} 38%,${color} 100%);transform:scale(0.02);opacity:1;transition:transform 480ms cubic-bezier(.5,0,.2,1)`;
  document.body.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => (el.style.transform = "scale(1)")));
  window.setTimeout(go, 420);
  window.setTimeout(() => {
    el.style.transition = "opacity 420ms ease";
    el.style.opacity = "0";
  }, 760);
  window.setTimeout(() => el.remove(), 1250);
}

function Showcase() {
  const router = useRouter();
  const rail = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);

  // which card is centred, and how far each is from the centre (drives scale and parallax)
  const measure = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const mid = box.left + box.width / 2;
    let best = 0;
    let bestD = Infinity;
    Array.from(el.children).forEach((c, i) => {
      const r = (c as HTMLElement).getBoundingClientRect();
      const d = (r.left + r.width / 2 - mid) / r.width;
      (c as HTMLElement).style.setProperty("--p", Math.max(-1.5, Math.min(1.5, d)).toFixed(3));
      if (Math.abs(d) < bestD) {
        bestD = Math.abs(d);
        best = i;
      }
    });
    setAt(best);
  }, []);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    measure();
    el.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [measure]);

  const to = (i: number) => (rail.current?.children[i] as HTMLElement | undefined)?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  const open = (el: HTMLElement, w: (typeof worlds)[number], tab: string) => enterWorld(el, w.color, () => router.push(`/app/library?tab=${tab}`));
  const w = worlds[at];

  return (
    <section className="k-show" style={{ ["--hc" as string]: w.color, ["--hd" as string]: w.deep, ["--hs" as string]: w.soft }} aria-label="أصدقاء جمّول">
      <div className="k-rail" ref={rail}>
        {worlds.map((x, i) => {
          const img = characterImages[x.id];
          return (
            <article key={x.id} className={`k-wc${i === at ? " on" : ""}`} style={{ ["--c" as string]: x.color, ["--d" as string]: x.deep, ["--s" as string]: x.soft }} onClick={() => (i === at ? undefined : to(i))}>
              <div className="scene">
                <Image src={`/assets/scenes/${x.id}.webp`} alt="" fill sizes="340px" priority={i < 2} />
              </div>
              <div className="veil" aria-hidden />
              <div className="k-stars-bg" aria-hidden />
              <div className="txt">
                <span className="role">{x.role}</span>
                <h2>{x.name}</h2>
                <p>{x.kind}</p>
              </div>
              <Image className="hero" src={img.src} alt={x.alt} width={img.width} height={img.height} sizes="320px" priority={i < 2} />
              <button
                type="button"
                className="cta"
                tabIndex={i === at ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  if (i !== at) return to(i);
                  open(e.currentTarget, x, x.secs[0]?.id ?? "stories");
                }}
              >
                ادخل عالم {x.name}
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m14 6-6 6 6 6" /></svg>
              </button>
            </article>
          );
        })}
      </div>

      <div className="k-dots" role="tablist" aria-label="الشخصيات">
        {worlds.map((x, i) => (
          <button key={x.id} role="tab" aria-selected={i === at} aria-label={x.name} onClick={() => to(i)} style={{ ["--c" as string]: x.color }} />
        ))}
      </div>

      <div className="k-doors" key={w.id}>
        <p>{w.blurb}</p>
        <div className="row">
          {w.secs.map((s) => (
            <button key={s.id} type="button" onClick={(e) => open(e.currentTarget, w, s.id)}>
              <span className="ic"><KI id={sectionIcon[s.id] ?? "star"} size={38} /></span>
              {s.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/** First screen after the film: a greeting, the five friends to meet, today's adventure. */
export function HomeView() {
  const { profile } = useProfile();
  const session = useSession();
  const p = useProgress();
  const h = new Date().getHours();
  const hi = h < 12 ? "صباح الخير" : h < 18 ? "مرحبًا" : "مساء الخير";
  const meta = session?.user.user_metadata as { full_name?: string } | undefined;
  const who = (meta?.full_name || "").split(" ")[0] || profile.name || "أهلًا بك";
  const next = stories.find((s) => !p.has(`story:${s.slug}`)) ?? stories[0];
  const recent = readRecent();
  const href = appHref(recent?.href ?? `/stories/${next.slug}`);

  return (
    <div className="k-screen k-home">
      <header className="k-htop">
        <Link href="/app/me" className="who" aria-label="ملفّي">
          <span className="ring"><Avatar id={profile.buddy} size={52} /></span>
          <span className="hello">
            <small>{hi}</small>
            <b>{who}</b>
          </span>
        </Link>
        <TopActions />
      </header>

      <Showcase />

      <Link href={href} className="k-today">
        <span className="pl"><PlayTri size={24} color="#1f2a5c" /></span>
        <span className="tt">
          <small>{recent ? "أكمل من حيث توقّفت" : "مغامرة اليوم"}</small>
          <strong>{recent?.title ?? next.title}</strong>
        </span>
        <KI id="star" size={40} />
      </Link>
    </div>
  );
}
