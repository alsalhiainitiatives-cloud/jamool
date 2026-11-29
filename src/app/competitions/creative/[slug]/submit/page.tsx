import type { Metadata } from "next";
import { BackLink } from "@/components/creative/BackLink";
import { SubmitWizard } from "@/components/creative/SubmitWizard";
import { PageBody, SectionShell } from "@/components/layout/Shell";

export const metadata: Metadata = { title: "شارك في المسابقة" };

export default async function SubmitPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <SectionShell section="competitions">
      <PageBody>
        <BackLink href={`/competitions/creative/${slug}`} label="المسابقة" />
        <SubmitWizard slug={slug} />
      </PageBody>
    </SectionShell>
  );
}
