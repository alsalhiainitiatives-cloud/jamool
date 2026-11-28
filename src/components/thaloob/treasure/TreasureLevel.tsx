"use client";

import Link from "next/link";
import { useTreasure } from "@/lib/treasure-progress";
import { levels, type LevelId } from "@/data/treasure";
import { MemoryBridge } from "./MemoryBridge";
import { MindMaze } from "./MindMaze";
import { PatternGate } from "./PatternGate";
import { SequenceWorkshop } from "./SequenceWorkshop";
import { ShadowMystery } from "./ShadowMystery";
import { TreasureChamber } from "./TreasureChamber";

const byId = { 1: PatternGate, 2: MemoryBridge, 3: MindMaze, 4: SequenceWorkshop, 5: ShadowMystery, 6: TreasureChamber } as const;

/** Opens a level if the path to it is open; otherwise points back to the map. */
export function TreasureLevel({ id }: { id: number }) {
  const t = useTreasure();
  const L = byId[id as LevelId];
  if (!t.unlocked(id as LevelId)) {
    const prev = levels[id - 2];
    return (
      <div className="grid min-h-[calc(100svh-4.5rem)] place-items-center bg-[#0F3E55] p-6 text-center text-[#FFF3DC]">
        <div>
          <p className="font-display text-3xl font-extrabold">هذا المكان ما زال مغلقًا</p>
          <p className="mt-2 text-xl font-bold opacity-80">أكمل «{prev.title}» لتفتح الطريق إليه.</p>
          <Link href="/games/treasure" className="tq-cta mt-6 inline-flex">إلى الخريطة</Link>
        </div>
      </div>
    );
  }
  return <L />;
}
