import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryBook } from "@/components/jamool/StoryBook";
import { stories, storyBySlug } from "@/data/stories";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return stories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const story = storyBySlug((await params).slug);
  return { title: story?.title ?? "قصة" };
}

export default async function StoryPage({ params }: Props) {
  const story = storyBySlug((await params).slug);
  if (!story) notFound();
  return <StoryBook story={story} />;
}
