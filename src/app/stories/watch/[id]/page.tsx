import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VideoWatch } from "@/components/jamool/VideoWatch";
import { itemById, library } from "@/data/jamool-library";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return library.filter((it) => it.kind === "video").map((it) => ({ id: it.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: itemById((await params).id)?.title ?? "فيديو" };
}

export default async function WatchPage({ params }: Props) {
  const item = itemById((await params).id);
  if (!item || item.kind !== "video") notFound();
  return <VideoWatch item={item} />;
}
