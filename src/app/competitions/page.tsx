import type { Metadata } from "next";
import { ChallengeHub } from "@/components/features/ChallengeHub";
import { BadgeMedal } from "@/components/features/BadgeMedal";
import { PageHero } from "@/components/layout/PageHero";
import { PageBody, SectionHeading, SectionShell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/Button";
import { badges } from "@/data/badges";

export const metadata: Metadata = { title: "المسابقات" };

export default function CompetitionsPage() {
  return (
    <SectionShell section="competitions">
      <PageHero section="competitions" />
      <PageBody>
        <section id="culture" className="scroll-mt-28">
          <SectionHeading eyebrow="متاحة الآن" title="تحديات تدريبية" lead="العب في أي وقت، وأعد المحاولة كما تشاء. هذه التحديات للتدريب والمتعة فقط." />
          <ChallengeHub />
        </section>

        <section id="creative" className="mt-20 scroll-mt-28">
          <SectionHeading eyebrow="المسابقات الرسمية" title="المسابقات الإبداعية" lead="مسابقات الرسم والقصة والتصوير والفيديو: شارك بعمل طفلك، وصوّت لأجمل الأعمال." />
          <Button href="/competitions/creative" size="lg">
            ادخل المسابقات الإبداعية
          </Button>
        </section>

        <section className="mt-20">
          <SectionHeading eyebrow="المكافآت" title="شارة بانتظارك" lead="أكمل أي تحدٍّ تدريبي لتحصل على شارة «نجم التحديات»، وتجدها في صفحة إنجازاتي." />
          <div className="flex flex-wrap items-center gap-8">
            <BadgeMedal badge={badges.find((b) => b.id === "challenger")!} earned preview />
            <Button href="/achievements" variant="soft">
              شاهد إنجازاتي
            </Button>
          </div>
        </section>
      </PageBody>
    </SectionShell>
  );
}
