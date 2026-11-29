import type { Metadata } from "next";
import { BackLink } from "@/components/creative/BackLink";
import { ReviewConsole } from "@/components/creative/ReviewConsole";
import { PageBody, SectionShell } from "@/components/layout/Shell";

export const metadata: Metadata = { title: "لوحة فريق المسابقات", robots: { index: false } };

export default function ReviewPage() {
  return (
    <SectionShell section="competitions">
      <PageBody>
        <BackLink href="/competitions/creative" label="المسابقات الإبداعية" />
        <ReviewConsole />
      </PageBody>
    </SectionShell>
  );
}
