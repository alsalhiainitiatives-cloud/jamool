"use client";

import Image from "next/image";
import Link from "next/link";
import { growthLevel, plantImage, plantOf, stageInfo, stages } from "@/data/garden";
import { gardenValues, type GardenValue } from "@/data/maha";
import { useProgress } from "@/lib/progress";
import { useTended } from "@/lib/garden-tended";
import type { CSSProperties } from "react";
import { MahaInteriorHeader } from "./MahaInterior";

export function ValuesGardenMap() {
  const progress = useProgress();
  const tended = useTended();
  const total = gardenValues.reduce((count, value) => count + growthLevel(value.id, progress.has), 0);
  const max = gardenValues.length * stages.length;
  return (
    <section className="maha-interior maha-garden">
      <MahaInteriorHeader title="حديقة القيم" hint="اختر قيمة واعتنِ بنبتتها." art="garden" />
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <label htmlFor="maha-garden-progress" className="font-bold">نمو حديقتي</label>
        <progress id="maha-garden-progress" value={total} max={max} className="maha-growth h-2.5 w-32 overflow-hidden rounded-full sm:w-48" />
        <span className="text-[#504862]" dir="ltr">{total.toLocaleString("ar-EG")} / {max.toLocaleString("ar-EG")}</span>
      </div>
      <ul className="maha-tiles maha-garden-plots">
        {gardenValues.map((value: GardenValue) => {
          const level = growthLevel(value.id, progress.has);
          const shown = level > 0 && !tended[`${value.id}:${stages[level - 1]}`] ? level - 1 : level;
          const next = level < stages.length ? stageInfo[stages[level]].label : "اكتملت";
          return (
            <li key={value.id}>
              <Link href={`/values/${value.id}`} className="maha-tile h-full" style={{ "--maha-tint": value.light } as CSSProperties}>
                <Image src={plantImage(value.id, shown)} alt="" width={480} height={680} sizes="160px" />
                <strong style={{color: value.deep}}>{value.name}</strong>
                <small>{plantOf[value.id].name}</small>
                <small className="font-bold">{next}</small>
                <span className="flex gap-1" aria-label={`اكتملت ${level} من ${stages.length} مراحل`} role="img">
                  {stages.map((stage, index) => <span key={stage} className="size-2.5 rounded-[70%_20%]" style={{ background: index < level ? value.deep : "#201c3d24" }} />)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
