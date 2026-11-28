"use client";

import { useState } from "react";
import { Character } from "@/components/brand/Character";
import type { CharacterId } from "@/lib/brand-assets";
import { cn } from "@/lib/cn";
import { seedCount, useSocial } from "@/lib/social";
import { Icon } from "./icons";

const stickers = ["😍", "😂", "🤩", "👏", "⭐", "❤️", "🦄", "🚀", "🌈", "🎉"];
const phrases = ["أحببتها!", "رائعة جدًا", "أريد المزيد", "ضحكت كثيرًا", "تعلّمت شيئًا جديدًا", "سأخبر أصدقائي"];

/** What the heroes say under every item, so the comments are never empty. */
const friends: { hero: CharacterId; name: string; sticker: string; phrase: string }[] = [
  { hero: "jamool", name: "جمّول", sticker: "🤩", phrase: "هذه من أحبّ الحكايات إلى قلبي!" },
  { hero: "noor", name: "نور", sticker: "⭐", phrase: "ما الذي أعجبك أكثر؟" },
];

const ar = (n: number) => n.toLocaleString("ar-EG");

/**
 * Likes and sticker comments. Children pick a sticker and a ready phrase
 * instead of typing, which keeps the space friendly and safe.
 */
export function Social({ id, dark }: { id: string; dark?: boolean }) {
  const { vote, comments, setVote, addComment } = useSocial(id);
  const [open, setOpen] = useState(false);
  const [sticker, setSticker] = useState(stickers[0]);
  const likes = seedCount(id) + (vote === "up" ? 1 : 0);

  const pill = cn("inline-flex h-12 items-center gap-2 rounded-full px-5 text-lg font-bold transition-all duration-200 active:scale-95", dark ? "bg-white/12 text-white hover:bg-white/20" : "bg-[#F4EEE3] text-[#3a2a12] hover:bg-[#ECE3D3]");

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" aria-label="أعجبني" aria-pressed={vote === "up"} onClick={() => setVote("up")} className={cn(pill, vote === "up" && "!bg-[#2F7BEA] !text-white")}>
          <span className={cn("transition-transform duration-300 ease-[var(--ease-bounce)]", vote === "up" && "scale-125 -rotate-12")}>
            <Icon name="up" size={24} />
          </span>
          <span dir="ltr">{ar(likes)}</span>
        </button>
        <button type="button" aria-label="لم يعجبني" aria-pressed={vote === "down"} onClick={() => setVote("down")} className={cn(pill, "px-4", vote === "down" && "!bg-[#6b6680] !text-white")}>
          <Icon name="down" size={24} />
        </button>
        <button type="button" aria-label="أضف ملصقًا" aria-expanded={open} onClick={() => setOpen(!open)} className={cn(pill, open && "!bg-[#F5A63A] !text-white")}>
          <Icon name="comment" size={24} />
          <span dir="ltr">{ar(comments.length + friends.length)}</span>
        </button>
      </div>

      {open ? (
        <div className={cn("mt-4 animate-rise rounded-[1.5rem] p-4 sm:p-5", dark ? "bg-white/10" : "bg-white shadow-[0_8px_24px_-12px_rgb(0_0_0/0.25)] ring-1 ring-black/5")}>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="اختر ملصقًا">
            {stickers.map((s) => (
              <button key={s} type="button" role="radio" aria-checked={s === sticker} aria-label={s} onClick={() => setSticker(s)} className={cn("grid size-12 place-items-center rounded-2xl text-3xl transition-all", s === sticker ? "scale-110 bg-[#FFE7BD] ring-2 ring-[#F5A63A]" : "hover:scale-110")}>
                {s}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {phrases.map((ph) => (
              <button
                key={ph}
                type="button"
                onClick={() => {
                  addComment({ sticker, phrase: ph });
                  setOpen(false);
                }}
                className="rounded-full bg-[#2F7BEA] px-4 py-2 text-base font-bold text-white shadow-[0_3px_0_#1A4FA6] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
              >
                {sticker} {ph}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <ul className="mt-5 space-y-3">
        {comments.map((c) => (
          <li key={c.at} className="flex animate-rise items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#FFE7BD] text-2xl">{c.sticker}</span>
            <div className={cn("rounded-2xl rounded-tr-sm px-4 py-2", dark ? "bg-white/12 text-white" : "bg-[#F4EEE3] text-[#3a2a12]")}>
              <p className="text-sm font-bold opacity-60">أنت</p>
              <p className="text-lg font-bold">{c.phrase}</p>
            </div>
          </li>
        ))}
        {friends.map((f) => (
          <li key={f.hero} className="flex items-center gap-3">
            <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-[#FFE7BD]">
              <span className="absolute left-1/2 top-[4%] h-[260%] -translate-x-1/2">
                <Character id={f.hero} decorative sizes="120px" className="!h-full !w-auto" />
              </span>
            </span>
            <div className={cn("rounded-2xl rounded-tr-sm px-4 py-2", dark ? "bg-white/12 text-white" : "bg-[#F4EEE3] text-[#3a2a12]")}>
              <p className="text-sm font-bold opacity-60">{f.name}</p>
              <p className="text-lg font-bold">
                {f.sticker} {f.phrase}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
