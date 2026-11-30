"use client";

import Image from "next/image";
import Link from "next/link";
import { drawingById } from "@/data/coloring";
import { useGallery } from "@/lib/gallery";
import { LineArt } from "./LineArt";
import type { CSSProperties } from "react";
import { MahaInteriorHeader } from "./MahaInterior";

const tools = [
  { href: "/art/draw", label: "ارسم", hint: "ورقة بيضاء لخيالك", src: "/assets/maha3d/items/easel.webp", w: 304, h: 520 },
  { href: "/art/color", label: "لوّن", hint: "رسومات جاهزة للتلوين", src: "/assets/maha3d/items/pencils.webp", w: 507, h: 520 },
  { href: "/art/draw?magic=1", label: "العصا السحرية", hint: "حوّل رسمتك إلى لوحة", src: "/assets/maha3d/items/wand.webp", w: 219, h: 520 },
];

export function StudioScene() {
  const works = useGallery().slice(0, 3);
  return (
    <section className="maha-interior">
      <MahaInteriorHeader title="مرسم مها" hint="اختر أداتك وابدأ!" art="studio" />
      <nav className="maha-tiles maha-studio-tools" aria-label="أدوات مرسم مها">
        {tools.map((tool, index) => (
          <Link key={tool.href} href={tool.href} className="maha-tile" style={{ "--maha-tint": ["#efebfa", "#e5f4ec", "#fff0dc"][index] } as CSSProperties}>
            <Image src={tool.src} alt="" width={tool.w} height={tool.h} sizes="160px" />
            <span>
              <strong className="block">{tool.label}</strong>
              <small>{tool.hint}</small>
            </span>
          </Link>
        ))}
      </nav>
      {works.length > 0 ? (
        <section className="mt-10">
          <h2 className="mb-4 text-2xl font-bold">رسوماتي</h2>
          <div className="flex flex-wrap gap-3">
            {works.map((work) => {
              const drawing = work.kind === "color" ? drawingById(work.page) : undefined;
              return (
                <div key={work.key} className="maha-paper relative aspect-square w-[min(28vw,8rem)] p-2">
                  {work.kind === "draw" ? <Image src={work.png} alt="من أعمالي" fill unoptimized className="object-contain p-2" /> : drawing ? <LineArt drawing={drawing} fills={work.fills} /> : null}
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </section>
  );
}
