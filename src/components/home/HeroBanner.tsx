import Image from "next/image";
import Link from "next/link";
import { Glyph } from "@/components/ui/Glyph";
import type { World } from "@/data/worlds";
import type { CharacterId } from "@/lib/brand-assets";

const captions: Record<CharacterId, string> = {
  jamool: "افتح كتابًا وابدأ المغامرة.",
  thaloob: "لكل لغزٍ مفتاح.",
  zizou: "تخيّل حكايةً وكن بطلها.",
  noor: "رحلة مع الآيات والحروف والأعداد.",
  maha: "نرسم بالألوان ونزرع القيم.",
};

export function HeroBanner({ world }: { world: World }) {
  return (
    <article
      id="home-hero-cover"
      className={`jamool-cover jamool-cover--${world.hero}`}
      aria-labelledby="home-hero-title"
    >
      <div className="jamool-cover-scene">
        <Image
          src={`/assets/home/covers/${world.hero}.webp`}
          alt=""
          fill
          sizes="(max-width: 740px) 95vw, (max-width: 1440px) 60vw, 54rem"
          loading="eager"
          fetchPriority={world.hero === "jamool" ? "high" : undefined}
        />
      </div>
      <div className="jamool-cover-copy">
        <h2 id="home-hero-title">{world.name}</h2>
        <p>{captions[world.hero]}</p>
        <Link className="jamool-cover-primary" href={world.href}>
          ادخل العالم <Glyph name="forward" size={18} />
        </Link>
      </div>
    </article>
  );
}
