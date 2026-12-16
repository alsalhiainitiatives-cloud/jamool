import type { ReactNode } from "react";

/**
 * The website's header and footer. Inside the kids' app (html[data-app="1"])
 * they are hidden by CSS, so the very same platform pages can be shown as
 * the app's sections without a flash and without a second copy of them.
 */
export function SiteChrome({ header, footer, children }: { header: ReactNode; footer: ReactNode; children: ReactNode }) {
  return (
    <>
      <div className="site-chrome" style={{ display: "contents" }}>{header}</div>
      <main id="main">{children}</main>
      <div className="site-chrome" style={{ display: "contents" }}>{footer}</div>
    </>
  );
}
