import type { Metadata, Viewport } from "next";
import { PreviewShell } from "@/components/app/PreviewShell";
import "@/components/app/preview.css";
import { AppGate } from "@/components/app/AppGate";
import "@/components/jamool/kid-tabs.css";
import "@/components/app/app.css";
import "@/components/app/welcome.css";

export const metadata: Metadata = {
  title: { default: "تطبيق جمّول", template: "%s | تطبيق جمّول" },
  description: "تطبيق جمّول للأطفال: قصص وألعاب وحروف وأرقام ورسم، في عالم واحد آمن وممتع.",
  manifest: "/app.webmanifest",
  appleWebApp: { capable: true, title: "جمّول", statusBarStyle: "default" },
  icons: { apple: "/assets/app/icon-192.png" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#1f2a5c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <PreviewShell>
      <div className="k-app">
        <div className="k-frame">
          <AppGate>{children}</AppGate>
        </div>
      </div>
    </PreviewShell>
  );
}
