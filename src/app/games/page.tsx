import type { Metadata } from "next";
import { GamesWorld } from "@/components/thaloob/GamesWorld";

export const metadata: Metadata = { title: "عالم الألعاب" };

export default function GamesPage() {
  return <GamesWorld />;
}
