import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryBook } from "@/components/jamool/StoryBook";
import { gardenValues, valueById } from "@/data/maha";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return gardenValues.map((v) => ({ id: v.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: valueById((await params).id)?.story.title ?? "قصة" };
}

export default async function ValueStoryPage({ params }: Props) {
  const v = valueById((await params).id);
  if (!v) notFound();
  return <StoryBook worldIcons readingSurface="garden" story={v.story} game={v.game} homeHref={`/values/${v.id}`} />;
}
