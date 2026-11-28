import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ColoringBoard } from "@/components/maha/ColoringBoard";
import { drawingById } from "@/data/coloring";
import { gardenValues, valueById } from "@/data/maha";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return gardenValues.map((v) => ({ id: v.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = valueById((await params).id);
  return { title: v ? `لوّن: ${v.name}` : "تلوين" };
}

export default async function ValueColorPage({ params }: Props) {
  const v = valueById((await params).id);
  const d = v && drawingById(v.page);
  if (!v || !d) notFound();
  return <ColoringBoard drawing={d} backHref={`/values/${v.id}`} />;
}
