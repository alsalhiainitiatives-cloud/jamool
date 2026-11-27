"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A small round "i" that reveals source notes on hover, focus or tap,
 * instead of printing them on the page.
 */
export function InfoTip({ label = "معلومات المصدر", children, className }: { label?: string; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={box} className={cn("group relative", className)} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="grid size-11 place-items-center rounded-full bg-white/12 text-cream ring-2 ring-white/20 backdrop-blur-sm transition-colors hover:bg-white/20"
      >
        <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M12 11v6" />
          <circle cx="12" cy="7.5" r="0.6" fill="currentColor" />
        </svg>
      </button>
      <div
        role="tooltip"
        className={cn(
          "absolute bottom-full end-0 z-30 mb-3 w-[min(22rem,80vw)] origin-bottom-left rounded-2xl bg-white p-4 text-sm leading-relaxed text-navy shadow-lift transition-all duration-200",
          open ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0",
        )}
      >
        {children}
        <span aria-hidden className="absolute -bottom-1.5 end-4 size-3 rotate-45 bg-white" />
      </div>
    </div>
  );
}
