import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Dune } from "@/components/brand/Decor";
import { footerNav, owner } from "@/data/navigation";
import { sections } from "@/data/sections";
import { illustrations } from "@/lib/brand-assets";
import { WorldIcon } from "@/components/ui/WorldIcon";
import { FooterChannels } from "./FooterChannels";
import "./site-chrome.css";

function FooterList({ title, links }: { title: string; links: readonly { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="footer-heading">{title}</h2>
      <ul className="grid gap-1">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-flex min-h-10 items-center text-cream/85 underline-offset-4 hover:text-white hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  const lineup = illustrations.friendsLineup;
  return (
    <footer id="site-footer" className="pt-10 sm:pt-16">
      {/* Bring the feet down to the wave's trough and layer the artwork above the edge. */}
      <div className="container-page relative z-10 -mb-8 flex justify-center sm:-mb-11">
        <Image
          src={lineup.src}
          alt="جمّول وأصدقاؤه: ثعلوب وزيزو ونور ومها"
          width={lineup.width}
          height={lineup.height}
          sizes="(min-width: 1024px) 720px, 92vw"
          className="h-auto w-full max-w-[45rem]"
        />
      </div>
      <Dune fill="var(--color-navy)" variant={2} className="-mb-px h-10 sm:h-14" />
      <div className="footer-surface">
        <div className="container-page footer-columns">
          <div>
            <Link href="/" aria-label="جمّول، الرئيسية"><Logo height={90} /></Link>
            <p className="mt-3 max-w-xs leading-relaxed">عالم صغير لمغامرات كبيرة. قصص وألعاب وأنشطة تعليمية للأطفال.</p>
            <a className="footer-owner" href="https://www.salhia.org.sa/" target="_blank" rel="noopener noreferrer">
              <span className="footer-owner-art"><Image src="/assets/salhia-logo.svg" alt="" width={64} height={56} unoptimized /></span>
              <span><small>تحت إدارة وإشراف</small><strong>{owner.name} بعنيزة</strong></span>
            </a>
          </div>
          <FooterList title="عوالم جمّول" links={sections.map((s) => ({ href: s.href, label: s.name }))} />
          <FooterList title="للأهل والمعلّمين" links={[{ href: "/room", label: "غرفة الطفل" }, { href: "/parents", label: "ركن أولياء الأمور" }, ...footerNav.legal]} />
          <FooterChannels />
        </div>
        <div className="container-page footer-bottom">
          <p>© {new Date().getFullYear()} جمّول · {owner.place}</p>
          <p>الأيقونات المتحركة من <a href="https://lordicon.com/" target="_blank" rel="noopener noreferrer">Lordicon</a></p>
          <Link href="#page-start" className="footer-top"><WorldIcon name="space" size={19} /> إلى الأعلى</Link>
        </div>
      </div>
    </footer>
  );
}
