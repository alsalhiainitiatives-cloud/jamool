import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountView } from "@/components/creative/AccountView";
import { Spinner } from "@/components/creative/ui";
import { PageBody } from "@/components/layout/Shell";

export const metadata: Metadata = { title: "حسابي", robots: { index: false } };

export default function AccountPage() {
  return (
    <PageBody>
      <Suspense fallback={<Spinner />}>
        <AccountView />
      </Suspense>
    </PageBody>
  );
}
