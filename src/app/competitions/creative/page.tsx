import type { Metadata } from "next";
import { CreativeHub } from "@/components/creative/Hub";
import { PageHero } from "@/components/layout/PageHero";
import { PageBody, SectionShell } from "@/components/layout/Shell";

export const metadata: Metadata = { title: "المسابقات الإبداعية", description: "مسابقات الرسم والقصة والتصوير والفيديو للأطفال: شارك بعملك وصوّت لأجمل الأعمال." };

export default function CreativeCompetitionsPage() {
  return (
    <SectionShell section="competitions">
      <PageHero
        section="competitions"
        title="المسابقات الإبداعية"
        eyebrow="مسابقات الجمعية للأطفال"
        lead="ارسم، واكتب، وصوّر، واعرض موهبتك. ارفع عملك، ودع الجمهور ولجنة التحكيم يختارون الأجمل."
        guide="thaloob"
        greeting="أرِني إبداعك يا بطل!"
        back={{ href: "/thaloob", label: "عالم ثعلوب" }}
      />
      <PageBody>
        <CreativeHub />
      </PageBody>
    </SectionShell>
  );
}
