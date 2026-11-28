import type { Metadata } from "next";
import { JamoolWorld } from "@/components/jamool/JamoolWorld";

export const metadata: Metadata = { title: "عالم جمّول" };

export default function StoriesPage() {
  return <JamoolWorld />;
}
