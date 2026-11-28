import type { Metadata } from "next";
import { MathTug } from "@/components/thaloob/mathtug/MathTug";

export const metadata: Metadata = { title: "شدّ الحبل" };

export default function MathTugPage() {
  return <MathTug />;
}
