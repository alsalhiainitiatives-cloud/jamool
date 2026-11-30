"use client";

import Link from "next/link";
import { useState } from "react";
import { WorldControlIcon as Icon } from "@/components/ui/WorldControlIcon";
import { drawings, type Drawing } from "@/data/coloring";
import { cn } from "@/lib/cn";
import { useGallery } from "@/lib/gallery";
import { useProgress } from "@/lib/progress";
import { MahaInteriorHeader } from "./MahaInterior";
import { LineArt } from "./LineArt";
import { MahaIcon } from "./MahaIcons";

/** Half-coloured preview, like an open colouring book: the first part of the regions take their sample colours. */
function preview(d: Drawing) {
  const half = Math.ceil(d.regions.length / 2);
  return Object.fromEntries(d.regions.slice(0, half).map((r) => [r.id, d.sample[r.id]]));
}

/**
 * Pick a picture to colour: paper cards, each
 * showing the drawing half-coloured to invite the child in; pages the child
 * finished show their own colours and a star.
 */
export function ColorGallery() {
  const p = useProgress();
  const gallery = useGallery();
  const [only, setOnly] = useState<"all" | "values">("all");
  const list = drawings.filter((d) => only === "all" || d.value);

  return (
    <section className="maha-interior">
      <MahaInteriorHeader title="لوّن مع مها" hint="اختر رسمة وأعطها ألوانك." art="studio" back="/art/studio" />
      <div className="mt-5">
        <div className="flex gap-3" role="radiogroup" aria-label="أي الرسومات">
          {[
            { id: "all" as const, icon: "crayon" as const, label: "كل الرسومات" },
            { id: "values" as const, icon: "garden" as const, label: "رسومات القيم" },
          ].map((f) => (
            <button key={f.id} type="button" role="radio" aria-checked={only === f.id} aria-label={f.label} title={f.label} onClick={() => setOnly(f.id)} className={cn("grid size-14 place-items-center rounded-2xl border border-[#ded5eb] transition-all duration-200 ease-[var(--ease-bounce)]", only === f.id ? "bg-[#e9defa] ring-2 ring-[#805caf]" : "bg-white/85")}>
              <MahaIcon name={f.icon} size={40} />
            </button>
          ))}
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
          {list.map((d, k) => {
            const mine = gallery.find((a) => a.kind === "color" && a.page === d.id);
            const done = p.has(`color:${d.id}`);
            return (
              <li key={d.id} className="animate-rise" style={{ animationDelay: `${k * 50}ms` }}>
                <Link href={`/art/color/${d.id}`} className="maha-paper group relative block p-3 transition-transform hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#805caf] sm:p-4">
                  <div className="aspect-square">
                    <LineArt drawing={d} fills={mine?.kind === "color" ? mine.fills : preview(d)} />
                  </div>
                  <p className="mt-2 text-center text-lg font-extrabold text-[#2a1d0c] sm:text-xl">{d.name}</p>
                  {done ? (
                    <span className="absolute -left-3 -top-3 animate-pop">
                      <Icon name="star" size={46} />
                    </span>
                  ) : null}
                  <span className="absolute right-2 top-2 grid size-10 place-items-center rounded-full bg-[#e9defa] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <MahaIcon name="crayon" size={30} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
