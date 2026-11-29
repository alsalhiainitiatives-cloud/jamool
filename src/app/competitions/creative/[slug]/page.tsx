import type { Metadata } from "next";
import { BackLink } from "@/components/creative/BackLink";
import { CompetitionView } from "@/components/creative/CompetitionView";
import { PageBody, SectionShell } from "@/components/layout/Shell";

export const metadata: Metadata = { title: "مسابقة إبداعية" };

export default async function CompetitionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <SectionShell section="competitions">
      <PageBody>
        <BackLink href="/competitions/creative" label="كل المسابقات" />
        <CompetitionView slug={slug} />
      </PageBody>
    </SectionShell>
  );
}
