"use client";

import type { CSSProperties } from "react";
import { crayons } from "@/data/coloring";

const colorNames = ["أحمر", "برتقالي", "أصفر", "أخضر فاتح", "أخضر", "سماوي", "أزرق", "بنفسجي", "وردي غامق", "وردي", "بني فاتح", "بني", "أبيض", "رمادي", "كحلي"];

export function ColoredPencil({ color, horizontal = false }: { color: string; horizontal?: boolean }) {
  return (
    <svg viewBox={horizontal ? "0 0 100 30" : "0 0 30 100"} preserveAspectRatio={horizontal ? "none" : undefined} aria-hidden className="maha-pencil" style={{ "--pencil-color": color } as CSSProperties}>
      <g transform={horizontal ? "translate(100 0) rotate(90)" : undefined}>
        <path className="maha-pencil-body" d="M4 25 Q15 21 26 25 V89 Q26 97 19 97 H11 Q4 97 4 89Z" />
        <path fill="#ffdfac" d="M4 25 14 2Q15 0 16 2L26 25Q15 30 4 25Z" />
        <path fill={color} d="M11 10 14 2Q15 0 16 2L19 10Q15 12 11 10Z" />
        <path fill="none" d="M4 25 14 2Q15 0 16 2L26 25V89Q26 97 19 97H11Q4 97 4 89ZM4 25Q15 30 26 25" />
        <path stroke="none" fill="white" opacity=".55" d="M8 33 Q9 31 11 33 V86 Q9 89 8 86Z" />
        <path stroke="none" fill="#251b43" opacity=".16" d="M20 29 24 27 V86 Q23 94 20 93Z" />
        <path stroke="none" fill="#fff7dc" d="m15 49 2.2 5.8 5.8 2.2-5.8 2.2L15 65l-2.2-5.8L7 57l5.8-2.2z" />
      </g>
    </svg>
  );
}

export function Crayons({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  return (
    <div role="radiogroup" aria-label="الألوان" className="maha-pencil-tray">
      {crayons.map((color, index) => (
        <button key={color} type="button" role="radio" aria-checked={color === value} aria-label={colorNames[index]} title={colorNames[index]} onClick={() => onChange(color)}>
          <ColoredPencil color={color} horizontal />
        </button>
      ))}
    </div>
  );
}
