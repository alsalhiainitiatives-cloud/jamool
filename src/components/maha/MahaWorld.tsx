"use client";

import Link from "next/link";
import { Character } from "@/components/brand/Character";
import { gardenValues } from "@/data/maha";
import { growthLevel } from "@/data/garden";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/cn";
import { At, BackArrow, Bubble, SceneBox, SceneStage, Sign, SoftRound } from "./Scene";

/**
 * Maha's world: one painted valley at morning. The garden gate (right) leads
 * to the Values Garden, the open-air terrace (left) to Maha's studio, and
 * Maha greets the child in the clearing between them.
 */
export function MahaWorld() {
  const p = useProgress();
  const grown = gardenValues.reduce((n, v) => n + growthLevel(v.id, p.has), 0);
  const total = gardenValues.length * 4;

  const garden = (
    <Place href="/values" label="حديقة القيم" hint={grown ? `حديقتك تكبر: ${grown.toLocaleString("ar-EG")} من ${total.toLocaleString("ar-EG")}` : "ابدأ بزراعة أول قيمة"} />
  );
  const studio = <Place href="/art/studio" label="مرسم مها" hint="ارسم ولوّن واصنع السحر" />;

  return (
    <SceneStage>
      {/* wide screens */}
      <SceneBox src="/assets/maha/scenes/world-wide.webp" kind="wide" priority>
        <Hotspot href="/values" label="حديقة القيم" box={[76, 14, 23, 50]} />
        <Hotspot href="/art/studio" label="مرسم مها" box={[0, 16, 29, 50]} />
        <At x={86} y={63}>{garden}</At>
        <At x={14} y={67}>{studio}</At>
        <At x={50} y={95} h="58%">
          <Character id="maha" decorative priority sizes="420px" className="!h-full !w-auto drop-shadow-[0_18px_14px_rgb(70_50_20/0.25)] anim-breeze" />
        </At>
        <At x={50} y={33} w="min(30rem, 34%)">
          <Bubble className="text-center">
            <span className="block text-2xl font-extrabold text-[#176D65] sm:text-3xl">مرحبًا بك في عالم مها!</span>
            هنا نرسم أحلامنا ونزرع أجمل القيم.
          </Bubble>
        </At>
      </SceneBox>

      {/* tall screens */}
      <SceneBox src="/assets/maha/scenes/world-tall.webp" kind="tall" priority>
        <Hotspot href="/values" label="حديقة القيم" box={[18, 1, 46, 22]} />
        <Hotspot href="/art/studio" label="مرسم مها" box={[10, 66, 62, 32]} />
        <At x={40} y={27}>{garden}</At>
        <At x={40} y={76}>{studio}</At>
        <At x={66} y={62} h="30%">
          <Character id="maha" decorative priority sizes="260px" className="!h-full !w-auto drop-shadow-[0_14px_10px_rgb(70_50_20/0.25)] anim-breeze" />
        </At>
        <At x={36} y={50} w="min(15rem, 52%)">
          <Bubble className="text-center text-base" tail="start">
            <span className="block text-xl font-extrabold text-[#176D65]">مرحبًا بك في عالم مها!</span>
            هنا نرسم أحلامنا ونزرع أجمل القيم.
          </Bubble>
        </At>
      </SceneBox>

      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
        <SoftRound label="الصفحة الرئيسية" href="/">
          <BackArrow />
        </SoftRound>
      </div>
    </SceneStage>
  );
}

/** An invisible, focusable area over a painted place, with a soft glow on hover. */
function Hotspot({ href, label, box: [x, y, w, h] }: { href: string; label: string; box: [number, number, number, number] }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="group absolute rounded-[2rem] outline-none transition-colors duration-300 hover:bg-[#FFF2D9]/15 focus-visible:ring-4 focus-visible:ring-[#FFF2D9]"
      style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
    >
      <span aria-hidden className="absolute inset-[12%] rounded-full bg-[radial-gradient(closest-side,rgb(255_236_190/0.55),transparent)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
    </Link>
  );
}

function Place({ href, label, hint }: { href: string; label: string; hint: string }) {
  return (
    <Link href={href} className={cn("group flex flex-col items-center gap-1.5 outline-none")} tabIndex={-1}>
      <Sign className="text-lg transition-transform duration-300 group-hover:-translate-y-1 sm:text-2xl sm:px-6 sm:py-2">{label}</Sign>
      <span className="whitespace-nowrap rounded-full bg-[#FFF8EA]/90 px-3 py-0.5 text-sm font-bold text-[#20302C] shadow-sm sm:text-base">{hint}</span>
    </Link>
  );
}
