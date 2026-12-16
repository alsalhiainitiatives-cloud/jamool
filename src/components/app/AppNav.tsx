"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KI, type KIconId } from "./KIcons";
import { Avatar } from "./parts";
import { useProfile } from "./state";

const tabs: { href: string; label: string; icon: KIconId | null }[] = [
  { href: "/app", label: "الرئيسية", icon: "home" },
  { href: "/app/library", label: "المكتبة", icon: "book" },
  { href: "/app/learn", label: "تعلّم", icon: "letters" },
  { href: "/app/play", label: "ألعاب", icon: "game" },
  { href: "/app/me", label: "أنا", icon: null },
];

export function AppNav() {
  const path = usePathname() ?? "";
  const { profile } = useProfile();
  return (
    <nav className="k-nav" aria-label="التنقّل الرئيسي">
      {tabs.map((t) => {
        const active = t.href === "/app" ? path === "/app" : path.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} className="k-tab" aria-current={active ? "page" : undefined}>
            {t.icon ? <KI id={t.icon} on={active} size={40} anim={active} /> : profile ? <Avatar id={profile.buddy} size={38} /> : <KI id="star" on={active} size={40} />}
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
