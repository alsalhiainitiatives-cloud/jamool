"use client";

import Image from "next/image";
import Link from "next/link";
import { growthLevel, plantImage, plantOf, plots, stageInfo, stages } from "@/data/garden";
import { gardenValues, type GardenValue } from "@/data/maha";
import { useProgress } from "@/lib/progress";
import { useTended } from "@/lib/garden-tended";
import { cn } from "@/lib/cn";
import { Ambience } from "./Ambience";
import { At, BackArrow, MahaPoseImg, SceneBox, SceneStage, Sign, SoftRound } from "./Scene";

/**
 * The Values Garden: one painted garden with six beds. Every bed shows its
 * plant exactly as far as the child has grown it (soil → seed → seedling →
 * growing → mature), so the whole garden changes with real progress.
 */
export function ValuesGardenMap() {
  const p = useProgress();
  const tended = useTended();
  const levelOf = (v: GardenValue) => {
    const l = growthLevel(v.id, p.has);
    // a stage whose gardening moment wasn't played yet still shows the previous plant
    return l > 0 && !tended[`${v.id}:${stages[l - 1]}`] ? l - 1 : l;
  };
  const total = gardenValues.reduce((n, v) => n + growthLevel(v.id, p.has), 0);
  const max = gardenValues.length * 4;
  const done = gardenValues.filter((v) => growthLevel(v.id, p.has) === 4).length;
  const greeting = total === 0 ? "اختر حوضًا وازرع أول قيمة!" : done === 6 ? "حديقتك أزهرت كلها! أنت بستاني رائع." : "حديقتك تكبر كل يوم. أيّ قيمة نعتني بها اليوم؟";

  const beds = (kind: "wide" | "tall") =>
    gardenValues.map((v) => {
      const [x, y] = plots[v.id][kind];
      const level = levelOf(v);
      const real = growthLevel(v.id, p.has);
      const next = real < 4 ? stageInfo[stages[real]].label : "اكتملت";
      return (
        <At key={v.id} x={x} y={y} h={kind === "wide" ? "24%" : "15%"} className="group">
          <Link
            href={`/values/${v.id}`}
            aria-label={`${v.name}: ${plantOf[v.id].name}، المرحلة ${real} من ٤، التالي: ${next}`}
            className="relative flex h-full flex-col items-center outline-none"
          >
            <span aria-hidden className="absolute bottom-[4%] left-1/2 h-[16%] w-[110%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(255_240_200/0.7),transparent)] opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
            <Image src={plantImage(v.id, level)} alt="" width={480} height={680} sizes="240px" className={cn("relative h-full w-auto transition-transform duration-500 ease-[var(--ease-soft)] group-hover:-translate-y-1 group-hover:scale-[1.04]", level >= 3 && "anim-breeze")} />
            <span className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 translate-y-full flex-col items-center gap-1">
              <Sign className="text-sm sm:text-base" tone={v.deep}>{v.name}</Sign>
              <Dots level={real} color={v.color} />
            </span>
          </Link>
        </At>
      );
    });

  return (
    <SceneStage>
      <SceneBox src="/assets/maha3d/scenes/garden-wide.webp" kind="wide" priority>
        <Ambience butterflies={3} fall="blossom" count={5} glints={[[44, 49], [56, 53], [62, 48]]} sun={70} />
        {beds("wide")}
        <At x={7} y={101} h="32%" className="pointer-events-none">
          <MahaPoseImg pose="wave" sizes="300px" className="anim-breeze" />
        </At>
      </SceneBox>
      <SceneBox src="/assets/maha3d/scenes/garden-tall.webp" kind="tall" priority>
        <Ambience butterflies={2} fall="blossom" count={4} glints={[[12, 38], [28, 41]]} />
        {beds("tall")}
        <At x={52} y={99} h="17%" className="pointer-events-none">
          <MahaPoseImg pose="wave" sizes="200px" />
        </At>
      </SceneBox>

      <div className="absolute inset-x-4 top-4 z-10 flex items-start justify-between gap-3 sm:inset-x-6 sm:top-6">
        <SoftRound label="عالم مها" href="/art">
          <BackArrow />
        </SoftRound>
        <div className="rounded-[1.4rem] bg-[#FFF8EA]/92 px-5 py-2.5 text-center shadow-[0_8px_24px_-14px_rgb(32_48_44/0.5)] backdrop-blur">
          <h1 className="text-2xl font-extrabold text-[#176D65] sm:text-3xl">حديقة القيم</h1>
          <div className="mt-1 flex items-center gap-2" aria-label={`نمت الحديقة ${total} من ${max}`}>
            <span className="relative h-2.5 w-36 overflow-hidden rounded-full bg-[#C9DDB0]/70 sm:w-48">
              <span className="absolute inset-y-0 right-0 rounded-full bg-[#75A77A] transition-[width] duration-700" style={{ width: `${(total / max) * 100}%` }} />
            </span>
            <span className="text-sm font-bold tabular-nums text-[#20302C]/70">{total.toLocaleString("ar-EG")}/{max.toLocaleString("ar-EG")}</span>
          </div>
          <p className="mt-1.5 max-w-[22rem] text-sm font-bold text-[#20302C]/70 sm:text-base">{greeting}</p>
        </div>
        <span className="size-14 sm:size-16" aria-hidden />
      </div>
    </SceneStage>
  );
}

/** Four small leaves: one per stage the child has completed. */
function Dots({ level, color }: { level: number; color: string }) {
  return (
    <span className="flex gap-0.5 rounded-full bg-[#FFF8EA]/90 px-1.5 py-0.5" aria-hidden>
      {[0, 1, 2, 3].map((k) => (
        <svg key={k} width="14" height="14" viewBox="0 0 20 20">
          <path d="M10 18 C 3 14 2 6 10 2 C 18 6 17 14 10 18 Z" fill={k < level ? color : "#20302C"} fillOpacity={k < level ? 1 : 0.15} />
        </svg>
      ))}
    </span>
  );
}
