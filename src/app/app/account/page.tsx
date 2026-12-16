import type { Metadata } from "next";
import { AccountScreen } from "@/components/app/AccountScreen";

export const metadata: Metadata = { title: "حسابي", robots: { index: false } };

export default function Page() {
  return <AccountScreen />;
}
