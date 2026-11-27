import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageBody, SectionShell } from "@/components/layout/Shell";
import { LetterJourney } from "@/components/alphabet/Journeys";
import { PilotLesson } from "@/components/alphabet/PilotLesson";
import { lessons } from "@/data/pilot";
import { letterProgressId } from "@/data/noor";
import { LandingHeader, PlanetHops, SpaceStage } from "@/components/surahs/SpaceStage";
import { letters } from "@/data/letters";
import { planetPalette } from "@/data/noor";
import { toIndic } from "@/data/surahs";

type Props = { params: Promise<{ n: string }> };
const at = (n: string) => (/^\d+$/.test(n) ? Number(n) - 1 : -1);

export function generateStaticParams() {
  return letters.map((_, i) => ({ n: String(i + 1) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = letters[at((await params).n)];
  return { title: l ? `حرف ال${l.name}` : "حرف" };
}

export default async function Page({ params }: Props) {
  const i = at((await params).n);
  const letter = letters[i];
  if (!letter) notFound();
  const hop = (j: number) =>
    letters[j] ? { href: `/noor/letters/${j + 1}`, label: `حرف ال${letters[j].name}`, look: planetPalette[j % planetPalette.length] } : undefined;
  return (
    <SectionShell section="surahs">
      <PageBody className="pt-6 sm:pt-8">
        <SpaceStage back={{ href: "/noor/letters", label: "العودة إلى المجرّة" }}>
          <LandingHeader
            look={planetPalette[i % planetPalette.length]}
            glyph={letter.char}
            eyebrow={`الحرف ${toIndic(i + 1)} من ${toIndic(letters.length)}`}
            title={`حرف ال${letter.name}`}
          />
          <div className="mx-auto max-w-4xl">
            {lessons[`letters/${i + 1}`] ? <PilotLesson lesson={lessons[`letters/${i + 1}`]} progressId={letterProgressId(i)} /> : <LetterJourney key={i} letter={letter} index={i} />}
          </div>
          <PlanetHops prev={hop(i - 1)} next={hop(i + 1)} />
        </SpaceStage>
      </PageBody>
    </SectionShell>
  );
}
