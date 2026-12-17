"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { appHref } from "@/lib/app-href";
import { AppNav } from "./AppNav";
import { Icon } from "@/components/jamool/icons";

const subscribe = () => () => {};
const here = () => window.location.pathname;

/**
 * The platform's pages are served inside the app under /app/p/*, without the
 * website's header and footer. Every link inside them is kept inside the app,
 * hub pages keep the tab bar, and deeper pages (a story, a game, the studio)
 * get a small back and home pair so full-screen activities stay uncluttered.
 */
export function AppOverlay() {
  const seen = usePathname() ?? "";
  const loc = useSyncExternalStore(subscribe, here, () => "");
  const path = loc || seen;
  const router = useRouter();
  const inApp = path.startsWith("/app");
  const own = path === "/app" || path === "/app/library" || path === "/app/me" || path === "/app/account" || path === "/app/tour";
  const page = inApp && !own ? path.slice(4).replace(/\/$/, "") || "/" : null;
  const hub = false;
  const wasApp = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.app = inApp ? "1" : "";
    document.documentElement.dataset.page = inApp && !own ? "1" : "";
    document.documentElement.dataset.framed = window.self !== window.top ? "1" : "";
    document.documentElement.classList.toggle("has-appnav", hub);
  }, [inApp, hub, own]);

  // Code that navigates by itself (a game, a train, a redirect) must never leave the app.
  useEffect(() => {
    if (inApp) { wasApp.current = true; return; }
    if (!wasApp.current) return;
    const to = appHref(path + window.location.search);
    if (to !== path + window.location.search) router.replace(to);
    else if (path === "/") router.replace("/app");
  }, [inApp, path, router]);

  useEffect(() => {
    if (page === null) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const u = new URL(a.href, window.location.href);
      if (u.origin !== window.location.origin || u.pathname.startsWith("/app") || /\.[a-z0-9]+$/i.test(u.pathname)) return;
      const to = appHref(u.pathname);
      if (to === u.pathname) return;
      e.preventDefault();
      e.stopPropagation();
      router.push(to.includes("?") ? to : to + u.search + u.hash);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [page, router]);

  if (page === null) return null;
  if (hub) return <AppNav />;
  return (
    <div className={`k-floatnav${/^\/noor\/(tardeed|tasmee|letters|numbers)/.test(page) ? " has-own" : ""}`} role="navigation" aria-label="العودة">
      <button type="button" className="k-round" onClick={() => router.back()} aria-label="رجوع">
        <Icon name="next" size={30} />
      </button>
      <Link href="/app" className="k-round" aria-label="الرئيسية">
        <Icon name="home" size={30} />
      </Link>
    </div>
  );
}
