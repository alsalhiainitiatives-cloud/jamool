import type { Metadata } from "next";
import { ThaaloobRunEntry } from "@/components/thaloob/run/Entry";

export const metadata: Metadata = {
  title: "ثعلوب وصائد الكنوز",
  description: "مغامرة جري ثلاثية الأبعاد مع ثعلوب عبر خمسة عوالم: اقفز وانزلق واجمع العملات والكنوز.",
};

export default function ThaaloobRunPage() {
  return <ThaaloobRunEntry />;
}
