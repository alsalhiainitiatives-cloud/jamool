import type { Metadata } from "next";
import { SectionShell } from "@/components/layout/Shell";
import { LettersGalaxy } from "@/components/surahs/SurahGalaxy";

export const metadata: Metadata = { title: "أحرف الهجاء" };

export default function Page() {
  return (
    <SectionShell section="surahs">
      <LettersGalaxy back={{ href: "/noor", label: "عالم نور" }} />
    </SectionShell>
  );
}
