"use client";

import { WorldIcon as Glyph } from "@/components/ui/WorldIcon";
import { letters, numbers } from "@/data/letters";
import { letterProgressId, letterSystems, numberProgressId, numberSystems, planetPalette } from "@/data/noor";
import { journey, planetLooks, solarSystems, surahBySlug, surahProgressId, toIndic } from "@/data/surahs";
import { useProgress } from "@/lib/progress";
import { Gem, StatChip } from "./Hud";
import type { ReactNode } from "react";
import { OrbitGalaxy, type OrbitSystem } from "./OrbitGalaxy";

type Frame = { back?: { href: string; label: string }; info?: ReactNode };

export type SurahMode = "tardeed" | "tasmee";

const starsChip = (n: number) => <StatChip label="نجومك" value={n} icon={<Glyph name="star" size={26} className="text-saffron drop-shadow-[0_2px_0_#c98a12]" />} />;

function sumStars(done: Record<string, number>, prefixes: string[]) {
  return Object.entries(done).reduce((n, [id, s]) => (prefixes.some((p) => id.startsWith(p)) ? n + s : n), 0);
}

/** Surah map for the repeat (tardeed) and recite (tasmee) galaxies. */
export function SurahGalaxy({ mode, back, info }: { mode: SurahMode } & Frame) {
  const p = useProgress();
  const repeated = (slug: string) => p.has(surahProgressId.repeat(slug));
  const memorised = (slug: string) => p.has(surahProgressId.memorised(slug));
  const finished = mode === "tardeed" ? repeated : memorised;
  const next = journey.find((s) => !finished(s.slug)) ?? null;
  const started = journey.some((s) => finished(s.slug));

  const systems: OrbitSystem[] = solarSystems.map((sys) => ({
    id: sys.id,
    name: sys.name,
    tagline: sys.tagline,
    sun: sys.sun,
    bodies: sys.slugs.map((slug) => {
      const s = surahBySlug(slug)!;
      const status = memorised(slug) ? "gem" : repeated(slug) ? "star" : "new";
      return {
        key: slug,
        href: `/noor/${mode}/${slug}`,
        label: s.name,
        look: planetLooks[slug],
        status,
        ariaLabel: `سورة ${s.name}، ${toIndic(s.ayahs.length)} آيات${status === "gem" ? "، سمّعتها" : status === "star" ? "، ردّدتها" : ""}`,
      };
    }),
  }));

  return (
    <OrbitGalaxy
      back={back}
      info={info}
      label={mode === "tardeed" ? "خريطة ترديد الآيات" : "خريطة تسميع الآيات"}
      title={mode === "tardeed" ? "استمع وردّد الآيات" : "سمّع ما حفظت"}
      stats={
        <>
          {starsChip(sumStars(p.done, ["tardeed:", "hifz:"]))}
          <StatChip label={`سور سمّعتها من ${toIndic(journey.length)}`} value={journey.filter((s) => memorised(s.slug)).length} icon={<Gem size={26} />} />
        </>
      }
      systems={systems}
      nextKey={next?.slug}
      cta={next ? { href: `/noor/${mode}/${next.slug}`, text: `${started ? "تابع" : "ابدأ"}: سورة ${next.name}` } : null}
      doneMessage={mode === "tardeed" ? "ردّدت كل السور، أحسنت! 🌟" : "ما شاء الله! سمّعت كل السور 💎"}
    />
  );
}

export function LettersGalaxy({ back, info }: Frame) {
  const p = useProgress();
  const next = letters.findIndex((_, i) => !p.has(letterProgressId(i)));
  const systems: OrbitSystem[] = letterSystems.map((sys) => ({
    id: sys.id,
    name: sys.name,
    tagline: sys.tagline,
    sun: sys.sun,
    bodies: sys.items.map(({ index, letter }) => ({
      key: String(index),
      href: `/noor/letters/${index + 1}`,
      glyph: letter.char,
      look: planetPalette[index % planetPalette.length],
      status: p.has(letterProgressId(index)) ? "check" : "new",
      ariaLabel: `حرف ال${letter.name}`,
    })),
  }));
  const learned = letters.filter((_, i) => p.has(letterProgressId(i))).length;
  return (
    <OrbitGalaxy
      back={back}
      info={info}
      label="خريطة أحرف الهجاء"
      title="أحرف الهجاء"
      stats={starsChip(sumStars(p.done, ["harf:"]))}
      systems={systems}
      nextKey={next >= 0 ? String(next) : null}
      cta={next >= 0 ? { href: `/noor/letters/${next + 1}`, text: `${learned ? "تابع" : "ابدأ"}: حرف ال${letters[next].name}` } : null}
      doneMessage="تعرّفت على كل الحروف! 🌟"
    />
  );
}

export function NumbersGalaxy({ back, info }: Frame) {
  const p = useProgress();
  const next = numbers.find((n) => !p.has(numberProgressId(n.value)));
  const systems: OrbitSystem[] = numberSystems.map((sys) => ({
    id: sys.id,
    name: sys.name,
    tagline: sys.tagline,
    sun: sys.sun,
    bodies: sys.items.map((n) => ({
      key: String(n.value),
      href: `/noor/numbers/${n.value}`,
      glyph: n.indic,
      look: planetPalette[(n.value + 3) % planetPalette.length],
      status: p.has(numberProgressId(n.value)) ? "check" : "new",
      ariaLabel: `العدد ${n.name}`,
    })),
  }));
  return (
    <OrbitGalaxy
      back={back}
      info={info}
      label="خريطة الأعداد"
      title="الأعداد"
      stats={starsChip(sumStars(p.done, ["adad:"]))}
      systems={systems}
      nextKey={next ? String(next.value) : null}
      cta={next ? { href: `/noor/numbers/${next.value}`, text: `عُدّ معي: ${next.name}` } : null}
      doneMessage="عددت كل الكواكب! 🌟"
    />
  );
}
