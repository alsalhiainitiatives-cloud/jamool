import type { Metadata } from "next";
import { PlayView } from "@/components/app/PlayView";

export const metadata: Metadata = { title: "ألعاب" };

export default function Page() {
  return <PlayView />;
}
