import type { Metadata } from "next";
import { ColorGallery } from "@/components/maha/ColorGallery";

export const metadata: Metadata = { title: "لوّن مع مها" };

export default function ColorPage() {
  return <ColorGallery />;
}
