"use client";

/** Progress strip and a clear "play" button on the game's card in the Games World. */
import { levels } from "@/lib/thaaloob-run/levels";
import { nextToPlay, totalStars } from "@/lib/thaaloob-run/save";
import { worldById } from "@/lib/thaaloob-run/worlds";
import { useRunSave } from "./store";

export function RunProgress() {
  const save = useRunSave();
  const stars = totalStars(save);
  const done = levels.filter((l) => (save.levels[l.id]?.stars ?? 0) > 0).length;
  const next = nextToPlay(save);
  const max = levels.length * 3;
  return (
    <span className="mt-3 flex items-center gap-3">
      <span className="flex-1">
        <span className="flex items-center justify-between text-sm font-bold text-navy/80">
          <span suppressHydrationWarning>{done ? `${worldById(next.world).short} · المرحلة ${next.n.toLocaleString("ar-SA")}` : "ابدأ المغامرة"}</span>
          <span suppressHydrationWarning aria-label={`${stars} من ${max} نجمة`}>★ {stars.toLocaleString("ar-SA")} / {max.toLocaleString("ar-SA")}</span>
        </span>
        <span className="mt-1 block h-2.5 overflow-hidden rounded-full bg-navy/10" aria-hidden>
          <span className="block h-full rounded-full bg-[linear-gradient(90deg,#FFD96A,#F5A63A)]" style={{ width: `${(stars / max) * 100}%` }} />
        </span>
      </span>
      <span className="shrink-0 rounded-full bg-[#F7C84C] px-4 py-1.5 font-display text-base font-extrabold text-[#20264D] shadow-[0_4px_0_#C0861F]">
        {done ? "تابع" : "العب"}
      </span>
    </span>
  );
}
