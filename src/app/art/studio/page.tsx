import type { Metadata } from "next";
import { StudioScene } from "@/components/maha/StudioScene";

export const metadata: Metadata = { title: "مرسم مها" };

export default function StudioPage() {
  return <StudioScene />;
}
