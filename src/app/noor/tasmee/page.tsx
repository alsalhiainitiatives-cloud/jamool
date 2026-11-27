import type { Metadata } from "next";
import { SectionShell } from "@/components/layout/Shell";
import { SurahGalaxy } from "@/components/surahs/SurahGalaxy";
import { QuranInfo } from "../NoorFooterNotes";

export const metadata: Metadata = { title: "تسميع الآيات" };

export default function Page() {
  return (
    <SectionShell section="surahs">
      <SurahGalaxy mode="tasmee" back={{ href: "/noor", label: "عالم نور" }} info={<QuranInfo />} />
    </SectionShell>
  );
}
