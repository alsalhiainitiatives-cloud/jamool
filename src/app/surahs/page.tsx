import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { PageBody, SectionShell } from "@/components/layout/Shell";
import { SurahGalaxy } from "@/components/surahs/SurahGalaxy";
import { Note } from "@/components/ui/States";
import { surahSource } from "@/data/surahs";

export const metadata: Metadata = { title: "قصار السور" };

export default function SurahsPage() {
  return (
    <SectionShell section="surahs">
      <PageHero
        section="surahs"
        lead="رحلة بين الكواكب: كل سورة كوكب صغير، نقرؤها ثم نردّدها ثم نحفظها آية آية."
        greeting="اختر كوكبًا، ولنبدأ الرحلة!"
      />
      <PageBody className="pt-4 sm:pt-6">
        <SurahGalaxy />
        <div className="mt-10 grid max-w-3xl gap-3">
          <Note>
            مصدر النص: {surahSource.text} (<bdi dir="ltr">{surahSource.url}</bdi>)، وقد أُدرج كما هو دون أي تعديل. يُراجَع العرض من جهة شرعية مختصة قبل الإطلاق.
          </Note>
          <Note>التلاوة الصوتية غير متاحة حاليًا، وستُضاف من تسجيلات معتمدة وموثوقة.</Note>
        </div>
      </PageBody>
    </SectionShell>
  );
}
