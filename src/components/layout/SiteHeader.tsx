"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { WorldIcon } from "@/components/ui/WorldIcon";
import { sections } from "@/data/sections";
import { useProgress } from "@/lib/progress";
import { setLang, useLang } from "@/lib/prefs";
import { setInterfaceSound, useInterfaceSound } from "@/lib/interface-sound";
import { WorldGuideButton } from "./WorldGuideButton";
import { HeaderSearch } from "./HeaderSearch";
import "./site-chrome.css";

type Panel = "search" | "news" | "sections";
const links = [
  { href: "/", title: "الرئيسية" },
  { href: "/explore", title: "استكشف" },
  { href: "/room", title: "غرفتي" },
  { href: "/account", title: "تسجيل الدخول" },
] as const;
const sectionsTitle = { search: "البحث", news: "الإشعارات", sections: "أقسام جمّول" };

export function SiteHeader() {
  const pathname = usePathname();
  const { stars, ids } = useProgress();
  const lang = useLang();
  const sound = useInterfaceSound();
  const [panel, setPanel] = useState<Panel>();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);

  useEffect(() => { setPanel(undefined); }, [pathname]);

  useEffect(() => {
    const element = dialog.current;
    if (panel && element && !element.open) element.showModal();
    if (!panel && element?.open) {
      element.close();
      trigger.current?.focus();
    }
  }, [panel]);

  const close = () => setPanel(undefined);
  const open = (next: Panel, button: HTMLButtonElement) => { trigger.current = button; setPanel(next); };

  return (
    <header className="site-chrome sticky top-0 z-40">
      <div className="container-page chrome-bar">
        <Link href="/" aria-label="جمّول، الصفحة الرئيسية" className="chrome-logo"><Logo height={62} priority /></Link>
        <nav aria-label="التنقل الرئيسي" className="chrome-nav">
          {links.slice(0,2).map(({ href, title }) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{title}</Link>)}
          <button type="button" aria-haspopup="dialog" onClick={(event) => open("sections", event.currentTarget)}>الأقسام <WorldIcon name="grid" size={15} /></button>
        </nav>
        <div className="chrome-tools">
          <button className="chrome-tool chrome-search-toggle" type="button" aria-label="البحث" aria-haspopup="dialog" onClick={(event) => open("search", event.currentTarget)}><WorldIcon name="search" size={22} /><span>البحث</span></button>
          <button className="chrome-tool" type="button" aria-label="الإشعارات" aria-haspopup="dialog" onClick={(event) => open("news", event.currentTarget)}><WorldIcon name="bell" size={22} /></button>
          <button className="chrome-tool" type="button" aria-label={sound ? "اكتم المؤثرات والإرشاد الصوتي" : "فعّل المؤثرات والإرشاد الصوتي"} aria-pressed={!sound} onClick={() => setInterfaceSound(!sound)}><WorldIcon name={sound ? "volume" : "mute"} size={22} /></button>
          <WorldGuideButton key={pathname} pathname={pathname} sound={sound} />
          <Link href="/room" aria-label="غرفتي" aria-current={pathname === "/room" ? "page" : undefined} className="chrome-tool chrome-room"><WorldIcon name="home" size={22} /><span>غرفتي</span></Link>
          <Link href="/account" className="chrome-login">دخول</Link>
          <button className="chrome-tool chrome-menu" type="button" aria-label="الأقسام والقائمة" aria-haspopup="dialog" onClick={(event) => open("sections", event.currentTarget)}><WorldIcon name="menu" size={23} /></button>
        </div>
      </div>

      <dialog ref={dialog} aria-labelledby="header-panel-title" className="chrome-dialog" onCancel={(event) => { event.preventDefault(); close(); }} onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
        {panel && <div className="chrome-panel">
          <button className="chrome-tool chrome-panel-close" type="button" onClick={close} aria-label="إغلاق"><WorldIcon name="close" size={20} /></button>
          {panel === "search" ? <HeaderSearch onClose={close} /> : <h2 id="header-panel-title">{sectionsTitle[panel]}</h2>}
          {panel === "news" && (
            <>
              <p>{ids.length ? `جمعت ${stars.toLocaleString("ar-SA")} نجوم عبر ${ids.length.toLocaleString("ar-SA")} من الأنشطة.` : "ستجد هنا ملخص إنجازاتك بعد إكمال أول نشاط."}</p>
              <ul className="chrome-panel-list"><li><Link href="/room" onClick={close}><span>شاهد نجومك وشاراتك<small>غرفة الطفل</small></span><WorldIcon name="star" size={21} /></Link></li></ul>
            </>
          )}
          {panel === "sections" && (
            <>
              <nav aria-label="الأقسام والقائمة" className="chrome-section-links">
                {[...links, ...sections.map((s) => ({ href: s.href, title: s.name }))].map(({ href, title }) => <Link key={href} href={href} onClick={close}>{title}<WorldIcon name="forward" size={15} /></Link>)}
              </nav>
              <button className="chrome-shortcut" type="button" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>{lang === "ar" ? "English · 123" : "العربية · ١٢٣"}</button>
            </>
          )}
        </div>}
      </dialog>
    </header>
  );
}
