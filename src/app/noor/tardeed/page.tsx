import type { Metadata } from "next";
import { PageBody, SectionShell } from "@/components/layout/Shell";
import { BackPill } from "@/components/surahs/SpaceStage";
import { SurahGalaxy } from "@/components/surahs/SurahGalaxy";
import { QuranNotes } from "../NoorFooterNotes";

export const metadata: Metadata = { title: "ترديد الآيات" };

export default function Page() {
  return (
    <SectionShell section="surahs">
      <PageBody className="pt-6 sm:pt-8">
        <div className="mb-4">
          <BackPill href="/noor" label="عالم نور" />
        </div>
        <SurahGalaxy mode="tardeed" />
        <QuranNotes />
      </PageBody>
    </SectionShell>
  );
}
