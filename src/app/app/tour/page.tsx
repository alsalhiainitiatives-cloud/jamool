import type { Metadata } from "next";
import { TourReplay } from "@/components/app/TourReplay";

export const metadata: Metadata = { title: "جولة جمّول" };

export default function Page() {
  return <TourReplay />;
}
