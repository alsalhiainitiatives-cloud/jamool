"use client";

/**
 * Loads the 3D game only in the browser and only on this page, so the rest
 * of Jamool never downloads Three.js. While it loads, Thaloob waits on a
 * friendly loading screen.
 */
import dynamic from "next/dynamic";
import Image from "next/image";

function Loading() {
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-[linear-gradient(#5FB8F0,#D8F3FF_60%,#6CC04A_60%)]" dir="rtl" role="status">
      <div className="flex flex-col items-center gap-4">
        <Image src="/assets/characters/thaloob.webp" alt="" width={170} height={240} priority className="animate-bounce drop-shadow-[0_14px_12px_rgb(0_0_0/0.35)] motion-reduce:animate-none" />
        <p className="rounded-full bg-[#FFF8EA] px-6 py-2 font-display text-2xl font-extrabold text-[#20264D] shadow-[0_5px_0_rgb(32_38_77/0.25)]">ثعلوب يجهّز حقيبة المغامرة…</p>
      </div>
    </div>
  );
}

const Game = dynamic(() => import("./ThaaloobRun"), { ssr: false, loading: Loading });

export function ThaaloobRunEntry() {
  return <Game />;
}
