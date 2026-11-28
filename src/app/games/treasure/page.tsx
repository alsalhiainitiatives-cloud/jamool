import type { Metadata } from "next";
import { TreasureMap } from "@/components/thaloob/treasure/TreasureMap";

export const metadata: Metadata = { title: "ثعلوب وسر الكنز المفقود" };

export default function TreasurePage() {
  return <TreasureMap />;
}
