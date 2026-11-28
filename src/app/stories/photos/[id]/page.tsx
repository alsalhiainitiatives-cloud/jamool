import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PhotoViewer } from "@/components/jamool/PhotoViewer";
import { itemById, library } from "@/data/jamool-library";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return library.filter((it) => it.kind === "photos").map((it) => ({ id: it.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: itemById((await params).id)?.title ?? "صور" };
}

export default async function PhotosPage({ params }: Props) {
  const item = itemById((await params).id);
  if (!item || item.kind !== "photos") notFound();
  return <PhotoViewer item={item} />;
}
