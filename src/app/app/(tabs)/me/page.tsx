import type { Metadata } from "next";
import { MeView } from "@/components/app/MeView";

export const metadata: Metadata = { title: "ملفّي" };

export default function Page() {
  return <MeView />;
}
