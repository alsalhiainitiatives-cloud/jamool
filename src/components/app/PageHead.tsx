import Image from "next/image";
import { characterImages, type CharacterId } from "@/lib/brand-assets";
import { KI, type KIconId } from "./KIcons";

/** The navy header shared by the inner tabs: icon, title, a line, and the tab's character. */
export function PageHead({ icon, title, sub, mascot, glow }: { icon: KIconId; title: string; sub: string; mascot: CharacterId; glow: string }) {
  const m = characterImages[mascot];
  return (
    <header className="k-head" style={{ ["--k-glow" as string]: glow }}>
      <div className="k-stars-bg" aria-hidden />
      <div className="ic">
        <span className="badge"><KI id={icon} size={44} /></span>
        <h1>{title}</h1>
      </div>
      <p>{sub}</p>
      <Image className="mascot" src={m.src} alt="" width={m.width} height={m.height} sizes="140px" />
    </header>
  );
}
