import type { Metadata } from "next";
import { PageBody, SectionShell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/Button";
import { BackPill } from "@/components/surahs/SpaceStage";
import { LettersGalaxy } from "@/components/surahs/SurahGalaxy";

export const metadata: Metadata = { title: "أحرف الهجاء" };

export default function Page() {
  return (
    <SectionShell section="surahs">
      <PageBody className="pt-6 sm:pt-8">
        <div className="mb-4">
          <BackPill href="/noor" label="عالم نور" />
        </div>
        <LettersGalaxy />
        <div className="mt-6 flex justify-center">
          <Button href="/learn?tab=letters" variant="soft" size="lg">
            تحدَّ نفسك: ألعاب الحروف
          </Button>
        </div>
      </PageBody>
    </SectionShell>
  );
}
