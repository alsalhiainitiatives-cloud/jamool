import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CommunityBook } from "@/components/zizou/CommunityBook";
import "../../../ai/zizou.css";

export const metadata: Metadata = { title: "كتاب مصوّر من عالم زيزو" };

export default async function CommunityStoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)) notFound();
  return <div className="zz-page"><CommunityBook id={id} /></div>;
}
