"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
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
import { GardenMoment } from "./GardenMoment";
import { At, BackArrow, Bubble, MahaPoseImg, PrimaryAction, SceneBox, SceneStage, SoftRound } from "./Scene";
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

  const plantNode = (h: string, y = 88) => (
    <At x={52} y={y} h={h} className="z-[5]">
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
    <SceneStage>
      <SceneBox src="/assets/maha3d/scenes/close-bed.webp" kind="wide" priority>
        <Ambience butterflies={2} fall={plant.kind === "flower" ? "rose" : "blossom"} count={4} glints={[[22, 62], [78, 58], [40, 84], [66, 88]]} />
        {plantNode("64%")}
        {pending ? <GardenMoment stage={pending} harvestSrc={harvestImage(id)} onDone={finishMoment} /> : null}
        <At x={16} y={97} h="66%" className="only-wide pointer-events-none">
          {pending === "water" ? <MahaPoseImg pose="water" priority sizes="380px" /> : grewAt !== null || real === 4 ? <MahaPoseImg pose="cheer" priority sizes="380px" className="animate-[hint_1.6s_ease-in-out_infinite]" /> : <Character id="maha" decorative priority sizes="380px" className="!h-full !w-auto anim-breeze" />}
        </At>
      </SceneBox>
      <SceneBox src="/assets/maha3d/scenes/close-bed.webp" kind="tall">
        <Ambience butterflies={2} fall={plant.kind === "flower" ? "rose" : "blossom"} count={4} glints={[[20, 60], [80, 70]]} />
        {plantNode("44%", 74)}
        {pending ? <GardenMoment stage={pending} harvestSrc={harvestImage(id)} onDone={finishMoment} fit={{ base: 74, scale: 44 / 64 }} /> : null}
      </SceneBox>

      {/* top bar: back, value, stages */}
      <div className="absolute inset-x-4 top-4 z-30 flex items-start justify-between gap-3 sm:inset-x-6 sm:top-6">
        <SoftRound label="حديقة القيم" href="/values">
          <BackArrow />
        </SoftRound>
        <div className="flex flex-col items-center gap-2 rounded-[1.6rem] bg-[#FFF8EA]/92 px-5 py-3 text-center shadow-[0_10px_30px_-16px_rgb(32_48_44/0.55)] backdrop-blur sm:px-7">
          <h1 className="text-3xl font-extrabold sm:text-4xl" style={{ color: v.deep }}>
            {v.name}
          </h1>
          <p className="text-base font-bold text-[#20302C]/75 sm:text-lg">{v.meaning}</p>
          <ol className="mt-1 flex items-center gap-1.5 sm:gap-2" aria-label="مراحل النمو">
            {stages.map((s, k) => {
              const done = k < real;
              const now = k === real;
              return (
                <li key={s} className="flex items-center gap-1.5 sm:gap-2">
                  {k ? <span aria-hidden className={cn("h-0.5 w-3 rounded-full sm:w-5", done ? "bg-[#75A77A]" : "bg-[#20302C]/15")} /> : null}
                  <span className={cn("flex items-center gap-1 rounded-full py-1 pe-2.5 ps-1 text-xs font-extrabold sm:text-sm", done ? "bg-[#C9DDB0]/70 text-[#20302C]" : now ? "bg-[#E9BB68] text-[#20302C]" : "bg-[#20302C]/5 text-[#20302C]/45")} aria-current={now ? "step" : undefined}>
                    <Image src={toolImg[s]} alt="" width={120} height={120} className={cn("size-6 object-contain", !done && !now && "opacity-40 grayscale")} />
                    {stageInfo[s].verb}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <span className="size-14 sm:size-16" aria-hidden />
      </div>

      {/* Maha's guidance and the one next action */}
      <div className="absolute inset-x-4 bottom-5 z-30 flex flex-col items-center gap-3 sm:bottom-8 lg:inset-x-auto lg:left-auto lg:right-[6%] lg:items-end">
        <div className="flex items-end gap-2">
          <span className="relative size-16 shrink-0 overflow-hidden rounded-full bg-[#FFF2D9] shadow-md lg:hidden">
            <span className="absolute left-1/2 top-[4%] h-[270%] -translate-x-1/2">
              <Character id="maha" decorative sizes="160px" className="!h-full !w-auto" />
            </span>
          </span>
          <Bubble tail="end" className="max-w-[24rem] lg:max-w-[28rem]">
            {guide}
          </Bubble>
        </div>
        {pending ? null : next === "plant" ? (
          <PrimaryAction href={`/values/${id}/story`} icon={<Image src={toolImg.plant} alt="" width={120} height={120} className="size-9 object-contain" />}>
            {stageInfo.plant.label}
          </PrimaryAction>
        ) : next ? (
          <PrimaryAction onClick={start} icon={<Image src={toolImg[next]} alt="" width={120} height={120} className="size-9 object-contain" />}>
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
    </SceneStage>
  );
}
