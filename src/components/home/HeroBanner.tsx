import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Character } from "@/components/brand/Character";
import { WorldIcon } from "@/components/ui/WorldIcon";
import type { World } from "@/data/worlds";
import { illustrations, type CharacterId } from "@/lib/brand-assets";

const worldIntros: Record<CharacterId, { headline: string; accent: string; description: string; action: string }> = {
  jamool: {
    headline: "حكاياتٌ تقرؤها", accent: "وعوالم تكتشفها",
    description: "تصفّح القصص المصوّرة، واستمع إلى حكاية، وشاهد لحظات من عالم جمّول.",
    action: "تصفّح عالم جمّول",
  },
  thaloob: {
    headline: "العب وفكّر", accent: "وتحدَّ نفسك",
    description: "اكتشف الألعاب والألغاز، وجرّب التحديات الثقافية، وتصفّح مسابقات الجمعية في عالم ثعلوب.",
    action: "استكشف عالم ثعلوب",
  },
  zizou: {
    headline: "من فكرة صغيرة", accent: "إلى حكاية كاملة",
    description: "ابتكر قصة مصوّرة، أو كن بطل حكاية من المكتبة، أو حوّل خيالك إلى فيلم.",
    action: "ادخل استوديو زيزو",
  },
  noor: {
    headline: "استمع وتعلّم", accent: "مع نور",
    description: "استمع إلى قصار السور وردّدها، وتعرّف على الحروف والأعداد خطوة بخطوة.",
    action: "اكتشف عالم نور",
  },
  maha: {
    headline: "ارسم ولوّن", accent: "وازرع القيم",
    description: "جرّب الرسم والتلوين في مرسم مها، واكتشف القيم وأنشطتها في حديقتها.",
    action: "استكشف عالم مها",
  },
};

export function HeroAction({ href, children }: { href: string; children: string }) {
  return (
    <Link className="jamool-hero-action" href={href}>
      {children}
      <span><WorldIcon name="forward" size={19} /></span>
    </Link>
  );
}

export function HeroBanner({ world }: { world: World }) {
  const story = worldIntros[world.hero];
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
        <WorldIcon name="sparkle" className="jamool-cover-spark jamool-cover-spark-top" size={36} />
        <WorldIcon name="sparkle" className="jamool-cover-spark jamool-cover-spark-side" size={20} />
      </div>
      <div className="jamool-cover-copy">
        <p className="jamool-cover-world"><WorldIcon name="sparkle" size={14} /> عالم {world.name}</p>
        <h2 id="home-hero-title"><span>{story.headline}</span> <span>{story.accent}</span></h2>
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
