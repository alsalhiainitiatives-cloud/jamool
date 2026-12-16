"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/jamool/icons";
import { characterImages, type CharacterId } from "@/lib/brand-assets";
import { resetProgress, useProgress } from "@/lib/progress";
import { badges } from "@/data/badges";
import { KI } from "./KIcons";
import { useSession } from "@/lib/app-auth";
import { Tick, digits } from "./parts";
import { buddyInfo, ageChoices, clearProfile, saveProfile, useProfile } from "./state";

const ids: CharacterId[] = ["jamool", "thaloob", "zizou", "noor", "maha"];

export function MeView() {
  const { profile } = useProfile();
  const p = useProgress();
  const [confirm, setConfirm] = useState(false);
  const session = useSession();
  if (!profile) return null;
  const b = buddyInfo[profile.buddy];
  const img = characterImages[profile.buddy];
  const earned = badges.filter((x) => p.countPrefix(x.prefix) >= x.count);

  return (
    <div className="k-screen">
      <header className="k-head" style={{ minHeight: 168, ["--k-glow" as string]: b.deep }}>
        <div className="k-stars-bg" aria-hidden />
        <div className="ic">
          <span className="badge"><KI id="star" size={44} /></span>
          <h1>أنا</h1>
        </div>
      </header>

      <div className="k-profile">
        <div className="big" style={{ ["--av" as string]: b.soft, ["--avd" as string]: b.deep }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img.src} alt={b.name} width={img.width} height={img.height} />
        </div>
        <h2>{profile.name || "صديقي"}</h2>
      </div>

      <div className="k-stat">
        <div><KI id="star" size={44} /><b>{digits(p.stars)}</b><small>نجمة</small></div>
        <div><KI id="heart" size={44} /><b>{digits(p.ids.length)}</b><small>إنجاز</small></div>
        <div><KI id="trophy" size={44} /><b>{digits(earned.length)}</b><small>شارة</small></div>
      </div>

      <section className="k-sec">
        <h2 className="k-h">صديقي</h2>
        <div className="k-buddies">
          {ids.map((id) => (
            <button key={id} className="k-pick" aria-pressed={profile.buddy === id} aria-label={buddyInfo[id].name} onClick={() => saveProfile({ ...profile, buddy: id })} style={{ ["--c1" as string]: buddyInfo[id].soft, ["--c2" as string]: buddyInfo[id].color }}>
              <Image src={characterImages[id].src} alt="" width={characterImages[id].width} height={characterImages[id].height} sizes="100px" />
              {profile.buddy === id ? <span><Tick color="#fff" size={16} /></span> : null}
            </button>
          ))}
        </div>
        <div className="k-ages" role="group" aria-label="العمر" style={{ marginTop: 6 }}>
          {ageChoices.map((a) => (
            <button key={a.value} className="k-age" style={{ fontSize: "1.5rem", padding: "10px 4px" }} aria-pressed={profile.age === a.value} onClick={() => saveProfile({ ...profile, age: a.value })}>
              {a.label}
              <small>سنوات</small>
            </button>
          ))}
        </div>
      </section>

      <section className="k-sec">
        <h2 className="k-h">شاراتي</h2>
        <div className="k-badges">
          {badges.slice(0, 9).map((x) => {
            const on = p.countPrefix(x.prefix) >= x.count;
            return (
              <div key={x.id} className={`k-badge ${on ? "" : "off"}`}>
                <span className="m"><KI id="trophy" size={46} on={on} /></span>
                {x.name}
              </div>
            );
          })}
        </div>
      </section>

      <section className="k-sec">
        <h2 className="k-h">للكبار</h2>
        <div className="k-list">
          <Link href="/app/account" className="k-row">
            <span className="ic"><Icon name="friends" size={32} /></span>
            <span>{session ? "حسابي" : "تسجيل الدخول / حساب جديد"}<small>{session ? session.user.email || session.user.phone || "مسجّل الدخول" : "بالبريد أو Google أو X أو الجوال"}</small></span>
          </Link>
          <Link href="/app/tour" className="k-row">
            <span className="ic"><Icon name="play" size={32} /></span>
            <span>إعادة مشاهدة جولة جمّول<small>الفيلم التعريفي بالشخصيات الخمس</small></span>
          </Link>
          <Link href="/app/parents" className="k-row">
            <span className="ic"><Icon name="shield" size={32} /></span>
            <span>ركن أولياء الأمور<small>الخصوصية والمتابعة</small></span>
          </Link>
          <button
            className="k-row"
            onClick={() => {
              try {
                window.sessionStorage.removeItem("jamool.app-mode");
              } catch {
                /* ignore */
              }
              window.location.assign("/");
            }}
          >
            <span className="ic"><Icon name="home" size={32} /></span>
            <span>موقع جمّول<small>الخروج من التطبيق إلى الموقع</small></span>
          </button>
          {!confirm ? (
            <button className="k-row" onClick={() => setConfirm(true)}>
              <span className="ic"><Icon name="erase" size={32} /></span>
              <span>بدء من جديد<small>يمسح النجوم والملف</small></span>
            </button>
          ) : (
            <div className="k-row" style={{ flexDirection: "column", alignItems: "stretch" }}>
              <span>هل أنت متأكد؟ سيُمسح كل التقدّم على هذا الجهاز.</span>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="k-btn coral" style={{ minHeight: 54, fontSize: "1.2rem", flex: 1, padding: 0 }} onClick={() => { resetProgress(); clearProfile(); }}>نعم، امسح</button>
                <button className="k-btn ghost" style={{ minHeight: 54, fontSize: "1.2rem", flex: 1, padding: 0 }} onClick={() => setConfirm(false)}>تراجع</button>
              </div>
            </div>
          )}
        </div>
        <p className="k-sub" style={{ marginTop: 14, textAlign: "center" }}>التقدّم محفوظ على هذا الجهاز فقط.</p>
      </section>
    </div>
  );
}
