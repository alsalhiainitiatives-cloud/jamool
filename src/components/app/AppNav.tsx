"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KI, type KIconId } from "./KIcons";
import { Avatar } from "./parts";
import { useProfile } from "./state";

const tabs: { href: string; label: string; icon: KIconId | null }[] = [
  { href: "/app", label: "الرئيسية", icon: "home" },
  { href: "/app/library", label: "المكتبة", icon: "book" },
  { href: "/app/me", label: "أنا", icon: null },
];

const indexOf = (p: string) => (p === "/app" ? 0 : p.startsWith("/app/me") ? 2 : 1);

/**
 * The bar is part of the screen: it is docked to the bottom edge, its top is
 * curved, and a round notch follows the chosen tab, where that tab's icon
 * rises into a bubble.
 */
export function AppNav() {
  const path = usePathname() ?? "";
  const { profile } = useProfile();
  const at = indexOf(path);
  return (
    <nav className="k-dock" aria-label="التنقّل الرئيسي" style={{ ["--at" as string]: at }}>
      <span className="k-dock-bar" aria-hidden />
      <span className="k-dock-bubble" aria-hidden />
      {tabs.map((t, i) => {
        const active = i === at;
        return (
          <Link key={t.href} href={t.href} className="k-dtab" aria-current={active ? "page" : undefined}>
            <span className="ico">
              {t.icon ? <KI id={t.icon} on={active} size={40} anim={active} /> : profile ? <Avatar id={profile.buddy} size={38} /> : <KI id="star" on={active} size={40} />}
            </span>
            <span className="lb">{t.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
