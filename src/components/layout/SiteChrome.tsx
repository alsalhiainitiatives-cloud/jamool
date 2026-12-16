"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * The website's header and footer. The kids' app (`/app`) is a full-screen
 * experience of its own, so it hides them.
 */
export function SiteChrome({ header, footer, children }: { header: ReactNode; footer: ReactNode; children: ReactNode }) {
  const inApp = usePathname()?.startsWith("/app") ?? false;
  return (
    <>
      {inApp ? null : header}
      <main id="main">{children}</main>
      {inApp ? null : footer}
    </>
  );
}
