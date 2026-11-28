"use client";

import Link from "next/link";
import { useState } from "react";
import { Character } from "@/components/brand/Character";
import { Icon } from "@/components/jamool/icons";
import { RoundBtn } from "@/components/jamool/Reward";
import { drawings, type Drawing } from "@/data/coloring";
import { cn } from "@/lib/cn";
import { useGallery } from "@/lib/gallery";
import { useProgress } from "@/lib/progress";
import { LineArt } from "./LineArt";
import { MahaIcon } from "./MahaIcons";

/** Half-coloured preview, like an open colouring book: the first part of the regions take their sample colours. */
function preview(d: Drawing) {
  const half = Math.ceil(d.regions.length / 2);
  return Object.fromEntries(d.regions.slice(0, half).map((r) => [r.id, d.sample[r.id]]));
}

/**
 * Pick a picture to colour: big white cards with a thick outline, each
 * showing the drawing half-coloured to invite the child in; pages the child
 * finished show their own colours and a star.
 */
export function ColorGallery() {
  const p = useProgress();
  const gallery = useGallery();
  const [only, setOnly] = useState<"all" | "values">("all");
  const list = drawings.filter((d) => only === "all" || d.value);

  return (
    <div className="relative min-h-[var(--stage)] overflow-hidden bg-[radial-gradient(90%_80%_at_50%_20%,#5FE0F0_0%,#14B8D4_60%,#0E8FAA_100%)] pb-16">
      <span aria-hidden className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.22)_1.5px,transparent_1.6px)] [background-size:22px_22px]" />
      <div className="relative mx-auto max-w-[96rem] px-4 pt-5 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <RoundBtn label="عالم مها" href="/art">
            <Icon name="home" />
          </RoundBtn>
          <div className="flex gap-3" role="radiogroup" aria-label="أي الرسومات">
            {[
              { id: "all" as const, icon: "crayon" as const, label: "كل الرسومات" },
              { id: "values" as const, icon: "garden" as const, label: "رسومات القيم" },
            ].map((f) => (
              <button key={f.id} type="button" role="radio" aria-checked={only === f.id} aria-label={f.label} title={f.label} onClick={() => setOnly(f.id)} className={cn("grid size-16 place-items-center rounded-full border-[3px] border-[#26213f] transition-all duration-200 ease-[var(--ease-bounce)]", only === f.id ? "-translate-y-0.5 scale-110 bg-[#FFD866] shadow-[0_4px_0_#26213f]" : "bg-white/85")}>
                <MahaIcon name={f.icon} size={40} />
              </button>
            ))}
          </div>
          <span className="relative hidden h-24 w-20 sm:block">
            <Character id="maha" decorative sizes="160px" className="absolute bottom-0 !h-32 !w-auto" />
          </span>
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
          {list.map((d, k) => {
            const mine = gallery.find((a) => a.kind === "color" && a.page === d.id);
            const done = p.has(`color:${d.id}`);
            return (
              <li key={d.id} className="animate-rise" style={{ animationDelay: `${k * 50}ms` }}>
                <Link href={`/art/color/${d.id}`} className="group relative block rounded-[1.75rem] border-[4px] border-[#26213f] bg-white p-4 shadow-[0_7px_0_#26213f] transition-all duration-300 ease-[var(--ease-bounce)] hover:-translate-y-1.5 hover:rotate-[-1deg] active:translate-y-1 active:shadow-[0_2px_0_#26213f]">
                  <div className="aspect-square">
                    <LineArt drawing={d} fills={mine?.kind === "color" ? mine.fills : preview(d)} />
                  </div>
                  <p className="mt-2 text-center text-lg font-extrabold text-[#2a1d0c] sm:text-xl">{d.name}</p>
                  {done ? (
                    <span className="absolute -left-3 -top-3 animate-pop">
                      <Icon name="star" size={46} />
                    </span>
                  ) : null}
                  <span className="absolute -right-3 -top-3 grid size-12 place-items-center rounded-full border-[3px] border-[#26213f] bg-[#FFD866] opacity-0 shadow-[0_3px_0_#26213f] transition-opacity group-hover:opacity-100">
                    <MahaIcon name="crayon" size={30} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
