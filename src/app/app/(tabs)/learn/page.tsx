import type { Metadata } from "next";
import { LearnView } from "@/components/app/LearnView";

export const metadata: Metadata = { title: "تعلّم" };

export default function Page() {
  return <LearnView />;
}
