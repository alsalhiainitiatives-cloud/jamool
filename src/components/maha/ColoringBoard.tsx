"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/jamool/icons";
import { Celebration, RewardOverlay, RoundBtn, useReward, type RewardResult } from "@/components/jamool/Reward";
import type { Drawing } from "@/data/coloring";
import { cn } from "@/lib/cn";
import { saveArtwork, useGallery } from "@/lib/gallery";
import { Crayons } from "./Crayons";
import { LineArt } from "./LineArt";
import { MahaIcon } from "./MahaIcons";

/**
 * Colouring a page: a sheet of grid paper with spiral rings, a pencil box
 * beside it, and big sticker buttons for going back, undoing, starting
 * over and saving. One tap fills a part; when every part has colour, Maha
 * celebrates and the page is saved to the child's gallery.
 */
export function ColoringBoard({ drawing, backHref = "/art/color" }: { drawing: Drawing; backHref?: string }) {
  const saved = useGallery().find((a) => a.kind === "color" && a.page === drawing.id);
  const reward = useReward();
  const [fills, setFills] = useState<Record<string, string>>(() => (saved?.kind === "color" ? saved.fills : {}));
  const [history, setHistory] = useState<Record<string, string>[]>([]);
  const [color, setColor] = useState("#F0563A");
  const [popped, setPopped] = useState<string | null>(null);
  const [done, setDone] = useState<RewardResult | null>(null);

  // bring back the child's saved colours once the gallery is read
  useEffect(() => {
    if (saved?.kind === "color") setFills((f) => (Object.keys(f).length ? f : saved.fills));
  }, [saved]);

  const total = drawing.regions.length;
  const filled = useMemo(() => drawing.regions.filter((r) => fills[r.id]).length, [fills, drawing]);

  const paint = (id: string) => {
    if (fills[id] === color) return;
    setHistory((h) => [...h.slice(-30), fills]);
    const next = { ...fills, [id]: color };
    setFills(next);
    setPopped(id);
    window.setTimeout(() => setPopped(null), 450);
    if (drawing.regions.every((r) => next[r.id])) {
      saveArtwork({ kind: "color", key: `color:${drawing.id}`, page: drawing.id, fills: next, at: Date.now() });
      window.setTimeout(() => setDone(reward(`color:${drawing.id}`, 3)), 500);
    }
  };

  const tools = (
    <>
      <RoundBtn label="رجوع" href={backHref}>
        <Icon name="home" />
      </RoundBtn>
      <RoundBtn
        label="تراجع"
        onClick={() => {
          const prev = history.at(-1);
          if (!prev) return;
          setHistory((h) => h.slice(0, -1));
          setFills(prev);
        }}
      >
        <MahaIcon name="undo" size={36} />
      </RoundBtn>
      <RoundBtn
        label="امسح الألوان"
        onClick={() => {
          setHistory((h) => [...h, fills]);
          setFills({});
        }}
      >
        <MahaIcon name="eraser" size={36} />
      </RoundBtn>
      <RoundBtn label="احفظ في معرضي" tone="brand" onClick={() => saveArtwork({ kind: "color", key: `color:${drawing.id}`, page: drawing.id, fills, at: Date.now() })}>
        <MahaIcon name="save" size={36} />
      </RoundBtn>
    </>
  );

  return (
    <div className="relative min-h-[var(--stage)] overflow-hidden bg-[radial-gradient(90%_80%_at_50%_30%,#5FE0F0_0%,#14B8D4_60%,#0E8FAA_100%)]">
      <span aria-hidden className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.22)_1.5px,transparent_1.6px)] [background-size:22px_22px]" />
      <div className="relative mx-auto grid grid-cols-[minmax(0,1fr)] max-w-[110rem] items-center gap-4 px-3 py-4 sm:px-6 lg:min-h-[var(--stage)] lg:grid-cols-[5rem_minmax(0,1fr)_11rem] lg:gap-8">
        {/* tools */}
        <div className="flex justify-center gap-3 lg:flex-col">{tools}</div>

        {/* the sheet */}
        <div className="relative mx-auto w-full max-w-[min(100%,calc(var(--stage)-3rem))]">
          <div className="relative aspect-square rounded-[1.75rem] border-[4px] border-[#26213f] bg-white bg-[linear-gradient(rgb(38_33_63/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(38_33_63/0.06)_1px,transparent_1px)] [background-size:24px_24px] shadow-[0_10px_0_#26213f,0_30px_60px_-20px_rgb(0_0_0/0.5)]">
            {/* spiral rings */}
            <div aria-hidden className="absolute inset-x-6 -top-4 flex justify-between">
              {Array.from({ length: 14 }, (_, k) => (
                <span key={k} className="h-7 w-3.5 rounded-full border-[3px] border-[#26213f] bg-[#5FE0F0]" />
              ))}
            </div>
            <div className="absolute inset-[6%]">
              <LineArt drawing={drawing} fills={fills} onRegion={paint} popped={popped} />
            </div>
            {/* how much is coloured */}
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border-[3px] border-[#26213f] bg-white px-3 py-1">
              <span className="relative h-3 w-28 overflow-hidden rounded-full bg-[#E3E0EC]">
                <span className="absolute inset-y-0 right-0 rounded-full transition-[width] duration-500" style={{ width: `${(filled / total) * 100}%`, background: color }} />
              </span>
              <span className={cn("size-6", filled === total ? "" : "opacity-30 grayscale")}>
                <Icon name="star" size={24} />
              </span>
            </div>
          </div>
        </div>

        {/* pencils */}
        <div className="lg:self-center">
          <Crayons value={color} onChange={setColor} />
        </div>
      </div>

      {done ? (
        <RewardOverlay>
          <Celebration
            hero="maha"
            result={done}
            actions={
              <>
                <RoundBtn label="لوّن مرة أخرى" onClick={() => { setDone(null); setFills({}); }} big>
                  <Icon name="replay" size={40} />
                </RoundBtn>
                <RoundBtn label="رسمة أخرى" href={backHref} tone="brand" big>
                  <MahaIcon name="crayon" size={44} />
                </RoundBtn>
              </>
            }
          />
        </RewardOverlay>
      ) : null}
    </div>
  );
}
