"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

type Device = { id: string; label: string; w: number; h: number; radius: number; kind: "phone" | "tablet" };
const devices: Device[] = [
  { id: "phone", label: "هاتف", w: 390, h: 844, radius: 54, kind: "phone" },
  { id: "small", label: "هاتف صغير", w: 360, h: 700, radius: 38, kind: "phone" },
  { id: "tablet", label: "تابلت", w: 820, h: 1100, radius: 34, kind: "tablet" },
];

const jumps: { label: string; path: string; reset?: "tour" | "splash" }[] = [
  { label: "شاشة التحميل", path: "/app", reset: "splash" },
  { label: "الجولة التعريفية", path: "/app", reset: "tour" },
  { label: "الرئيسية", path: "/app" },
  { label: "المكتبة", path: "/app/library" },
  { label: "الملف الشخصي", path: "/app/me" },
  { label: "ولي الأمر", path: "/app/p/parents" },
];

type Mode = "pending" | "app" | "preview";

/**
 * On a computer the app is shown inside a phone or tablet frame that can be
 * turned from portrait to landscape; on a real phone it simply runs full screen.
 * The frame's content is the very same /app, loaded in an iframe, so its media
 * queries and the orientation switch behave exactly as on a device.
 */
export function PreviewShell({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("pending");
  useEffect(() => {
    const embedded = window.self !== window.top;
    const wide = window.matchMedia("(min-width: 900px) and (pointer: fine)").matches;
    const forced = new URLSearchParams(window.location.search).get("full") === "1";
    setMode(embedded || forced || !wide ? "app" : "preview");
  }, []);

  if (mode === "pending") return <div style={{ minHeight: "100dvh", background: "#151d45" }} />;
  if (mode === "app") return <>{children}</>;
  return <Preview />;
}

function Preview() {
  const [dev, setDev] = useState<Device>(devices[0]);
  const [land, setLand] = useState(false);
  const [vp, setVp] = useState({ w: 1440, h: 900 });
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  const w = land ? dev.h : dev.w;
  const h = land ? dev.w : dev.h;
  const pad = dev.kind === "phone" ? 14 : 16;
  const availW = Math.max(320, vp.w - 400 - 60);
  const availH = Math.max(320, vp.h - 60);
  const scale = Math.min(1, availW / (w + pad * 2), availH / (h + pad * 2));

  const go = useCallback((j: (typeof jumps)[number]) => {
    const win = frame.current?.contentWindow;
    try {
      if (j.reset && win) {
        win.sessionStorage.removeItem("jamool.app.splash");
        if (j.reset === "tour") {
          win.localStorage.removeItem("jamool.app.welcomed");
          win.localStorage.removeItem("jamool.app.profile.v1");
        }
      }
      if (win) return void (win.location.href = j.path);
    } catch {
      /* same-origin, so this should not happen */
    }
    if (frame.current) frame.current.src = j.path;
  }, []);

  return (
    <div className="pv" dir="rtl">
      <aside className="pv-side">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/brand/jamool-logo.webp" alt="جمّول" className="logo" width={150} height={140} />
        <h1>معاينة تطبيق جمّول</h1>
        <p>نموذج تفاعلي للتطبيق بنفس تصميمه وأقسامه؛ البيانات تجريبية وتُحفظ في هذا المتصفح فقط.</p>

        <div className="grp">الجهاز</div>
        {devices.map((d) => (
          <button key={d.id} className={dev.id === d.id ? "on" : ""} onClick={() => setDev(d)}>
            <span>{d.label}</span>
            <bdi>{d.w}×{d.h}</bdi>
          </button>
        ))}
        <button className={land ? "on" : ""} onClick={() => setLand((v) => !v)} aria-pressed={land}>
          <span>{land ? "عرض أفقي" : "عرض رأسي"}</span>
          <bdi>⟲ قلب الجهاز</bdi>
        </button>

        <div className="grp">انتقل إلى</div>
        {jumps.map((j) => (
          <button key={j.label} onClick={() => go(j)}>
            <span>{j.label}</span>
          </button>
        ))}
        <small>افتح الرابط نفسه من الهاتف لتجربته بملء الشاشة، وأدِر الهاتف لترى العرض الأفقي.</small>
      </aside>

      <main className="pv-stage">
        <div className="pv-fit" style={{ width: (w + pad * 2) * scale, height: (h + pad * 2) * scale }}>
          <div className={`pv-dev ${dev.kind} ${land ? "land" : ""}`} style={{ width: w + pad * 2, height: h + pad * 2, padding: pad, borderRadius: dev.radius + pad, transform: `scale(${scale})` }}>
            <i className="cam" aria-hidden />
            <iframe ref={frame} title="تطبيق جمّول" src="/app" width={w} height={h} style={{ borderRadius: dev.radius, width: w, height: h }} allow="autoplay; fullscreen" />
          </div>
        </div>
      </main>
    </div>
  );
}
