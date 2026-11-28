import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ColoringBoard } from "@/components/maha/ColoringBoard";
import { drawingById, drawings } from "@/data/coloring";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return drawings.map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: drawingById((await params).id)?.name ?? "تلوين" };
}

export default async function ColorOnePage({ params }: Props) {
  const d = drawingById((await params).id);
  if (!d) notFound();
  return <ColoringBoard drawing={d} />;
}
