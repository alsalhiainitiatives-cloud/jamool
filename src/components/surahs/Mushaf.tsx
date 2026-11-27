import type { CSSProperties, ReactNode } from "react";
import { toIndic } from "@/data/surahs";
import { cn } from "@/lib/cn";

/*
 * A page laid out like a printed mushaf: a green floral frame, the surah
 * name in a cartouche, and verses flowing line by line with round verse
 * markers. Kept deliberately plain so a child sees the same page here as
 * in the mushaf at home.
 */

const tile = (() => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44">
<rect width="44" height="44" fill="#6FAE45"/>
<path d="M0 22c6-9 16-9 22 0s16 9 22 0" fill="none" stroke="#F4FAEC" stroke-width="2.2"/>
<path d="M0 22c6 9 16 9 22 0s16-9 22 0" fill="none" stroke="#3E7F2A" stroke-width="1.4"/>
<path d="M11 13c2-4 6-4 7 0-3 2-5 2-7 0zM33 31c-2 4-6 4-7 0 3-2 5-2 7 0z" fill="#C9E7A9"/>
<g transform="translate(22 22)">
<ellipse rx="3.6" ry="6.4" fill="#E8789B"/><ellipse rx="3.6" ry="6.4" fill="#E8789B" transform="rotate(60)"/><ellipse rx="3.6" ry="6.4" fill="#E8789B" transform="rotate(120)"/>
<circle r="3.4" fill="#F9D3DF"/><circle r="1.5" fill="#C2456E"/>
</g>
<circle cx="0" cy="0" r="3" fill="#F9D3DF"/><circle cx="44" cy="0" r="3" fill="#F9D3DF"/><circle cx="0" cy="44" r="3" fill="#F9D3DF"/><circle cx="44" cy="44" r="3" fill="#F9D3DF"/>
</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
})();

const floral: CSSProperties = { backgroundImage: tile, backgroundSize: "60px 60px" };

export function MushafPage({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-md p-4 shadow-lift sm:p-7", className)} style={floral}>
      <div className="rounded-sm bg-white p-1.5 ring-[3px] ring-[#2f6a22] sm:p-2">
        <div className="rounded-sm ring-1 ring-[#2f6a22]/60">
          {/* Surah name band */}
          <div className="relative m-1.5 grid h-16 place-items-center rounded-sm ring-2 ring-[#2f6a22] sm:h-20" style={floral}>
            <h2 className="rounded-[999px] bg-[#EEF4E6] px-8 py-0.5 font-mushaf text-2xl leading-[1.9] text-[#1d2b17] ring-2 ring-[#2f6a22] sm:px-14 sm:text-3xl">
              سُورَةُ {title}
            </h2>
          </div>
          <div className="px-3 pb-6 pt-4 sm:px-8 sm:pb-8">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Round verse-end marker with the verse number, as printed in the mushaf. */
export function AyahMarker({ n, tone = "green", className }: { n: number; tone?: "green" | "red" | "gold"; className?: string }) {
  const color = { green: "#3E7F2A", red: "#C2412D", gold: "#B7791F" }[tone];
  return (
    <svg aria-label={`الآية ${toIndic(n)}`} role="img" viewBox="0 0 40 40" className={cn("mx-1 inline-block size-[1.05em] align-[-0.18em]", className)}>
      <circle cx="20" cy="20" r="17" fill="#fff" stroke={color} strokeWidth="2.4" />
      <circle cx="20" cy="20" r="13.5" fill="none" stroke={color} strokeWidth="1" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <circle key={a} cx={20 + 17 * Math.cos((a * Math.PI) / 180)} cy={20 + 17 * Math.sin((a * Math.PI) / 180)} r="2.1" fill={color} />
      ))}
      <text x="20" y="21" textAnchor="middle" dominantBaseline="central" fontSize={n > 9 ? 14 : 17} fontFamily="Amiri, serif" fontWeight="700" fill="#1d2b17">
        {toIndic(n)}
      </text>
    </svg>
  );
}

/** Line styling shared by the readable and the blank (recitation) page. */
export const mushafText = "font-mushaf text-[1.65rem] leading-[2.35] text-[#141a12] sm:text-[2.35rem] sm:leading-[2.3]";
