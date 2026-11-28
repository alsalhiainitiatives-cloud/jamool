import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AudioListen } from "@/components/jamool/AudioListen";
import { audioBySlug, library } from "@/data/jamool-library";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return library.filter((it) => it.kind === "audio" && it.story).map((it) => ({ id: it.story! }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: audioBySlug((await params).id)?.title ?? "حكاية مسموعة" };
}

export default async function ListenPage({ params }: Props) {
  const item = audioBySlug((await params).id);
  if (!item) notFound();
  return <AudioListen item={item} />;
}
