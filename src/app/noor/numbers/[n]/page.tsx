import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageBody, SectionShell } from "@/components/layout/Shell";
import { NumberJourney } from "@/components/alphabet/Journeys";
import { PilotLesson } from "@/components/alphabet/PilotLesson";
import { lessons } from "@/data/pilot";
import { numberProgressId } from "@/data/noor";
import { LandingHeader, PlanetHops, SpaceStage } from "@/components/surahs/SpaceStage";
import { numbers } from "@/data/letters";
import { planetPalette } from "@/data/noor";

type Props = { params: Promise<{ n: string }> };
const find = (n: string) => numbers.find((x) => String(x.value) === n);

export function generateStaticParams() {
  return numbers.map((n) => ({ n: String(n.value) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = find((await params).n);
  return { title: c ? `العدد ${c.name}` : "عدد" };
}

export default async function Page({ params }: Props) {
  const card = find((await params).n);
  if (!card) notFound();
  const hop = (v: number) => {
    const c = numbers.find((x) => x.value === v);
    return c ? { href: `/noor/numbers/${v}`, label: `العدد ${c.name}`, look: planetPalette[(v + 3) % planetPalette.length] } : undefined;
  };
  return (
    <SectionShell section="surahs">
      <PageBody className="pt-6 sm:pt-8">
        <SpaceStage back={{ href: "/noor/numbers", label: "العودة إلى المجرّة" }}>
          <LandingHeader look={planetPalette[(card.value + 3) % planetPalette.length]} glyph={card.indic} eyebrow="مجرّة الأعداد" title={`العدد ${card.name}`} />
          <div className="mx-auto max-w-4xl">
            {lessons[`numbers/${card.value}`] ? <PilotLesson lesson={lessons[`numbers/${card.value}`]} progressId={numberProgressId(card.value)} /> : <NumberJourney key={card.value} card={card} />}
          </div>
          <PlanetHops prev={hop(card.value - 1)} next={hop(card.value + 1)} />
        </SpaceStage>
      </PageBody>
    </SectionShell>
  );
}
