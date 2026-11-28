"use client";

import Image from "next/image";
import Link from "next/link";
import { drawingById } from "@/data/coloring";
import { useGallery } from "@/lib/gallery";
import { LineArt } from "./LineArt";
import { Ambience } from "./Ambience";
import { At, BackArrow, Bubble, MahaPoseImg, SceneBox, SceneStage, Sign, SoftRound } from "./Scene";

const tools = [
  { href: "/art/draw", label: "ارسم", hint: "ورقة بيضاء لخيالك", src: "/assets/maha3d/items/easel.webp", w: 304, h: 520 },
  { href: "/art/color", label: "لوّن", hint: "رسومات جاهزة للتلوين", src: "/assets/maha3d/items/pencils.webp", w: 507, h: 520 },
  { href: "/art/draw?magic=1", label: "العصا السحرية", hint: "حوّل رسمتك إلى لوحة", src: "/assets/maha3d/items/wand.webp", w: 219, h: 520 },
];

/**
 * Maha's studio: a sunny wooden terrace. The easel opens free drawing, the
 * pencil cup opens colouring, and the magic wand opens the AI helper. The
 * child's latest works hang on the line with clothes pegs.
 */
export function StudioScene() {
  const works = useGallery().slice(0, 3);
  const pinned = works.length ? (
    <div className="flex gap-3">
      {works.map((a, k) => (
        <span key={a.key} className="relative block size-20 rotate-[-3deg] bg-white p-1.5 shadow-[0_6px_14px_-6px_rgb(60_40_10/0.5)] sm:size-28" style={{ rotate: `${(k - 1) * 4}deg` }}>
          <span aria-hidden className="absolute -top-2 left-1/2 h-4 w-2 -translate-x-1/2 rounded-sm bg-[#C99A63]" />
          {a.kind === "draw" ? <Image src={a.png} alt="من أعمالي" fill unoptimized className="object-cover p-1.5" /> : drawingById(a.page) ? <LineArt drawing={drawingById(a.page)!} fills={a.fills} /> : null}
        </span>
      ))}
    </div>
  ) : null;

  return (
    <SceneStage>
      <SceneBox src="/assets/maha3d/scenes/studio-wide.webp" kind="wide" priority>
        <Ambience butterflies={1} fall={null} glints={[[52, 72], [70, 78]]} sun={50} />
        {tools.map((t, k) => {
          const [x, y, h] = [[30, 82, "42%"], [50, 84, "23%"], [86, 63, "26%"]][k] as [number, number, string];
          return (
            <At key={t.href} x={x} y={y} h={h} className="z-10">
              <ToolLink t={t} />
            </At>
          );
        })}
        <At x={64} y={100} h="64%" className="pointer-events-none">
          <MahaPoseImg pose="paint" priority sizes="400px" className="anim-breeze" />
        </At>
        {pinned ? <At x={46} y={44}>{pinned}</At> : null}
      </SceneBox>

      {/* tall screens: the same terrace, tools stacked on the floor */}
      <SceneBox src="/assets/maha3d/scenes/studio-tall.webp" kind="tall" priority>
        <At x={50} y={50} h="24%" className="pointer-events-none">
          <MahaPoseImg pose="paint" sizes="240px" />
        </At>
      </SceneBox>
      {/* tall screens: the tools stand on the terrace floor, works hang on the line */}
      <div className="only-tall pointer-events-none absolute inset-x-0 top-[26%] z-10 flex justify-center">{pinned}</div>
      <div className="only-tall absolute inset-x-[12%] bottom-[2%] top-[44%] z-10 grid grid-cols-2 grid-rows-2 place-items-center gap-y-16 pb-12">
        <div className="h-full max-h-56"><ToolLink t={tools[2]} /></div>
        <div className="h-full max-h-64"><ToolLink t={tools[0]} /></div>
        <div className="col-span-2 h-full max-h-40"><ToolLink t={tools[1]} /></div>
      </div>

      <div className="absolute inset-x-4 top-4 z-30 flex items-start justify-between gap-3 sm:inset-x-6 sm:top-6">
        <SoftRound label="عالم مها" href="/art">
          <BackArrow />
        </SoftRound>
        <Bubble className="text-center">
          <span className="block text-2xl font-extrabold text-[#176D65] sm:text-3xl">مرسم مها</span>
          اختر أداتك وابدأ!
        </Bubble>
        <span className="size-14 sm:size-16" aria-hidden />
      </div>
    </SceneStage>
  );
}

function ToolLink({ t, row }: { t: (typeof tools)[number]; row?: boolean }) {
  return (
    <Link href={t.href} className={row ? "group flex h-full items-center gap-4 rounded-[1.6rem] bg-[#FFF8EA]/85 px-4 py-2 shadow-[0_8px_20px_-12px_rgb(32_48_44/0.5)] outline-none focus-visible:ring-4 focus-visible:ring-[#176D65]/40" : "group relative flex h-full flex-col items-center outline-none"}>
      <span aria-hidden className="absolute bottom-0 left-1/2 h-[14%] w-[120%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(255_236_190/0.8),transparent)] opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
      <Image src={t.src} alt="" width={t.w} height={t.h} sizes="300px" className={row ? "h-[80%] w-20 object-contain" : "relative h-full w-auto drop-shadow-[0_14px_10px_rgb(60_40_10/0.3)] transition-transform duration-500 ease-[var(--ease-soft)] group-hover:-translate-y-2 group-focus-visible:-translate-y-2"} />
      {row ? (
        <span className="text-start">
          <span className="block text-2xl font-extrabold text-[#20302C]">{t.label}</span>
          <span className="text-base font-bold text-[#20302C]/60">{t.hint}</span>
        </span>
      ) : (
        <span className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 translate-y-full flex-col items-center gap-1">
          <Sign className="sm:text-xl">{t.label}</Sign>
          <span className="whitespace-nowrap rounded-full bg-[#FFF8EA]/90 px-3 py-0.5 text-sm font-bold text-[#20302C]">{t.hint}</span>
        </span>
      )}
    </Link>
  );
}
