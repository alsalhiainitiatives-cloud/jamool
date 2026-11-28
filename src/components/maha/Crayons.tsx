"use client";

import { crayons } from "@/data/coloring";
import { cn } from "@/lib/cn";

const INK = "#26213f";

/** One coloured pencil, drawn pointing toward the paper. */
function PencilUp({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 30 120" className="block h-24 w-7" aria-hidden>
      <path d="M3 34 V114 a5 5 0 0 0 5 5 H22 a5 5 0 0 0 5 -5 V34 Z" fill={color} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M9 40 V112" stroke="#fff" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
      <path d="M3 34 L15 4 L27 34 Z" fill="#F4D3A3" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M15 4 L11 14 H19 Z" fill={color} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function Pencil({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 170 30" className="block h-8 w-[10.5rem]" aria-hidden>
      <path d="M34 3 H160 a6 6 0 0 1 6 6 V21 a6 6 0 0 1 -6 6 H34 Z" fill={color} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M40 9 H158" stroke="#fff" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
      <path d="M34 3 L4 15 L34 27 Z" fill="#F4D3A3" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M4 15 L14 11 V19 Z" fill={color} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M140 3 V27 M146 3 V27" stroke={INK} strokeOpacity=".35" strokeWidth="2" />
    </svg>
  );
}

/**
 * The pencil box: a column of pencils beside the paper on wide screens and
 * a row under it on phones. The chosen pencil slides out toward the paper.
 */
export function Crayons({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return (
    <div role="radiogroup" aria-label="الألوان" className="no-scrollbar flex gap-1.5 overflow-x-auto px-2 pb-1 pt-5 lg:flex-col lg:overflow-visible lg:p-0">
      {crayons.map((c) => {
        const on = c === value;
        return (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={`لون ${c}`}
            onClick={() => onChange(c)}
            className={cn("shrink-0 transition-transform duration-300 ease-[var(--ease-bounce)]", on ? "max-lg:-translate-y-4 lg:translate-x-8" : "hover:max-lg:-translate-y-1.5 hover:lg:translate-x-3")}
          >
            <span className="hidden -scale-x-100 lg:block">
              <Pencil color={c} />
            </span>
            <span className="lg:hidden">
              <PencilUp color={c} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
