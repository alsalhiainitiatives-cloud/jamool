import type { Metadata } from "next";
import { SectionShell } from "@/components/layout/Shell";
import { NumbersGalaxy } from "@/components/surahs/SurahGalaxy";

export const metadata: Metadata = { title: "الأعداد" };

export default function Page() {
  return (
    <SectionShell section="surahs">
      <NumbersGalaxy back={{ href: "/noor", label: "عالم نور" }} />
    </SectionShell>
  );
}
