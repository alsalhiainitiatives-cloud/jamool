"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KI, type KIconId } from "./KIcons";
import { Avatar } from "./parts";
import { useProfile } from "./state";

const tabs: { href: string; label: string; icon: KIconId | null }[] = [
  { href: "/app/me", label: "أنا", icon: null },
  { href: "/app/library", label: "المكتبة", icon: "book" },
  { href: "/app", label: "الرئيسية", icon: "home" },
];

/** Every platform section lives under "Library"; so does any page opened from it. */
const isHome = (p: string) => p === "/app";
const isMe = (p: string) => p.startsWith("/app/me");

/** Three big tabs: Home, Library (all the platform's worlds and sections) and Me. */
export function AppNav() {
  const path = usePathname() ?? "";
  const { profile } = useProfile();
  return (
    <nav className="k-nav" aria-label="التنقّل الرئيسي">
      {tabs.map((t) => {
        const active = t.href === "/app" ? isHome(path) : t.href === "/app/me" ? isMe(path) : !isHome(path) && !isMe(path);
        return (
          <Link key={t.href} href={t.href} className="k-tab" aria-current={active ? "page" : undefined}>
            {t.icon ? <KI id={t.icon} on={active} size={44} anim={active} /> : profile ? <Avatar id={profile.buddy} size={42} /> : <KI id="star" on={active} size={44} />}
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
