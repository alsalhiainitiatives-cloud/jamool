import type { Metadata } from "next";
import { LibraryView } from "@/components/app/LibraryView";

export const metadata: Metadata = { title: "المكتبة" };

export default function Page() {
  return <LibraryView />;
}
