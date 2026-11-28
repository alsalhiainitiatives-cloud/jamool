import type { Metadata } from "next";
import { ThaloobGateway } from "@/components/thaloob/ThaloobGateway";

export const metadata: Metadata = { title: "عالم ثعلوب" };

export default function ThaloobPage() {
  return <ThaloobGateway />;
}
