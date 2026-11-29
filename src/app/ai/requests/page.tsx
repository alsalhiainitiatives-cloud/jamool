import type { Metadata } from "next";
import { StoryQueue } from "@/components/zizou/StoryQueue";
import "../zizou.css";

export const metadata: Metadata = { title: "إدارة طلبات الحكايات", robots: { index: false, follow: false } };

export default function StoryRequestsPage() {
  return <div className="zz-page"><StoryQueue /></div>;
}
