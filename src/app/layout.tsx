import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@fontsource/amiri/arabic-400.css";
import "@fontsource/amiri-quran/arabic-400.css";
import "./globals.css";
import "@/components/ui/cartoon-icons.css";
import "@/components/animation/puppet.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ToastProvider } from "@/components/ui/Toast";
import { IconFeedback } from "@/components/ui/IconFeedback";

const thmanyah = localFont({
  src: [
    { path: "../fonts/thmanyah/thmanyahsans-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/thmanyah/thmanyahsans-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/thmanyah/thmanyahsans-Bold.woff2", weight: "700", style: "normal" },
    { path: "../fonts/thmanyah/thmanyahsans-Black.woff2", weight: "800 900", style: "normal" },
  ],
  variable: "--font-thmanyah",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "جمّول | عالم صغير لمغامرات كبيرة", template: "%s | جمّول" },
  description: "منصة جمّول التعليمية الترفيهية للأطفال: قصص، ألعاب، حروف وأرقام، رسم وتلوين، وقيم جميلة.",
};

export const viewport: Viewport = { themeColor: "#FFF4DE" };

// Use a licensed font on this origin or a webfont host that allows this site.
const fontUrl = process.env.JAMOOL_HEKAYA_WEBFONT_URL;
const hekayaSource = fontUrl && /^(?:https:\/\/[a-z0-9.-]+(?::[0-9]+)?|)\/[a-z0-9_./-]+\.(?:woff2?|otf)$/i.test(fontUrl)
  ? `@font-face{font-family:"FF Hekaya Light";src:url("${fontUrl}");font-style:normal;font-weight:400;font-display:swap}`
  : undefined;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={thmanyah.variable}>
      {hekayaSource && <head><style>{hekayaSource}</style></head>}
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-navy focus:px-5 focus:py-3 focus:text-cream"
        >
          انتقل إلى المحتوى
        </a>
        <ToastProvider>
          <IconFeedback />
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
        </ToastProvider>
      </body>
    </html>
  );
}
