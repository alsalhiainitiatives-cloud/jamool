import type { Metadata } from "next";
import { Suspense } from "react";
import { LibraryView } from "@/components/app/LibraryView";

export const metadata: Metadata = { title: "المكتبة" };

export default function Page() {
  return (
    <Suspense>
      <LibraryView />
    </Suspense>
  );
}
