/**
 * Jamool's world control icons, drawn in the same kids' style as the
 * filter icons: chunky shapes, a thick ink outline, a soft offset shade and
 * bright fills. Buttons carry the words as labels for screen readers only.
 */
const INK = "#26213f";
const o = { stroke: INK, strokeWidth: 3.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export type IconName =
  | "home" | "next" | "prev" | "play" | "pause" | "speaker" | "mute" | "full" | "up" | "down" | "comment"
  | "star" | "close" | "replay" | "game" | "book" | "textUp" | "textDown" | "check" | "slides"
  | "bookmark" | "turtle" | "camel" | "rabbit" | "coin"
  | "music" | "musicOff" | "gear" | "robot" | "friends" | "bolt" | "erase" | "trophy" | "brain" | "shield";

/** Draws a shape twice: a dark offset shade, then the coloured shape with its outline. */
function S({ d, fill, shade }: { d: string; fill: string; shade?: string }) {
  return (
    <>
      <path d={d} fill={shade ?? "rgb(38 33 63 / 0.22)"} transform="translate(2.6 2.6)" />
      <path d={d} fill={fill} {...o} />
    </>
  );
}

const ARROW_LEFT = "M8 32 L30 10 V22 H52 a4 4 0 0 1 4 4 v12 a4 4 0 0 1 -4 4 H30 V54 Z";
const STAR = "M32 5 l7.8 15.8 17.4 2.5 -12.6 12.3 3 17.3 L32 44.7 16.4 52.9l3-17.3 L6.8 23.3l17.4-2.5z";

export function Icon({ name, size = 36, className }: { name: IconName; size?: number; className?: string }) {
  const s = { width: size, height: size, viewBox: "0 0 64 64", className: className ? `jamool-icon-art ${className}` : "jamool-icon-art", "aria-hidden": true, overflow: "visible" } as const;
  switch (name) {
    case "home":
      return (
        <svg {...s}>
          <S d="M12 30 V54 a3 3 0 0 0 3 3 H49 a3 3 0 0 0 3 -3 V30" fill="#FFC43D" />
          <S d="M5 32 L32 8 L59 32 a3 3 0 0 1 -4 4 L32 16 L9 36 a3 3 0 0 1 -4 -4z" fill="#F0563A" />
          <path d="M26 57 V42 a6 6 0 0 1 12 0 V57" fill="#2F7BEA" {...o} />
        </svg>
      );
    case "next":
      return (
        <svg {...s}>
          <S d={ARROW_LEFT} fill="#F0563A" />
          <path d="M44 27 h6" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
        </svg>
      );
    case "prev":
      return (
        <svg {...s}>
          <g transform="scale(-1 1) translate(-64 0)">
            <S d={ARROW_LEFT} fill="#7FD3FF" />
          </g>
        </svg>
      );
    case "play":
      return (
        <svg {...s}>
          <S d="M50 9.5 v45 a4 4 0 0 1 -6 3.4 L10.5 35.4 a4 4 0 0 1 0 -6.8 L44 6.1 a4 4 0 0 1 6 3.4z" fill="#5DAA3A" />
          <path d="M42 15 v8" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" opacity=".75" />
        </svg>
      );
    case "pause":
      return (
        <svg {...s}>
          <S d="M14 10 h11 a3 3 0 0 1 3 3 v38 a3 3 0 0 1 -3 3 h-11 a3 3 0 0 1 -3 -3 v-38 a3 3 0 0 1 3 -3z" fill="#F5A63A" />
          <S d="M39 10 h11 a3 3 0 0 1 3 3 v38 a3 3 0 0 1 -3 3 h-11 a3 3 0 0 1 -3 -3 v-38 a3 3 0 0 1 3 -3z" fill="#F5A63A" />
        </svg>
      );
    case "speaker":
      return (
        <svg {...s}>
          <S d="M6 24 h10 L32 10 V54 L16 40 H6 a2 2 0 0 1 -2 -2 V26 a2 2 0 0 1 2 -2z" fill="#2F7BEA" />
          <path d="M41 24 a12 12 0 0 1 0 16 M48 16 a22 22 0 0 1 0 32" fill="none" {...o} />
        </svg>
      );
    case "mute":
      return (
        <svg {...s}>
          <S d="M6 24 h10 L32 10 V54 L16 40 H6 a2 2 0 0 1 -2 -2 V26 a2 2 0 0 1 2 -2z" fill="#B9B4CC" />
          <path d="M42 24 l16 16 M58 24 L42 40" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M42 24 l16 16 M58 24 L42 40" stroke="#F0563A" strokeWidth="3.4" strokeLinecap="round" />
        </svg>
      );
    case "full":
      return (
        <svg {...s}>
          {["M6 24 V10 a4 4 0 0 1 4 -4 H24", "M40 6 H54 a4 4 0 0 1 4 4 V24", "M58 40 V54 a4 4 0 0 1 -4 4 H40", "M24 58 H10 a4 4 0 0 1 -4 -4 V40"].map((d) => (
            <g key={d}>
              <path d={d} fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
              <path d={d} fill="none" stroke="#8D6BE8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ))}
          <rect x="22" y="22" width="20" height="20" rx="4" fill="#D9CCFF" {...o} />
        </svg>
      );
    case "textUp":
    case "textDown":
      return (
        <svg {...s}>
          <S d="M8 12 h34 a4 4 0 0 1 4 4 v32 a4 4 0 0 1 -4 4 H8 a4 4 0 0 1 -4 -4 V16 a4 4 0 0 1 4 -4z" fill="#fff" />
          <text x="25" y="44" textAnchor="middle" fontSize={name === "textUp" ? 34 : 24} fontWeight="900" fill={INK} style={{ fontFamily: "var(--font-platform), sans-serif" }}>
            أ
          </text>
          <circle cx="50" cy="16" r="11" fill={name === "textUp" ? "#5DAA3A" : "#F0563A"} {...o} />
          <path d={name === "textUp" ? "M45 16 h10 M50 11 v10" : "M45 16 h10"} stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
        </svg>
      );
    case "replay":
      return (
        <svg {...s}>
          <path d="M50 22 A22 22 0 1 0 54 38" fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" />
          <path d="M50 22 A22 22 0 1 0 54 38" fill="none" stroke="#1E9E96" strokeWidth="6.5" strokeLinecap="round" />
          <S d="M58 8 L58 28 L38 26 Z" fill="#1E9E96" />
        </svg>
      );
    case "game":
      return (
        <svg {...s}>
          <S d="M16 16 h32 a14 14 0 0 1 13.6 17.3 l-3 12.5 a7 7 0 0 1 -12.2 2.7 L41 42 H23 l-5.4 6.5 a7 7 0 0 1 -12.2 -2.7 l-3 -12.5 A14 14 0 0 1 16 16z" fill="#8D6BE8" />
          <path d="M18 24 v12 M12 30 h12" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" />
          <circle cx="44" cy="26" r="4" fill="#FFC43D" stroke={INK} strokeWidth="2.4" />
          <circle cx="51" cy="33" r="4" fill="#F0563A" stroke={INK} strokeWidth="2.4" />
        </svg>
      );
    case "book":
      return (
        <svg {...s}>
          <S d="M5 16 V54 C 17 50 27 52 32 57 C 37 52 47 50 59 54 V16" fill="#F5A63A" />
          <path d="M32 14 C 26 9 16 8 9 10 V48 C 16 46 26 47 32 52 Z" fill="#FFF6E3" {...o} />
          <path d="M32 14 C 38 9 48 8 55 10 V48 C 48 46 38 47 32 52 Z" fill="#FFF6E3" {...o} />
          <path d="M14 21 c5 -1 9 -1 13 1 M14 29 c5 -1 9 -1 13 1 M37 22 c4 -2 8 -2 13 -1 M37 30 c4 -2 8 -2 13 -1" fill="none" stroke="#F5A63A" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case "close":
      return (
        <svg {...s}>
          <path d="M14 14 L50 50 M50 14 L14 50" stroke={INK} strokeWidth="16" strokeLinecap="round" />
          <path d="M14 14 L50 50 M50 14 L14 50" stroke="#F0563A" strokeWidth="8" strokeLinecap="round" />
        </svg>
      );
    case "check":
      return (
        <svg {...s}>
          <path d="M10 34 L25 49 L54 16" fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10 34 L25 49 L54 16" fill="none" stroke="#5DAA3A" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "slides":
      return (
        <svg {...s}>
          <S d="M18 6 h34 a4 4 0 0 1 4 4 v28 a4 4 0 0 1 -4 4 H18 a4 4 0 0 1 -4 -4 V10 a4 4 0 0 1 4 -4z" fill="#BFEDE3" />
          <S d="M10 20 h34 a4 4 0 0 1 4 4 v28 a4 4 0 0 1 -4 4 H10 a4 4 0 0 1 -4 -4 V24 a4 4 0 0 1 4 -4z" fill="#1E9E96" />
          <path d="M11 50 L22 37 L30 45 L35 40 L44 50" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="36" cy="30" r="4" fill="#FFC43D" stroke={INK} strokeWidth="2.4" />
        </svg>
      );
    case "star":
      return (
        <svg {...s}>
          <S d={STAR} fill="#FFC43D" shade="#C98A12" />
          <path d="M22 22 l4 -1" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity=".85" />
        </svg>
      );
    case "bookmark":
      return (
        <svg {...s}>
          <S d="M16 4 h32 a3 3 0 0 1 3 3 V58 a2 2 0 0 1 -3.2 1.6 L32 47 L16.2 59.6 A2 2 0 0 1 13 58 V7 a3 3 0 0 1 3 -3z" fill="#F0563A" />
          <path d="M32 14 l2.7 5.4 6 .9 -4.4 4.2 1 6 -5.3 -2.8 -5.3 2.8 1 -6 -4.4 -4.2 6 -.9z" fill="#FFC43D" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case "coin":
      return (
        <svg {...s}>
          <circle cx="34.6" cy="34.6" r="26" fill="#C98A12" />
          <circle cx="32" cy="32" r="26" fill="#FFC43D" {...o} />
          <circle cx="32" cy="32" r="18" fill="none" stroke="#E0A21E" strokeWidth="3" />
          <path d={STAR} fill="#FFE7A3" transform="translate(18.4 18.6) scale(0.42)" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        </svg>
      );
    case "turtle":
      return (
        <svg {...s}>
          <circle cx="54" cy="36" r="7" fill="#9BD67A" {...o} />
          <circle cx="56" cy="34" r="1.8" fill={INK} />
          <path d="M14 46 v8 M24 48 v8 M40 48 v8 M50 46 v8" stroke={INK} strokeWidth="9" strokeLinecap="round" />
          <path d="M14 46 v8 M24 48 v8 M40 48 v8 M50 46 v8" stroke="#9BD67A" strokeWidth="4" strokeLinecap="round" />
          <S d="M6 46 C 6 26 18 16 32 16 C 46 16 52 28 50 46 Z" fill="#5DAA3A" />
          <path d="M16 44 L22 30 L32 26 L42 30 L46 44 M22 30 L32 36 L42 30 M32 36 V46" fill="none" stroke="#3a7a22" strokeWidth="2.6" strokeLinejoin="round" />
        </svg>
      );
    case "camel":
      return (
        <svg {...s}>
          <path d="M16 44 v12 M26 46 v10 M38 46 v10 M46 44 v12" stroke={INK} strokeWidth="9" strokeLinecap="round" />
          <path d="M16 44 v12 M26 46 v10 M38 46 v10 M46 44 v12" stroke="#F5A63A" strokeWidth="4" strokeLinecap="round" />
          <S d="M8 40 C 8 30 14 22 22 22 C 26 22 27 14 33 14 C 39 14 40 22 44 26 C 47 22 49 16 54 16 C 59 16 61 22 58 26 L52 40 C 50 46 46 48 30 48 C 14 48 8 46 8 40z" fill="#F5A63A" />
          <circle cx="55" cy="20" r="1.8" fill={INK} />
          <path d="M20 30 c4 -2 8 -2 10 0" fill="none" stroke="#B8650E" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case "rabbit":
      return (
        <svg {...s}>
          <S d="M22 30 C 18 18 16 4 22 4 C 28 4 30 18 30 28 Z" fill="#fff" />
          <S d="M34 28 C 34 18 38 4 44 5 C 50 6 46 20 42 30 Z" fill="#fff" />
          <path d="M23 26 C 21 18 21 10 23 9 M41 26 C 42 18 44 11 44 10" fill="none" stroke="#FF9FB8" strokeWidth="3.4" strokeLinecap="round" />
          <S d="M10 46 C 10 34 20 26 32 26 C 44 26 54 34 54 46 C 54 54 46 59 32 59 C 18 59 10 54 10 46z" fill="#fff" />
          <circle cx="25" cy="42" r="2.4" fill={INK} />
          <circle cx="39" cy="42" r="2.4" fill={INK} />
          <path d="M29 48 h6 l-3 3z" fill="#FF9FB8" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="19" cy="49" r="3" fill="#FFC9D6" />
          <circle cx="45" cy="49" r="3" fill="#FFC9D6" />
        </svg>
      );
    case "music":
    case "musicOff":
      return (
        <svg {...s}>
          <S d="M22 14 L52 8 V42 a8 7 0 1 1 -6 -6.8 V20 L28 24 V48 a8 7 0 1 1 -6 -6.8z" fill={name === "music" ? "#8D6BE8" : "#B9B4CC"} />
          <path d="M30 18 l18 -4" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
          {name === "musicOff" ? (
            <>
              <path d="M8 8 L58 58" stroke={INK} strokeWidth="9" strokeLinecap="round" />
              <path d="M8 8 L58 58" stroke="#F0563A" strokeWidth="4" strokeLinecap="round" />
            </>
          ) : null}
        </svg>
      );
    case "gear":
      return (
        <svg {...s}>
          <S d="M27 4 h10 l2 8 a21 21 0 0 1 6 3.4 l8 -2.6 5 8.6 -6.2 5.6 a21 21 0 0 1 0 7 L58 39.6 l-5 8.6 -8 -2.6 a21 21 0 0 1 -6 3.4 l-2 8 H27 l-2 -8 a21 21 0 0 1 -6 -3.4 l-8 2.6 -5 -8.6 6.2 -5.6 a21 21 0 0 1 0 -7 L6 21.4 l5 -8.6 8 2.6 a21 21 0 0 1 6 -3.4z" fill="#7FD3FF" />
          <circle cx="32" cy="31" r="9" fill="#fff" {...o} />
        </svg>
      );
    case "robot":
      return (
        <svg {...s}>
          <path d="M32 6 v8" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="32" cy="6" r="4" fill="#F0563A" {...o} />
          <S d="M14 16 h36 a8 8 0 0 1 8 8 v22 a8 8 0 0 1 -8 8 H14 a8 8 0 0 1 -8 -8 V24 a8 8 0 0 1 8 -8z" fill="#FFC43D" />
          <rect x="14" y="25" width="36" height="14" rx="7" fill="#26213f" />
          <circle cx="24" cy="32" r="4" fill="#7FE7E0" />
          <circle cx="40" cy="32" r="4" fill="#7FE7E0" />
          <path d="M24 46 h16" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
        </svg>
      );
    case "friends":
      return (
        <svg {...s}>
          <S d="M4 56 a14 14 0 0 1 28 0z" fill="#2F7BEA" />
          <S d="M32 56 a14 14 0 0 1 28 0z" fill="#F0563A" />
          <S d="M18 18 a8 8 0 1 1 0 16 a8 8 0 1 1 0 -16z" fill="#FFD9B0" />
          <S d="M46 18 a8 8 0 1 1 0 16 a8 8 0 1 1 0 -16z" fill="#FFD9B0" />
          <path d="M15 27 h1 M21 27 h1 M43 27 h1 M49 27 h1" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...s}>
          <S d="M36 4 L12 36 H29 L24 60 L52 24 H34z" fill="#FFC43D" />
          <path d="M30 14 l-6 9" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
        </svg>
      );
    case "erase":
      return (
        <svg {...s}>
          <S d="M22 12 H54 a5 5 0 0 1 5 5 V47 a5 5 0 0 1 -5 5 H22 L5 32z" fill="#F5A63A" />
          <path d="M30 24 l16 16 M46 24 L30 40" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case "trophy":
      return (
        <svg {...s}>
          <path d="M16 14 H8 a8 10 0 0 0 12 14 M48 14 h8 a8 10 0 0 1 -12 14" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <S d="M16 8 H48 V24 a16 16 0 0 1 -32 0z" fill="#FFC43D" />
          <S d="M26 40 h12 v8 h8 a3 3 0 0 1 3 3 v6 H15 v-6 a3 3 0 0 1 3 -3 h8z" fill="#F5A63A" />
          <path d="M24 14 v10" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
        </svg>
      );
    case "brain":
      return (
        <svg {...s}>
          <S d="M24 8 a10 10 0 0 1 8 4 a10 10 0 0 1 18 4 a10 10 0 0 1 6 16 a10 10 0 0 1 -6 16 a10 10 0 0 1 -18 6 a10 10 0 0 1 -18 -6 a10 10 0 0 1 -6 -16 a10 10 0 0 1 6 -16 a10 10 0 0 1 10 -8z" fill="#FF9FB8" />
          <path d="M32 12 V54 M20 24 c4 0 6 3 6 6 M44 24 c-4 0 -6 3 -6 6 M18 40 c5 0 8 -2 8 -6 M46 40 c-5 0 -8 -2 -8 -6" fill="none" {...o} />
        </svg>
      );
    case "shield":
      return (
        <svg {...s}>
          <S d="M32 4 L56 12 V30 C56 46 46 55 32 60 C18 55 8 46 8 30 V12z" fill="#5DAA3A" />
          <path d="M22 31 l7 7 l14 -14" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "up":
    case "down":
    case "comment":
      return (
        <svg {...s}>
          <S d="M10 10 h44 a6 6 0 0 1 6 6 v24 a6 6 0 0 1 -6 6 H30 l-12 10 v-10 h-8 a6 6 0 0 1 -6 -6 V16 a6 6 0 0 1 6 -6z" fill="#F5A63A" />
        </svg>
      );
  }
}
