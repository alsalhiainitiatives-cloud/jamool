import type { Metadata } from "next";
import { PageBody, SectionShell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/Button";
import { BackPill } from "@/components/surahs/SpaceStage";
import { NumbersGalaxy } from "@/components/surahs/SurahGalaxy";

export const metadata: Metadata = { title: "الأعداد" };

export default function Page() {
  return (
    <SectionShell section="surahs">
      <PageBody className="pt-6 sm:pt-8">
        <div className="mb-4">
          <BackPill href="/noor" label="عالم نور" />
        </div>
        <NumbersGalaxy />
        <div className="mt-6 flex justify-center">
          <Button href="/learn?tab=numbers" variant="soft" size="lg">
            تحدَّ نفسك: ألعاب العدّ
          </Button>
        </div>
      </PageBody>
    </SectionShell>
  );
}
