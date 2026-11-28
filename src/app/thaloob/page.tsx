import type { Metadata } from "next";
import { ThaloobTrain } from "@/components/thaloob/ThaloobTrain";

export const metadata: Metadata = { title: "عالم ثعلوب" };

export default function ThaloobPage() {
  return <ThaloobTrain />;
}
