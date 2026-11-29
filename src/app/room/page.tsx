import type { Metadata } from "next";
import Link from "next/link";
import { AchievementsBoard } from "@/components/features/AchievementsBoard";
import { SimpleHero } from "@/components/layout/SimpleHero";
import { WorldIcon } from "@/components/ui/WorldIcon";

export const metadata: Metadata = { title: "غرفتي" };

export default function ChildRoom() {
  return (
    <>
      <SimpleHero eyebrow="غرفة الطفل" title="أهلًا بك في غرفتك!" lead="نجومك وشاراتك ومغامراتك المفضّلة في مكان واحد." character="jamool" />
      <div className="container-page py-10">
        <nav aria-label="اختصارات الغرفة" className="mb-9 flex flex-wrap gap-3">
          <Link href="/stories" className="chrome-shortcut"><WorldIcon name="story" /> اقرأ قصة</Link>
          <Link href="/games" className="chrome-shortcut"><WorldIcon name="game" /> اختر لعبة</Link>
          <Link href="/account" className="chrome-shortcut"><WorldIcon name="teammates" /> حساب ولي الأمر</Link>
        </nav>
        <AchievementsBoard />
        <p className="mt-8 text-ink/75">تُحفظ نجومك وشاراتك على هذا الجهاز.</p>
      </div>
    </>
  );
}
