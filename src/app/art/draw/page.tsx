import type { Metadata } from "next";
import { DrawStudio } from "@/components/maha/DrawStudio";

export const metadata: Metadata = { title: "ارسم مع مها" };

export default function DrawPage() {
  return <DrawStudio />;
}
