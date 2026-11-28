import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Character } from "@/components/brand/Character";
import { Glyph } from "@/components/ui/Glyph";
import type { World } from "@/data/worlds";
import type { CharacterId } from "@/lib/brand-assets";

type Cover = {
  title: [string, string];
  description: string;
  action: string;
  related: { label: string; href: string };
};

const covers: Record<CharacterId, Cover> = {
  jamool: {
    title: ["افتح كتابًا،", "تبدأ المغامرة!"],
    description: "اسمع حكاية، واقرأ مع جمّول، وسافر بخيالك إلى أماكن لم تزرها من قبل.",
    action: "ادخل عالم الحكايات",
    related: { label: "حكايات مسموعة", href: "/stories/listen/jamool-and-the-lost-star" },
  },
  thaloob: {
    title: ["لغزٌ وراء لغز،", "أين الكنز؟"],
    description: "اتبع الخريطة مع ثعلوب، واختبر ذاكرتك وسرعة تفكيرك وأنت تلعب.",
    action: "انطلق إلى التحدّي",
    related: { label: "مكتبة الألعاب", href: "/games" },
  },
  zizou: {
    title: ["تخيّل حكاية،", "وكن بطلها!"],
    description: "مع زيزو، تبدأ بفكرة وتختار الرسم وصوت الراوي، وقد تصبح حكايتك فيلمًا.",
    action: "ادخل استوديو زيزو",
    related: { label: "فيلمك القصصي", href: "/ai#film" },
  },
  noor: {
    title: ["مع نور،", "لكل حرفٍ مدار"],
    description: "ردّد الآيات، واكتشف الحروف والأعداد في رحلة بين مجرّات نور.",
    action: "اكتشف مجرّات نور",
    related: { label: "ردّد الآيات", href: "/noor/tardeed" },
  },
  maha: {
    title: ["ريشةٌ في يدك،", "وعالمٌ من الألوان"],
    description: "ارسم ولوّن مع مها، واعتنِ بحديقة تنمو فيها القيم كما تنمو الأزهار.",
    action: "ادخل مرسم مها",
    related: { label: "حديقة القيم", href: "/values" },
  },
};

export function HeroBanner({ world }: { world: World }) {
  const cover = covers[world.hero];
  const initial = world.hero === "jamool";
  const style = { "--cover-accent": world.light, "--cover-action": world.color } as CSSProperties;

  return (
    <article id="home-hero-cover" className={`jamool-cover jamool-cover--${world.hero}`} aria-labelledby="home-hero-title" style={style}>
      <div className="jamool-cover-scene" aria-hidden="true">
        <Image
          src={`/assets/scenes/${world.hero}.webp`}
          alt=""
          fill
          preload={initial}
          loading={initial ? undefined : "eager"}
          sizes="(min-width: 1472px) 1400px, 100vw"
          className="jamool-cover-landscape"
        />
      </div>
      <div className="jamool-cover-art" aria-hidden="true">
        <div className="jamool-cover-character">
          <Character id={world.hero} decorative priority={initial} sizes="(min-width: 1024px) 440px, (min-width: 740px) 42vw, 54vw" />
        </div>
      </div>
      <div className="jamool-cover-copy">
        <p className="jamool-cover-name"><span /> عالم {world.name}</p>
        <h2 id="home-hero-title">
          {cover.title[0]}
          <span>{cover.title[1]}</span>
        </h2>
        <p className="jamool-cover-description">{cover.description}</p>
        <div className="jamool-cover-actions">
          <Link className="jamool-cover-primary" href={world.href}>{cover.action}<Glyph name="forward" size={20} /></Link>
          <Link className="jamool-cover-related" href={cover.related.href}>{cover.related.label}</Link>
        </div>
      </div>
    </article>
  );
}
