"use client";

import Image from "next/image";
import Link from "next/link";
import { gardenValues } from "@/data/maha";
import { growthLevel } from "@/data/garden";
import { useProgress } from "@/lib/progress";
import { WorldIcon } from "@/components/ui/WorldIcon";
import { MahaPoseImg } from "./Scene";
import "./maha-world.css";

export function MahaWorld() {
  const progress = useProgress();
  const grown = gardenValues.reduce((count, value) => count + growthLevel(value.id, progress.has), 0);
  const total = gardenValues.length * 4;

  return (
    <section className="maha-world" aria-labelledby="maha-title">
      <div className="maha-world-inner">
        <div className="maha-world-intro">
          <Link href="/" aria-label="الصفحة الرئيسية" title="الصفحة الرئيسية" className="maha-world-home"><WorldIcon name="back" size={22} /></Link>
          <h1 id="maha-title">عالم <span>مها</span></h1>
          <p>ماذا تحب أن تصنع اليوم؟</p>
        </div>
        <div className="maha-world-portrait" aria-hidden="true">
          <span className="maha-world-portrait-halo" />
          <WorldIcon name="sparkle" size={28} className="maha-world-glint" />
          <WorldIcon name="sparkle" size={20} className="maha-world-glint maha-world-glint-small" />
          <MahaPoseImg pose="paint" priority sizes="(max-width: 700px) 155px, 220px" className="maha-world-maha" />
        </div>
        <nav aria-label="وجهات عالم مها" className="maha-world-places">
          <Place kind="studio" href="/art/studio" label="مرسم مها" hint="ارسم ولوّن بألوانك المفضّلة" height={692} />
          <Place kind="garden" href="/values" label="حديقة القيم" hint={grown > 0 ? `نمو الحديقة: ${grown.toLocaleString("ar-SA")} من ${total.toLocaleString("ar-SA")}` : "ازرع أول قيمة في حديقتك"} height={621} />
        </nav>
      </div>
    </section>
  );
}

function Place({ kind, href, label, hint, height }: { kind: "studio" | "garden"; href: string; label: string; hint: string; height: number }) {
  return (
    <Link href={href} className="maha-world-place" data-kind={kind}>
      <div className="maha-world-place-copy">
        <h2>{label}</h2>
        <p>{hint}</p>
        <span className="maha-world-arrow" aria-hidden="true"><WorldIcon name="forward" size={22} /></span>
      </div>
      <div className="maha-world-art">
        <Image src={`/assets/maha3d/modern/${kind}.webp`} alt="" width={720} height={height} sizes="(max-width: 700px) 36vw, 245px" />
      </div>
    </Link>
  );
}
