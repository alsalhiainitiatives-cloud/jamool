/**
 * Team emblems in Jamool's kids' icon style: chunky shapes, thick ink
 * outline and a soft offset shade.
 */
const INK = "#26213f";
const o = { stroke: INK, strokeWidth: 3.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export type EmblemId = "star" | "moon" | "bolt" | "crown" | "rocket" | "heart";
export const emblems: EmblemId[] = ["star", "moon", "bolt", "crown", "rocket", "heart"];

function S({ d, fill }: { d: string; fill: string }) {
  return (
    <>
      <path d={d} fill="rgb(38 33 63 / 0.22)" transform="translate(2.6 2.6)" />
      <path d={d} fill={fill} {...o} />
    </>
  );
}

export function Emblem({ id, size }: { id: EmblemId; size?: number }) {
  const p = { viewBox: "0 0 64 64", width: size ?? "100%", height: size ?? "100%", "aria-hidden": true, overflow: "visible" } as const;
  switch (id) {
    case "star":
      return (
        <svg {...p}>
          <S d="M32 5 l7.8 15.8 17.4 2.5 -12.6 12.3 3 17.3 L32 44.7 16.4 52.9l3-17.3 L6.8 23.3l17.4-2.5z" fill="#FFC43D" />
          <path d="M26 20 l3 -6" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
        </svg>
      );
    case "moon":
      return (
        <svg {...p}>
          <S d="M40 6 A26 26 0 1 0 58 44 A20 20 0 1 1 40 6z" fill="#7FD3FF" />
          <circle cx="24" cy="30" r="3" fill="#fff" opacity=".7" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...p}>
          <S d="M36 4 L12 36 H29 L24 60 L52 24 H34z" fill="#FFC43D" />
        </svg>
      );
    case "crown":
      return (
        <svg {...p}>
          <S d="M6 18 L20 32 L32 10 L44 32 L58 18 L52 50 H12z" fill="#F5A63A" />
          <circle cx="22" cy="42" r="3" fill="#F0563A" {...o} />
          <circle cx="32" cy="42" r="3" fill="#2F7BEA" {...o} />
          <circle cx="42" cy="42" r="3" fill="#5DAA3A" {...o} />
        </svg>
      );
    case "rocket":
      return (
        <svg {...p}>
          <S d="M20 44 L10 54 L12 42z M44 44 L54 54 L52 42z" fill="#F0563A" />
          <S d="M32 4 C44 14 46 30 42 48 H22 C18 30 20 14 32 4z" fill="#fff" />
          <circle cx="32" cy="24" r="6" fill="#7FD3FF" {...o} />
          <S d="M26 48 h12 l-6 12z" fill="#FFC43D" />
        </svg>
      );
    case "heart":
      return (
        <svg {...p}>
          <S d="M32 56 C 12 42 4 32 6 20 C 8 10 20 6 28 12 C 30 13 31 15 32 17 C 33 15 34 13 36 12 C 44 6 56 10 58 20 C 60 32 52 42 32 56 Z" fill="#FF6B8A" />
          <path d="M14 18 C 16 14 20 12 24 13" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity=".8" />
        </svg>
      );
  }
}
