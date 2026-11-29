import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Character } from "@/components/brand/Character";
import { Glyph } from "@/components/ui/Glyph";
import type { World } from "@/data/worlds";
import { illustrations, type CharacterId } from "@/lib/brand-assets";

const stories: Record<CharacterId, { headline: string; accent: string; description: string; action: string }> = {
  jamool: {
    headline: "افتح كتابًا،", accent: "تبدأ المغامرة",
    description: "اقرأ مع جمّول، أو استمع إلى حكاية تأخذك بعيدًا بخيالك.",
    action: "افتح مكتبة الحكايات",
  },
  thaloob: {
    headline: "لغزٌ وراء لغز،", accent: "أين الكنز؟",
    description: "اتبع الخريطة مع ثعلوب، واختبر ذكاءك في الألعاب والتحديات.",
    action: "ابدأ التحدّي",
  },
  zizou: {
    headline: "تخيّل حكايةً،", accent: "وكن بطلها",
    description: "ابتكر مع زيزو حكاية بصوت راوٍ ورسوم تختارها، أو حوّلها إلى فيلم.",
    action: "ادخل استوديو زيزو",
  },
  noor: {
    headline: "مع نور،", accent: "لكل حرفٍ مدار",
    description: "ردّد الآيات واكتشف الحروف والأعداد في رحلة بين المجرّات.",
    action: "اكتشف مجرّات نور",
  },
  maha: {
    headline: "ريشةٌ في يدك،", accent: "وعالم من الألوان",
    description: "ارسم ولوّن مع مها، وازرع القيم في حديقتها.",
    action: "ارسم مع مها",
  },
};

export function HeroAction({ href, children }: { href: string; children: string }) {
  return (
    <Link className="jamool-hero-action" href={href}>
      {children}
      <span><Glyph name="forward" size={19} /></span>
    </Link>
  );
}

export function HeroBanner({ world }: { world: World }) {
  const story = stories[world.hero];
  return (
    <article
      id="home-hero-cover"
      className={`jamool-cover jamool-cover--${world.hero}`}
      aria-labelledby="home-hero-title"
      style={{ "--hero-tint": world.light } as CSSProperties}
    >
      <div className="jamool-cover-art" aria-hidden="true">
        <div className="jamool-cover-landscape">
          <Image src={`/assets/scenes/${world.hero}.webp`} alt="" fill sizes="(max-width: 740px) 100vw, 65vw" />
        </div>
        <div className="jamool-cover-person">
          <Character id={world.hero} decorative sizes="(max-width: 740px) 52vw, 410px" />
        </div>
        <Glyph name="sparkle" className="jamool-cover-spark jamool-cover-spark-top" size={36} />
        <Glyph name="sparkle" className="jamool-cover-spark jamool-cover-spark-side" size={20} />
      </div>
      <div className="jamool-cover-copy">
        <p className="jamool-cover-world"><Glyph name="sparkle" size={14} /> عالم {world.name}</p>
        <h2 id="home-hero-title">{story.headline} <span>{story.accent}</span></h2>
        <p className="jamool-cover-description">{story.description}</p>
        <HeroAction href={world.href}>{story.action}</HeroAction>
      </div>
    </article>
  );
}

export function FriendsPortrait() {
  const artwork = illustrations.friendsGroup;
  return (
    <div className="jamool-opening-portrait">
      <Image src={artwork.src} width={artwork.width} height={artwork.height} sizes="(max-width: 740px) 85vw, 710px" alt="جمّول في الوسط ومعه مها وزيزو وثعلوب ونور" />
    </div>
  );
}
