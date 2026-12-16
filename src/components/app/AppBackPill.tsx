"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const inAppMode = () => {
  try {
    return window.sessionStorage.getItem("jamool.app-mode") === "1";
  } catch {
    return false;
  }
};

/**
 * When a child steps out of the app into a full game or studio from the
 * website, a small button keeps the way back to the app one tap away.
 */
export function AppBackPill() {
  const path = usePathname() ?? "";
  const flagged = useSyncExternalStore(subscribe, inAppMode, () => false);
  if (!flagged || path.startsWith("/app")) return null;
  return (
    <Link
      href="/app"
      aria-label="العودة إلى التطبيق"
      className="fixed bottom-4 start-4 z-[80] flex items-center gap-2 rounded-full border-[3px] border-white bg-[#3E8EF7] px-5 py-3 text-lg font-bold text-white shadow-[0_5px_0_#1C5FB0,0_14px_24px_-8px_rgb(0_0_0/0.4)] active:translate-y-[3px] active:shadow-[0_2px_0_#1C5FB0]"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 11 12 4l8 7v9H4z" />
      </svg>
      التطبيق
    </Link>
  );
}
