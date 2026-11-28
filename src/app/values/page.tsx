import type { Metadata } from "next";
import { ValuesGardenMap } from "@/components/maha/ValuesGardenMap";

export const metadata: Metadata = { title: "حديقة القيم" };

export default function ValuesPage() {
  return <ValuesGardenMap />;
}
