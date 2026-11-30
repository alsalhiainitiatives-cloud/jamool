"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { Character } from "@/components/brand/Character";
import { StoryGame } from "@/components/jamool/StoryGame";
import { useArabicVoice } from "@/components/jamool/voice";
import { growthLevel, harvestImage, plantImage, plantOf, stageInfo, stageKey, stages, type Stage } from "@/data/garden";
import { valueById, type ValueId } from "@/data/maha";
import { badges } from "@/data/badges";
import { markTended, useTended } from "@/lib/garden-tended";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/cn";
import { useReward, type RewardResult } from "@/components/jamool/Reward";
import { Ambience, Crumbs, GrowBurst } from "./Ambience";
import { MahaInteriorHeader } from "./MahaInterior";
import { GardenMoment } from "./GardenMoment";
import { At, MahaPoseImg, PrimaryAction } from "./Scene";
import { ActivitySheet, ChallengeActivity, SequenceActivity } from "./StageActivities";

const toolImg: Record<Stage, string> = {
  plant: "/assets/maha3d/items/trowel.webp",
  water: "/assets/maha3d/items/can.webp",
  nurture: "/assets/maha3d/items/gloves.webp",
  harvest: "/assets/maha3d/items/basket.webp",
};

/**
 * One value's bed. The plant is the hero of the screen and shows the real
 * growth reached. Maha says what comes next, one gold button starts the
 * stage's learning activity, and when it is finished the matching gardening
 * moment (dig, water, weed, pick) grows the plant right there.
 */
export function ValueHome({ id }: { id: ValueId }) {
  const v = valueById(id)!;
  const p = useProgress();
  const tended = useTended();
  const reward = useReward();
  const voice = useArabicVoice();
  const [sheet, setSheet] = useState<Stage | null>(null);
  const [celebrate, setCelebrate] = useState<RewardResult | null>(null);
  const [grewAt, setGrewAt] = useState<number | null>(null);
  const [harvestResult, setHarvestResult] = useState<RewardResult | null>(null);
  const [poke, setPoke] = useState(0);

  const real = growthLevel(id, p.has);
  const pending: Stage | null = real > 0 && !tended[`${id}:${stages[real - 1]}`] ? stages[real - 1] : null;
  // during the harvest the plant is already mature; other moments show the plant before it grows
  const shown = pending === "harvest" ? 4 : pending ? real - 1 : real;
  const next: Stage | null = real < 4 ? stages[real] : null;
  const plant = plantOf[id];

  const guide = pending
    ? { plant: "أحسنت! خذ المجرفة واغرس البذرة.", water: "البذرة عطشى، اسقِها بالمرشّة.", nurture: "نظّف الحوض من الأعشاب واليابس.", harvest: `حان القطاف! ضع ${plant.harvest} في السلّة.` }[pending]
    : next === "plant"
      ? `لنزرع بذرة ${v.name}! نبدأ بقصة قصيرة.`
      : next === "water"
        ? "رتّب الصور لنسقي البذرة."
        : next === "nurture"
          ? "ساعد النبتة لتكبر: ماذا تفعل لو…؟"
          : next === "harvest"
            ? `نبتتك كبرت! جرّب ${v.name} في بيتك.`
            : `${plant.name} ${plant.kind === "flower" ? "أزهرت" : "أثمرت"} في حديقتك. أحسنت!`;

  const start = () => {
    if (!next) return;
    if (next === "plant") return; // a link (the story)
    setSheet(next);
  };

  const finishMoment = () => {
    if (!pending) return;
    markTended(`${id}:${pending}`);
    setGrewAt(real);
    if (pending === "harvest") setCelebrate(harvestResult ?? { stars: 3, points: 0, first: false, unlocked: [] });
  };

  const plantNode = (
    <At x={52} y={88} h="64%" className="z-[5]">
      {/* a tap gives the plant a happy jiggle and shakes off a few leaves */}
      <button type="button" onClick={() => setPoke((n) => n + 1)} aria-label={`${plant.name}: المرحلة ${shown} من ٤`} className="relative block h-full outline-none" disabled={!!pending}>
        <span key={`${shown}-${poke}`} className={cn("block h-full", poke > 0 && grewAt !== shown && "anim-jelly")}>
          <Image src={plantImage(id, shown)} alt="" width={540} height={700} sizes="(orientation: portrait) 80vw, 40vw" priority className={cn("h-full w-auto drop-shadow-[0_14px_12px_rgb(60_40_10/0.22)]", grewAt === shown ? "anim-grow" : shown >= 3 && "anim-breeze")} />
        </span>
        {poke > 0 && shown >= 2 ? (
          <span key={`l${poke}`} className="absolute inset-x-0 top-[20%] h-1/2">
            <Crumbs src={plant.kind === "flower" ? "petal-rose" : "leaf"} n={4} spread={5} />
          </span>
        ) : null}
        {grewAt === shown ? <GrowBurst key={`g${grewAt}`} /> : null}
      </button>
    </At>
  );

  return (
    <section className="maha-interior maha-value">
      <div className="maha-value-guide">
        <MahaInteriorHeader title={v.name} hint={v.meaning} back="/values" />
        <ol className="mb-4 mt-5 flex flex-wrap items-center gap-1.5 sm:gap-2" aria-label="مراحل النمو">
          {stages.map((s, k) => {
            const done = k < real;
            const now = k === real;
            return (
              <li key={s} className="flex items-center gap-1.5 sm:gap-2">
                {k ? <span aria-hidden className={cn("h-0.5 w-3 rounded-full sm:w-5", done ? "bg-[#75A77A]" : "bg-[#20302C]/15")} /> : null}
                <span className={cn("flex items-center gap-1 rounded-full py-1 pe-2.5 ps-1 text-xs font-extrabold sm:text-sm", done ? "bg-[#C9DDB0]/70 text-[#20302C]" : now ? "bg-[#e9defa] text-[#20302C]" : "bg-[#20302C]/5 text-[#504862]")} aria-current={now ? "step" : undefined}>
                  <Image src={toolImg[s]} alt="" width={120} height={120} className={cn("size-6 object-contain", !done && !now && "opacity-40 grayscale")} />
                  {stageInfo[s].verb}
                </span>
              </li>
            );
          })}
        </ol>
        <div className="maha-value-action">
          <p className="text-lg font-bold text-[#504862]" aria-live="polite">{guide}</p>
          {pending ? null : next === "plant" ? (
            <PrimaryAction href={`/values/${id}/story`} className="maha-action" icon={<Image src={toolImg.plant} alt="" width={120} height={120} className="size-9 object-contain" />}>
              {stageInfo.plant.label}
            </PrimaryAction>
          ) : next ? (
            <PrimaryAction onClick={start} className="maha-action" icon={<Image src={toolImg[next]} alt="" width={120} height={120} className="size-9 object-contain" />}>
              {stageInfo[next].label}
            </PrimaryAction>
          ) : (
            <div className="flex flex-wrap justify-center gap-2">
              <Link href={`/values/${id}/story`} className="rounded-full bg-[#FFF8EA] px-5 py-3 text-lg font-extrabold text-[#20302C] shadow-[0_4px_0_rgb(32_48_44/0.15)]">اقرأ القصة</Link>
              <button type="button" onClick={() => setSheet("nurture")} className="rounded-full bg-[#FFF8EA] px-5 py-3 text-lg font-extrabold text-[#20302C] shadow-[0_4px_0_rgb(32_48_44/0.15)]">ماذا تفعل؟</button>
              <Link href={`/values/${id}/color`} className="rounded-full bg-[#E9BB68] px-5 py-3 text-lg font-extrabold text-[#20302C] shadow-[0_4px_0_#B98A3C]">لوّن تذكارًا</Link>
            </div>
          )}
        </div>

      </div>
      <div className="maha-value-stage" style={{ "--maha-tint": v.light } as CSSProperties}>
        <Ambience butterflies={1} fall={null} glints={[[22, 40], [78, 55]]} />
        {plantNode}
        {pending ? <GardenMoment stage={pending} harvestSrc={harvestImage(id)} onDone={finishMoment} /> : null}
        <At x={17} y={91} h="50%" className="pointer-events-none">
          {pending === "water" ? <MahaPoseImg pose="water" sizes="240px" /> : grewAt !== null || real === 4 ? <MahaPoseImg pose="cheer" sizes="240px" /> : <Character id="maha" decorative sizes="240px" className="!h-full !w-auto" />}
        </At>
      </div>

      {sheet === "water" ? (
        <SequenceActivity
          v={v}
          onClose={() => setSheet(null)}
          onDone={() => {
            reward(stageKey(id, "water"), 2);
            setSheet(null);
          }}
        />
      ) : null}
      {sheet === "nurture" ? <StoryGame story={v.story} game={v.game} homeHref={`/values/${id}`} voice={voice} onClose={() => setSheet(null)} /> : null}
      {sheet === "harvest" ? (
        <ChallengeActivity
          v={v}
          onClose={() => setSheet(null)}
          onDone={() => {
            // the stage completes when the fruit is picked; record the challenge now
            setHarvestResult(reward(stageKey(id, "harvest"), 3));
            setSheet(null);
          }}
        />
      ) : null}

      {celebrate ? (
        <ActivitySheet title={`قطفت ${plant.harvest}!`} onClose={() => setCelebrate(null)} color={v.color}>
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex items-end gap-4">
              <span className="block h-44"><MahaPoseImg pose="cheer" sizes="200px" className="animate-[hint_1.4s_ease-in-out_infinite]" /></span>
              <Image src={harvestImage(id)} alt={plant.harvest} width={600} height={600} className="h-28 w-auto anim-grow" />
            </div>
            <p className="text-xl font-bold text-[#20302C]">
              {plant.name} كبرت في حديقتك، وستبقى تذكّرك بقيمة {v.name}.
            </p>
            {celebrate.unlocked.length ? (
              <p className="rounded-full px-4 py-1.5 text-lg font-extrabold" style={{ background: v.light, color: v.deep }}>
                وسام جديد: {celebrate.unlocked.map((b) => badges.find((x) => x.id === b.id)?.name).join("، ")}
              </p>
            ) : null}
            <PrimaryAction href="/values">إلى الحديقة</PrimaryAction>
          </div>
        </ActivitySheet>
      ) : null}
    </section>
  );
}
