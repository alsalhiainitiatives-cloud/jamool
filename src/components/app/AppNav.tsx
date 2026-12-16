"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/jamool/icons";
import { Avatar } from "./parts";
import { useProfile } from "./state";

const tabs = [
  { href: "/app", label: "الرئيسية", soft: "#FFE9B0" },
  { href: "/app/library", label: "المكتبة", soft: "#E6DDFF", img: "/assets/icons/stories.webp" },
  { href: "/app/learn", label: "تعلّم", soft: "#FFE0C2", img: "/assets/icons/learn.webp" },
  { href: "/app/play", label: "ألعاب", soft: "#D3E8FF", img: "/assets/icons/games.webp" },
  { href: "/app/me", label: "أنا", soft: "#D9F5C9" },
] as const;

export function AppNav() {
  const path = usePathname() ?? "";
  const { profile } = useProfile();
  return (
    <nav className="k-nav" aria-label="التنقّل الرئيسي">
      {tabs.map((t) => {
        const active = t.href === "/app" ? path === "/app" : path.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} className="k-tab" aria-current={active ? "page" : undefined} style={{ ["--tab-soft" as string]: t.soft }}>
            {t.href === "/app" ? (
              <Icon name="home" size={38} />
            ) : t.href === "/app/me" ? (
              profile ? <Avatar id={profile.buddy} size={38} /> : <Icon name="star" size={38} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={t.img} alt="" width={38} height={38} style={{ objectFit: "contain" }} />
            )}
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
