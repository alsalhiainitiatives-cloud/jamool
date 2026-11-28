"use client";

import { useState } from "react";
import { Character } from "@/components/brand/Character";
import type { CharacterId } from "@/lib/brand-assets";
import { cn } from "@/lib/cn";
import { seedCount, useSocial } from "@/lib/social";
import { KidReactIcon, ReactTile } from "./KidReact";
import { VoiceMic } from "./VoiceMic";

/** Ready comments: a sticker and a short, warm phrase. */
const ready: { sticker: string; phrase: string; tint: string }[] = [
  { sticker: "😍", phrase: "أحببتها كثيرًا!", tint: "#FFE1E1" },
  { sticker: "😂", phrase: "ضحكت كثيرًا", tint: "#FFF1C7" },
  { sticker: "🤩", phrase: "رائعة جدًا", tint: "#FFE7BD" },
  { sticker: "💡", phrase: "تعلّمت شيئًا جديدًا", tint: "#E1F3FF" },
  { sticker: "🔁", phrase: "أريد أن أعيدها", tint: "#E9E1FF" },
  { sticker: "👫", phrase: "سأخبر أصدقائي", tint: "#DDF5EC" },
];
const stickers = ["😍", "😂", "🤩", "👏", "⭐", "❤️", "🦄", "🚀", "🌈", "🎉"];

/** What the heroes say under every item, so the comments are never empty. */
const friends: { hero: CharacterId; name: string; sticker: string; phrase: string }[] = [
  { hero: "jamool", name: "جمّول", sticker: "🤩", phrase: "هذه من أحبّ الحكايات إلى قلبي!" },
  { hero: "noor", name: "نور", sticker: "⭐", phrase: "ما الذي أعجبك أكثر؟" },
];

const ar = (n: number) => n.toLocaleString("ar-EG");
const MAX = 120;

/**
 * Likes and comments. A child can tap a ready comment, type a short one,
 * or say it into the microphone. Comments stay in this browser only.
 */
export function Social({ id, dark }: { id: string; dark?: boolean }) {
  const { vote, comments, setVote, addComment } = useSocial(id);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [sticker, setSticker] = useState("😍");
  const likes = seedCount(id) + (vote === "up" ? 1 : 0);

  const send = (phrase: string, s = sticker) => {
    const clean = phrase.trim().slice(0, MAX);
    if (!clean) return;
    addComment({ sticker: s, phrase: clean });
    setText("");
  };

  const ink = dark ? "text-white" : "text-[#2a1d0c]";
  const card = dark ? "bg-white/10" : "bg-white shadow-[0_10px_30px_-14px_rgb(0_0_0/0.3)] ring-1 ring-black/5";

  return (
    <div>
      <div className="flex flex-wrap items-end gap-2 sm:gap-4">
        <ReactTile name="up" on={vote === "up"} label="أعجبني" count={ar(likes)} onClick={() => setVote("up")} dark={dark} />
        <ReactTile name="down" on={vote === "down"} label="لم يعجبني" count=" " onClick={() => setVote("down")} dark={dark} />
        <ReactTile name="comment" on={open} label="التعليقات" count={ar(comments.length + friends.length)} onClick={() => setOpen(!open)} dark={dark} />
      </div>

      {open ? (
        <div className={cn("mt-4 animate-rise rounded-[2rem] p-4 sm:p-6", card)}>
          {/* ready comments */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {ready.map((r) => (
              <button
                key={r.phrase}
                type="button"
                onClick={() => send(r.phrase, r.sticker)}
                className="flex items-center gap-3 rounded-[1.25rem] p-3 text-right text-[#2a1d0c] transition-all duration-300 ease-[var(--ease-bounce)] hover:-translate-y-1 hover:shadow-lg active:scale-95"
                style={{ background: r.tint }}
              >
                <span className="text-4xl leading-none">{r.sticker}</span>
                <span className="text-lg font-extrabold leading-snug">{r.phrase}</span>
              </button>
            ))}
          </div>

          {/* write or say your own */}
          <div className="mt-5 flex flex-wrap gap-2" role="radiogroup" aria-label="اختر ملصقًا">
            {stickers.map((s) => (
              <button key={s} type="button" role="radio" aria-checked={s === sticker} aria-label={s} onClick={() => setSticker(s)} className={cn("grid size-11 place-items-center rounded-2xl text-2xl transition-all", s === sticker ? "scale-110 bg-[#FFE7BD] ring-2 ring-[#F5A63A]" : "hover:scale-110")}>
                {s}
              </button>
            ))}
          </div>
          <form
            className="mt-3 flex items-center gap-2 rounded-full bg-[#F4EEE3] p-1.5 ps-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(text);
            }}
          >
            <span className="text-3xl">{sticker}</span>
            <label htmlFor={`c-${id}`} className="sr-only">
              اكتب تعليقك
            </label>
            <input
              id={`c-${id}`}
              value={text}
              maxLength={MAX}
              onChange={(e) => setText(e.target.value)}
              placeholder="اكتب أو تكلّم…"
              className="min-w-0 flex-1 bg-transparent text-xl font-bold text-[#2a1d0c] outline-none placeholder:text-[#2a1d0c]/40"
            />
            <VoiceMic onText={(t) => setText((cur) => `${cur} ${t}`.trim().slice(0, MAX))} className="size-14 bg-white" label="قل تعليقك" />
            <button type="submit" aria-label="أرسل" title="أرسل" disabled={!text.trim()} className="grid size-14 shrink-0 place-items-center rounded-full bg-white transition-transform duration-300 ease-[var(--ease-bounce)] hover:scale-110 active:scale-90 disabled:opacity-40">
              <span className="block size-[74%]">
                <KidReactIcon name="send" on={Boolean(text.trim())} />
              </span>
            </button>
          </form>
        </div>
      ) : null}

      <ul className="mt-5 space-y-3">
        {comments.map((c) => (
          <li key={c.at} className="flex animate-rise items-start gap-3">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-[#FFE7BD] text-3xl">{c.sticker}</span>
            <div className={cn("rounded-[1.25rem] rounded-tr-sm px-5 py-3", dark ? "bg-white/12" : "bg-[#F4EEE3]", ink)}>
              <p className="text-sm font-bold opacity-60">أنت</p>
              <p className="text-xl font-bold">{c.phrase}</p>
            </div>
          </li>
        ))}
        {friends.map((f) => (
          <li key={f.hero} className="flex items-start gap-3">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-full bg-[#FFE7BD]">
              <span className="absolute left-1/2 top-[4%] h-[260%] -translate-x-1/2">
                <Character id={f.hero} decorative sizes="120px" className="!h-full !w-auto" />
              </span>
            </span>
            <div className={cn("rounded-[1.25rem] rounded-tr-sm px-5 py-3", dark ? "bg-white/12" : "bg-[#F4EEE3]", ink)}>
              <p className="text-sm font-bold opacity-60">{f.name}</p>
              <p className="text-xl font-bold">
                {f.sticker} {f.phrase}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
