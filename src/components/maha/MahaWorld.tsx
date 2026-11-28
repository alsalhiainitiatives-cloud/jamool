"use client";

import Image from "next/image";
import Link from "next/link";
import { Character } from "@/components/brand/Character";
import { drawingById } from "@/data/coloring";
import { gardenValues } from "@/data/maha";
import { useGallery } from "@/lib/gallery";
import { GardenPlant, useGrowth } from "./Garden";
import { LineArt } from "./LineArt";
import { MahaIcon, type MahaIconName } from "./MahaIcons";

/**
 * Maha's world: Maha in the middle with two big doors. One opens the
 * Values Garden (its six plants show how the garden has grown); the other
 * opens Maha's studio with three ways in — colour a picture, draw freely,
 * or let the magic wand repaint a drawing — and the child's latest works.
 */
export function MahaWorld() {
  const growth = useGrowth();
  const gallery = useGallery().slice(0, 3);

  return (
    <div className="relative min-h-[var(--stage)] overflow-hidden bg-[radial-gradient(80%_70%_at_50%_30%,#7FE0D6_0%,#1E9E96_60%,#0E6E68_100%)] pb-16">
      <span aria-hidden className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.2)_1.5px,transparent_1.6px)] [background-size:22px_22px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-4 pt-6 sm:px-6 lg:min-h-[var(--stage)] lg:grid-cols-[1fr_auto_1fr] lg:pt-0">
        {/* the garden door */}
        <Link href="/values" className="group relative order-2 block animate-rise rounded-[2.5rem] border-[5px] border-[#26213f] bg-[linear-gradient(180deg,#DDF6E6,#A9E07F)] p-5 shadow-[0_10px_0_#26213f] transition-all duration-300 ease-[var(--ease-bounce)] hover:-translate-y-2 hover:rotate-[-1deg] active:translate-y-1 active:shadow-[0_3px_0_#26213f] lg:order-1">
          <div className="flex items-center gap-3">
            <span className="grid size-16 place-items-center rounded-full border-[3px] border-[#26213f] bg-white shadow-[0_4px_0_#26213f]">
              <MahaIcon name="garden" size={44} />
            </span>
            <span className="text-3xl font-extrabold text-[#1d4a14] sm:text-4xl">حديقة القيم</span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {gardenValues.map((v) => (
              <div key={v.id} className="flex flex-col items-center">
                <GardenPlant stage={growth(v).stage} color={v.color} className="h-20 w-20 sm:h-24 sm:w-24" />
                <span className="-mt-1 rounded-full px-2.5 py-0.5 text-sm font-extrabold text-white" style={{ background: v.color }}>
                  {v.name}
                </span>
              </div>
            ))}
          </div>
        </Link>

        {/* Maha */}
        <div className="order-1 flex flex-col items-center lg:order-2">
          <div className="relative">
            <span aria-hidden className="absolute bottom-2 left-1/2 h-8 w-56 -translate-x-1/2 rounded-[50%] bg-black/20 blur-md" />
            <Character id="maha" decorative priority sizes="420px" className="relative !h-[min(30rem,calc(var(--stage)-12rem))] !w-auto animate-[bob_3s_ease-in-out_infinite] max-lg:!h-64" />
          </div>
          <p className="-mt-4 rounded-full border-[4px] border-[#26213f] bg-white px-7 py-2 text-3xl font-extrabold text-[#0E6E68] shadow-[0_6px_0_#26213f]">عالم مها</p>
        </div>

        {/* the studio door */}
        <div className="order-3 animate-rise rounded-[2.5rem] border-[5px] border-[#26213f] bg-[linear-gradient(180deg,#FFF3D1,#FFD9A0)] p-5 shadow-[0_10px_0_#26213f]">
          <div className="flex items-center gap-3">
            <span className="grid size-16 place-items-center rounded-full border-[3px] border-[#26213f] bg-white shadow-[0_4px_0_#26213f]">
              <MahaIcon name="palette" size={44} />
            </span>
            <span className="text-3xl font-extrabold text-[#6b3a0c] sm:text-4xl">مرسم مها</span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              { href: "/art/color", icon: "crayon", label: "لوّن", bg: "#5FE0F0" },
              { href: "/art/draw", icon: "brush", label: "ارسم", bg: "#9BE7C4" },
              { href: "/art/draw?magic=1", icon: "magic", label: "العصا السحرية", bg: "#E5D9FF" },
            ].map((d) => (
              <Link key={d.href} href={d.href} className="group flex flex-col items-center gap-1 rounded-[1.5rem] border-[3px] border-[#26213f] p-3 shadow-[0_5px_0_#26213f] transition-all duration-300 ease-[var(--ease-bounce)] hover:-translate-y-1.5 active:translate-y-1 active:shadow-none" style={{ background: d.bg }}>
                <span className="transition-transform duration-300 group-hover:scale-110 group-hover:rotate-[-8deg]">
                  <MahaIcon name={d.icon as MahaIconName} size={60} />
                </span>
                <span className="text-center text-base font-extrabold leading-tight text-[#2a1d0c] sm:text-lg">{d.label}</span>
              </Link>
            ))}
          </div>
          {gallery.length ? (
            <div className="mt-4 flex justify-center gap-3">
              {gallery.map((a) => (
                <span key={a.key} className="relative size-20 overflow-hidden rounded-xl border-[3px] border-[#26213f] bg-white shadow-[0_3px_0_#26213f]">
                  {a.kind === "draw" ? <Image src={a.png} alt="من رسوماتي" fill unoptimized className="object-cover" /> : drawingById(a.page) ? <LineArt drawing={drawingById(a.page)!} fills={a.fills} /> : null}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
