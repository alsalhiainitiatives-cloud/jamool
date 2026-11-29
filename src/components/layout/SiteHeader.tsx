"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { Glyph } from "@/components/ui/Glyph";
import { WorldIcon } from "@/components/ui/WorldIcon";
import { mainNav } from "@/data/navigation";
import { useProgress } from "@/lib/progress";
import { setLang, useLang } from "@/lib/prefs";
import { cn } from "@/lib/cn";

export function SiteHeader() {
  const pathname = usePathname();
  const HeaderIcon = pathname === "/" ? WorldIcon : Glyph;
  const [open, setOpen] = useState(false);
  const { stars } = useProgress();
  const lang = useLang();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 surface bg-cream shadow-[0_3px_0_rgb(14_21_53/0.18)]">
      <div className="container-page flex h-[4.5rem] items-center gap-2 sm:gap-3 lg:h-20">
        <Link href="/" aria-label="جمّول، الصفحة الرئيسية" className="-my-2 shrink-0 transition-transform duration-200 hover:scale-105">
          <Logo height={64} priority />
        </Link>

        <nav aria-label="التنقل الرئيسي" className="ms-4 hidden items-center gap-1 lg:flex">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "rounded-full px-5 py-2.5 font-display text-base font-bold transition-colors",
                isActive(item.href) ? "bg-navy text-cream" : "text-ink hover:bg-cream",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-2 sm:gap-3">
          <Link
            href="/achievements"
            aria-label={`نجومي: ${stars}`}
            className="flex min-h-11 items-center gap-1.5 rounded-full bg-cream px-3 font-display font-bold text-ink sm:px-4 transition-colors hover:bg-sand"
          >
            <HeaderIcon name="star" size={20} className="text-amber" />
            <span suppressHydrationWarning>{stars}</span>
          </Link>
          <button
            type="button"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            aria-label={lang === "ar" ? "Switch games to English and 123" : "التبديل إلى العربية و١٢٣"}
            title={lang === "ar" ? "English · 123" : "العربية · ١٢٣"}
            className="flex min-h-11 items-center gap-1 rounded-full bg-cream p-1 font-display text-sm font-extrabold text-ink"
            suppressHydrationWarning
          >
            <span className={cn("rounded-full px-2.5 py-1 transition-colors", lang === "ar" ? "bg-navy text-cream" : "text-ink/60")}>ع</span>
            <span className={cn("rounded-full px-2.5 py-1 transition-colors", lang === "en" ? "bg-navy text-cream" : "text-ink/60")}>EN</span>
          </button>
          <span className="hidden sm:inline-flex">
            <Button href="/account" variant="primary" size="sm">دخول</Button>
          </span>
          <button
            type="button"
            aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            className="grid size-11 place-items-center rounded-full bg-navy text-cream lg:hidden"
          >
            <HeaderIcon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {open ? (
        <nav id="mobile-menu" aria-label="القائمة" className="container-page animate-rise pb-5 lg:hidden">
          <ul className="grid gap-2 rounded-lg bg-cream p-3">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 items-center justify-between rounded-md px-5 font-display text-lg font-bold",
                    isActive(item.href) ? "bg-navy text-cream" : "bg-white text-ink",
                  )}
                >
                  {item.label}
                  <HeaderIcon name="forward" size={20} />
                </Link>
              </li>
            ))}
            <li className="sm:hidden">
              <Button href="/account" className="w-full" size="lg">
                دخول
              </Button>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
