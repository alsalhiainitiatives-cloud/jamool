import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ValueHome } from "@/components/maha/ValueHome";
import { gardenValues, valueById } from "@/data/maha";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return gardenValues.map((v) => ({ id: v.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: valueById((await params).id)?.name ?? "قيمة" };
}

export default async function ValuePage({ params }: Props) {
  const v = valueById((await params).id);
  if (!v) notFound();
  return <ValueHome id={v.id} />;
}
