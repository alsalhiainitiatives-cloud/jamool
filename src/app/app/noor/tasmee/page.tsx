import type { Metadata } from "next";
import { SectionShell } from "@/components/layout/Shell";
import { SurahGalaxy } from "@/components/surahs/SurahGalaxy";
import { QuranInfo } from "@/app/noor/NoorFooterNotes";

export const metadata: Metadata = { title: "تسميع الآيات" };

/** Full-screen galaxy inside the app: it owns the whole screen and goes back to the Library. */
export default function Page() {
  return (
    <SectionShell section="surahs">
      <SurahGalaxy mode="tasmee" back={{ href: "/app/library?tab=surahs", label: "المكتبة" }} info={<QuranInfo />} />
    </SectionShell>
  );
}
