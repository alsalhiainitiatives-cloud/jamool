/**
 * Kids' sticker icons for Maha's world, drawn in the same style as the rest
 * of the platform: chunky shapes, a thick ink outline and an offset shade.
 */
const INK = "#26213f";
const o = { stroke: INK, strokeWidth: 3.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function S({ d, fill, shade }: { d: string; fill: string; shade?: string }) {
  return (
    <>
      <path d={d} fill={shade ?? "rgb(38 33 63 / 0.22)"} transform="translate(2.6 2.6)" />
      <path d={d} fill={fill} {...o} />
    </>
  );
}

export type MahaIconName =
  | "discipline" | "honesty" | "determination" | "tolerance" | "cooperation" | "belonging"
  | "garden" | "palette" | "crayon" | "brush" | "magic" | "lock" | "eraser" | "bucket" | "save" | "undo" | "sprout";

export function MahaIcon({ name, size = 48, className }: { name: MahaIconName; size?: number; className?: string }) {
  const s = { width: size, height: size, viewBox: "0 0 64 64", className: className ? `jamool-icon-art ${className}` : "jamool-icon-art", "aria-hidden": true, overflow: "visible" } as const;
  switch (name) {
    case "discipline":
      return (
        <svg {...s}>
          <S d="M10 16 a8 8 0 0 1 14 -6 z M54 16 a8 8 0 0 0 -14 -6 z" fill="#FFC43D" />
          <path d="M18 54 l-5 6 M46 54 l5 6" {...o} strokeWidth={5} />
          <S d="M32 10 a24 24 0 1 1 0 48 a24 24 0 1 1 0 -48z" fill="#3E9BC8" />
          <circle cx="32" cy="34" r="17" fill="#fff" {...o} />
          <path d="M32 34 V23 M32 34 l8 5" {...o} strokeWidth={4} />
          <circle cx="32" cy="34" r="2.6" fill={INK} />
        </svg>
      );
    case "honesty":
      return (
        <svg {...s}>
          <S d="M32 4 L54 12 V30 C 54 46 44 55 32 60 C 20 55 10 46 10 30 V12 Z" fill="#3FB57F" />
          <path d="M20 31 L29 40 L45 22" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 31 L29 40 L45 22" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "determination":
      return (
        <svg {...s}>
          <S d="M4 56 L24 22 L32 34 L40 26 L60 56 Z" fill="#E0A93A" />
          <path d="M24 22 L30 32 L26 30 L22 34 L18 31 Z" fill="#fff" {...o} strokeWidth={2.6} />
          <path d="M40 26 V6" {...o} strokeWidth={4} />
          <S d="M41 7 L56 12 L41 17 Z" fill="#F0563A" />
        </svg>
      );
    case "tolerance":
      return (
        <svg {...s}>
          <S d="M32 40 C 18 30 12 22 16 14 C 20 7 29 9 32 16 C 35 9 44 7 48 14 C 52 22 46 30 32 40 Z" fill="#E2709E" />
          <S d="M4 46 C 10 40 18 40 24 44 L32 50 L40 44 C 46 40 54 40 60 46 L60 58 H4 Z" fill="#FFD3A8" />
          <path d="M20 13 c2 -2 5 -2 7 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "cooperation":
      return (
        <svg {...s}>
          <S d="M6 12 H30 V22 C 38 18 38 34 30 30 V40 H6 Z" fill="#2F8C9C" />
          <S d="M30 12 H58 V40 H30 V30 C 38 34 38 18 30 22 Z" fill="#FFC43D" />
          <S d="M6 40 H58 V58 H6 Z" fill="#F0563A" />
        </svg>
      );
    case "belonging":
      return (
        <svg {...s}>
          <path d="M12 60 V6" {...o} strokeWidth={5} />
          <S d="M14 8 H56 V36 H14 Z" fill="#1F9A5B" />
          <path d="M24 24 h22 M27 30 h16" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="12" cy="6" r="4" fill="#FFC43D" {...o} strokeWidth={2.4} />
        </svg>
      );
    case "garden":
      return (
        <svg {...s}>
          <path d="M32 34 V60" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          <path d="M32 34 V60" stroke="#5DAA3A" strokeWidth="4" strokeLinecap="round" />
          <S d="M32 50 C 22 40 12 44 10 50 C 18 54 26 54 32 50 Z" fill="#5DAA3A" />
          {[0, 72, 144, 216, 288].map((a) => (
            <g key={a} transform={`rotate(${a} 32 22)`}>
              <path d="M32 22 C 20 10 26 0 32 4 C 38 0 44 10 32 22 Z" fill="#E2709E" {...o} />
            </g>
          ))}
          <circle cx="32" cy="22" r="7" fill="#FFC43D" {...o} />
        </svg>
      );
    case "palette":
      return (
        <svg {...s}>
          <S d="M32 6 C 48 6 60 16 60 30 C 60 40 50 40 46 38 C 40 36 38 42 42 48 C 46 54 40 58 32 58 C 16 58 4 46 4 32 C 4 16 16 6 32 6 Z" fill="#E8B77A" />
          <circle cx="20" cy="22" r="5" fill="#F0563A" {...o} strokeWidth={2.4} />
          <circle cx="34" cy="16" r="5" fill="#FFC43D" {...o} strokeWidth={2.4} />
          <circle cx="47" cy="24" r="5" fill="#2F7BEA" {...o} strokeWidth={2.4} />
          <circle cx="16" cy="38" r="5" fill="#5DAA3A" {...o} strokeWidth={2.4} />
          <circle cx="28" cy="46" r="5" fill="#8D6BE8" {...o} strokeWidth={2.4} />
        </svg>
      );
    case "crayon":
      return (
        <svg {...s}>
          <g transform="rotate(-40 32 32)">
            <S d="M24 12 H40 V50 H24 Z" fill="#F0563A" />
            <S d="M24 50 H40 L32 62 Z" fill="#FFD3A8" />
            <path d="M30 58 L32 62 L34 58 Z" fill="#F0563A" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
            <path d="M24 20 H40 M24 42 H40" stroke={INK} strokeWidth="2.6" />
            <rect x="24" y="4" width="16" height="8" rx="2" fill="#FF9FB8" {...o} />
          </g>
        </svg>
      );
    case "brush":
      return (
        <svg {...s}>
          <g transform="rotate(-40 32 32)">
            <S d="M28 4 H36 V36 H28 Z" fill="#C98A5A" />
            <S d="M26 36 H38 V42 H26 Z" fill="#B9B4CC" />
            <S d="M26 42 H38 C 40 52 36 60 32 62 C 28 60 24 52 26 42 Z" fill="#2F7BEA" />
          </g>
        </svg>
      );
    case "magic":
      return (
        <svg {...s}>
          <g transform="rotate(-40 30 36)">
            <S d="M26 22 H34 V62 H26 Z" fill="#8D6BE8" />
            <path d="M26 30 H34 M26 54 H34" stroke="#fff" strokeWidth="3" />
          </g>
          <S d="M44 2 l3.6 7.4 8.2 1.2 -6 5.8 1.4 8.1 -7.2 -3.8 -7.2 3.8 1.4 -8.1 -6 -5.8 8.2 -1.2z" fill="#FFC43D" />
          <circle cx="14" cy="12" r="3" fill="#7FD3FF" {...o} strokeWidth={2} />
          <circle cx="58" cy="34" r="2.6" fill="#F0563A" {...o} strokeWidth={2} />
        </svg>
      );
    case "lock":
      return (
        <svg {...s}>
          <path d="M20 28 V20 a12 12 0 0 1 24 0 V28" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
          <path d="M20 28 V20 a12 12 0 0 1 24 0 V28" fill="none" stroke="#B9B4CC" strokeWidth="4.4" strokeLinecap="round" />
          <S d="M12 28 H52 a4 4 0 0 1 4 4 V54 a4 4 0 0 1 -4 4 H12 a4 4 0 0 1 -4 -4 V32 a4 4 0 0 1 4 -4z" fill="#FFC43D" />
          <circle cx="32" cy="42" r="4.4" fill={INK} />
        </svg>
      );
    case "eraser":
      return (
        <svg {...s}>
          <g transform="rotate(-35 32 32)">
            <S d="M14 22 H50 a4 4 0 0 1 4 4 V40 a4 4 0 0 1 -4 4 H14 a4 4 0 0 1 -4 -4 V26 a4 4 0 0 1 4 -4z" fill="#FF9FB8" />
            <path d="M32 22 V44" stroke={INK} strokeWidth="3" />
            <path d="M34 24 H50 a2 2 0 0 1 2 2 V42 a2 2 0 0 1 -2 2 H34 Z" fill="#7FD3FF" />
          </g>
        </svg>
      );
    case "bucket":
      return (
        <svg {...s}>
          <S d="M10 24 L36 8 L54 34 L28 50 Z" fill="#B9B4CC" />
          <path d="M54 34 C 60 44 58 54 52 54 C 46 54 46 46 52 40" fill="#2F7BEA" {...o} />
          <path d="M14 28 L36 14" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
        </svg>
      );
    case "save":
      return (
        <svg {...s}>
          <S d="M10 8 H46 L56 18 V54 a3 3 0 0 1 -3 3 H11 a3 3 0 0 1 -3 -3 V11 a3 3 0 0 1 3 -3z" fill="#5DAA3A" />
          <rect x="18" y="8" width="24" height="14" fill="#fff" {...o} />
          <rect x="16" y="32" width="32" height="20" rx="2" fill="#fff" {...o} />
          <path d="M22 40 l6 6 12 -12" fill="none" stroke="#5DAA3A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "undo":
      return (
        <svg {...s}>
          <path d="M18 26 H40 a14 14 0 0 1 0 28 H26" fill="none" stroke={INK} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18 26 H40 a14 14 0 0 1 0 28 H26" fill="none" stroke="#7FD3FF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <S d="M4 26 L22 10 V42 Z" fill="#7FD3FF" />
        </svg>
      );
    case "sprout":
      return (
        <svg {...s}>
          <path d="M32 60 V30" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          <path d="M32 60 V30" stroke="#5DAA3A" strokeWidth="4" strokeLinecap="round" />
          <S d="M32 34 C 30 18 16 12 6 14 C 8 28 20 34 32 34 Z" fill="#7CC95A" />
          <S d="M32 30 C 34 16 46 8 58 10 C 56 24 44 30 32 30 Z" fill="#5DAA3A" />
        </svg>
      );
  }
}
