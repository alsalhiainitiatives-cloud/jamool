"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { AppNav } from "./AppNav";
import { Icon } from "@/components/jamool/icons";

const subscribe = () => () => {};
const inAppMode = () => {
  try {
    return window.sessionStorage.getItem("jamool.app-mode") === "1";
  } catch {
    return false;
  }
};

/** Section landing pages of the platform: the app's tab bar stays under them. */
const HUBS = ["/stories", "/learn", "/noor", "/games", "/art", "/values", "/competitions", "/ai", "/thaloob", "/explore", "/achievements"];

/**
 * Inside the app, the real platform pages are shown without the website's
 * header and footer. Hub pages keep the app's tab bar; deeper pages (a story,
 * a game, the drawing studio) get a small back and home pair instead, so
 * full-screen activities stay uncluttered.
 */
export function AppOverlay() {
  const path = usePathname() ?? "";
  const router = useRouter();
  const flagged = useSyncExternalStore(subscribe, inAppMode, () => false);
  const inApp = path.startsWith("/app");
  const active = flagged || inApp;
  const hub = !inApp && HUBS.includes(path.replace(/\/$/, ""));

  useEffect(() => {
    document.documentElement.dataset.app = active ? "1" : "";
    document.documentElement.classList.toggle("has-appnav", hub);
  }, [active, hub]);

  if (!active || inApp) return null;
  if (hub) return <AppNav />;
  return (
    <div className="k-floatnav" role="navigation" aria-label="العودة">
      <button type="button" className="k-round" onClick={() => router.back()} aria-label="رجوع">
        <Icon name="next" size={30} />
      </button>
      <Link href="/app" className="k-round" aria-label="الرئيسية">
        <Icon name="home" size={30} />
      </Link>
    </div>
  );
}
