import type { Metadata } from "next";
import { MahaWorld } from "@/components/maha/MahaWorld";

export const metadata: Metadata = { title: "عالم مها" };

export default function ArtPage() {
  return <MahaWorld />;
}
