import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { levels } from "@/data/treasure";
import { TreasureLevel } from "@/components/thaloob/treasure/TreasureLevel";

type Props = { params: Promise<{ level: string }> };

export function generateStaticParams() {
  return levels.map((l) => ({ level: String(l.id) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { level } = await params;
  const l = levels.find((x) => String(x.id) === level);
  return { title: l ? `${l.title} · سر الكنز المفقود` : "سر الكنز المفقود" };
}

export default async function LevelPage({ params }: Props) {
  const id = Number((await params).level);
  if (!levels.some((l) => l.id === id)) notFound();
  return <TreasureLevel id={id} />;
}
