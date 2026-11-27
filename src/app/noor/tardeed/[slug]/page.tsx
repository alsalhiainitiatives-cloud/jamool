import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageBody, SectionShell } from "@/components/layout/Shell";
import { LandingHeader, PlanetHops, SpaceStage } from "@/components/surahs/SpaceStage";
import { TardeedPlayer } from "@/components/surahs/TardeedPlayer";
import { journey, planetLooks, surahBySlug, surahs, systemOf, toIndic } from "@/data/surahs";
import { QuranNotes } from "../../NoorFooterNotes";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return surahs.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const surah = surahBySlug((await params).slug);
  return { title: surah ? `ترديد سورة ${surah.name}` : "سورة" };
}

export default async function Page({ params }: Props) {
  const surah = surahBySlug((await params).slug);
  if (!surah) notFound();
  const i = journey.indexOf(surah);
  const hop = (s?: (typeof journey)[number]) => (s ? { href: `/noor/tardeed/${s.slug}`, label: `سورة ${s.name}`, look: planetLooks[s.slug] } : undefined);
  const sys = systemOf(surah.slug);

  return (
    <SectionShell section="surahs">
      <PageBody className="pt-6 sm:pt-8">
        <SpaceStage back={{ href: "/noor/tardeed", label: "العودة إلى المجرّة" }}>
          <LandingHeader
            look={planetLooks[surah.slug]}
            eyebrow={`ترديد · ${sys.name}`}
            title={`سورة ${surah.name}`}
            chips={[surah.revelation, `${toIndic(surah.ayahs.length)} آيات`]}
          />
          <div className="mx-auto mt-6 max-w-4xl">
            <TardeedPlayer surah={surah} onDoneHref={`/noor/tasmee/${surah.slug}`} />
          </div>
          <PlanetHops prev={hop(journey[i - 1])} next={hop(journey[i + 1])} />
        </SpaceStage>
        <QuranNotes />
      </PageBody>
    </SectionShell>
  );
}
