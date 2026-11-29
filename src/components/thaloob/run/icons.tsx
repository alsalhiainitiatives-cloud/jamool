/**
 * The game's own icon set (inline SVG, chunky cartoon style). Gems differ by
 * shape as well as colour, so they never rely on colour alone.
 */
import type { PowerId } from "@/lib/thaaloob-run/powers";

type P = { size?: number; className?: string };
const S = ({ size = 28, className, children, vb = "0 0 48 48" }: P & { children: React.ReactNode; vb?: string }) => (
  <svg width={size} height={size} viewBox={vb} className={className} aria-hidden focusable="false">
    {children}
  </svg>
);
const ink = "#26213F";

export const CoinIcon = (p: P) => (
  <S {...p}>
    <circle cx="24" cy="25" r="18" fill="#C98A12" />
    <circle cx="24" cy="23" r="18" fill="#F7C23C" stroke={ink} strokeWidth="2.5" />
    <circle cx="24" cy="23" r="12.5" fill="#FFE07A" />
    <path d="m24 14 2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6-4.5-4.1 6-.7Z" fill="#F7B21C" />
  </S>
);

export const GemIcon = ({ i, empty, ...p }: P & { i: number; empty?: boolean }) => {
  const fill = empty ? "#ffffff55" : ["#FF4D6D", "#4DABF7", "#51CF66"][i];
  const shapes = [
    <path key="0" d="M24 5 38 24 24 43 10 24Z" />,
    <path key="1" d="M13 12h22l7 9-18 21L6 21Z" />,
    <path key="2" d="M24 5 40 14v20L24 43 8 34V14Z" />,
  ];
  return (
    <S {...p}>
      <g fill={fill} stroke={empty ? "#ffffffaa" : ink} strokeWidth="2.5" strokeLinejoin="round" strokeDasharray={empty ? "4 3" : undefined}>
        {shapes[i]}
      </g>
      {!empty && <path d="M17 17 22 12" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />}
    </S>
  );
};

export const KeyIcon = ({ empty, ...p }: P & { empty?: boolean }) => (
  <S {...p}>
    <g fill={empty ? "#ffffff44" : "#F7C23C"} stroke={empty ? "#ffffffaa" : ink} strokeWidth="2.5" strokeLinejoin="round">
      <circle cx="17" cy="17" r="9" />
      <path d="M23 23 39 39l-3 3-3-3-3 3-3-3 2-2-6-6Z" />
    </g>
    {!empty && <circle cx="17" cy="17" r="3.5" fill="#E2473D" />}
  </S>
);

export const HeartIcon = ({ empty, ...p }: P & { empty?: boolean }) => (
  <S {...p}>
    <path d="M24 41S7 30 7 18c0-6 4-10 9-10 4 0 7 2 8 5 1-3 4-5 8-5 5 0 9 4 9 10 0 12-17 23-17 23Z" fill={empty ? "#ffffff33" : "#FF5C7A"} stroke={empty ? "#ffffffaa" : ink} strokeWidth="2.5" strokeLinejoin="round" />
    {!empty && <path d="M14 16c1-3 3-4 5-4" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" fill="none" />}
  </S>
);

export const StarIcon = ({ on = true, ...p }: P & { on?: boolean }) => (
  <S {...p}>
    <path d="m24 4 6 12.6 13.8 1.7-10.2 9.5 2.7 13.7L24 34.8l-12.3 6.7 2.7-13.7L4.2 18.3 18 16.6Z" fill={on ? "#FFC43D" : "#ffffff30"} stroke={on ? ink : "#ffffff90"} strokeWidth="2.5" strokeLinejoin="round" />
    {on && <path d="M17 18c2-1 4-1 5-3" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" fill="none" />}
  </S>
);

export const LockIcon = (p: P) => (
  <S {...p}>
    <rect x="10" y="21" width="28" height="22" rx="6" fill="#8D93B8" stroke={ink} strokeWidth="2.5" />
    <path d="M16 21v-5a8 8 0 0 1 16 0v5" fill="none" stroke={ink} strokeWidth="4" />
    <circle cx="24" cy="31" r="3" fill={ink} />
  </S>
);

const icon = (d: React.ReactNode) => (p: P) => <S {...p}>{d}</S>;

export const PauseIcon = icon(<g fill="currentColor"><rect x="13" y="10" width="8" height="28" rx="3" /><rect x="27" y="10" width="8" height="28" rx="3" /></g>);
export const PlayIcon = icon(<path d="M16 9 39 24 16 39Z" fill="currentColor" strokeLinejoin="round" />);
export const HomeIcon = icon(<path d="M8 23 24 9l16 14v17H29V30h-10v10H8Z" fill="currentColor" strokeLinejoin="round" />);
export const BackIcon = icon(<path d="M19 12 31 24 19 36" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />);
export const RetryIcon = icon(<g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"><path d="M37 24a13 13 0 1 1-4-9.4" /><path d="M34 6v9h-9" strokeLinejoin="round" /></g>);
export const GearIcon = icon(
  <g fill="currentColor">
    <path d="M21 5h6l1 5 4 2 4-3 4 4-3 4 2 4 5 1v6l-5 1-2 4 3 4-4 4-4-3-4 2-1 5h-6l-1-5-4-2-4 3-4-4 3-4-2-4-5-1v-6l5-1 2-4-3-4 4-4 4 3 4-2Z" />
    <circle cx="24" cy="24" r="6" fill="#fff" />
  </g>,
);
export const TrophyIcon = icon(
  <g strokeLinejoin="round">
    <path d="M14 7h20v10a10 10 0 0 1-20 0Z" fill="#FFC43D" stroke={ink} strokeWidth="2.5" />
    <path d="M14 11H7c0 6 3 9 8 9m19-9h7c0 6-3 9-8 9" fill="none" stroke={ink} strokeWidth="2.5" />
    <path d="M21 27h6v6h-6zM15 40h18l-2-7H17Z" fill="#F5A63A" stroke={ink} strokeWidth="2.5" />
  </g>,
);
export const HangerIcon = icon(
  <g fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 13a4 4 0 1 1 6 3.5c-1.2.7-2 1.6-2 3V22L6 34c-2 1.5-1 4 1.5 4h33c2.5 0 3.5-2.5 1.5-4L24 22" />
  </g>,
);
export const MapIcon = icon(<g strokeLinejoin="round" stroke={ink} strokeWidth="2.5"><path d="M6 11 17 7l14 4 11-4v30l-11 4-14-4-11 4Z" fill="#9FE0C9" /><path d="M17 7v30m14-26v30" fill="none" /><path d="m33 19 4 4m0-4-4 4" stroke="#E2473D" strokeWidth="3" /></g>);
export const InfinityIcon = icon(<path d="M14 16c-5 0-8 4-8 8s3 8 8 8c8 0 12-16 20-16 5 0 8 4 8 8s-3 8-8 8c-8 0-12-16-20-16Z" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />);
export const TargetIcon = icon(<g fill="none" stroke="currentColor" strokeWidth="4"><circle cx="24" cy="24" r="17" /><circle cx="24" cy="24" r="9" /><circle cx="24" cy="24" r="2.5" fill="currentColor" /></g>);
export const MusicIcon = icon(<g fill="currentColor"><path d="M18 10 38 6v26" fill="none" stroke="currentColor" strokeWidth="4" /><path d="M18 10v24" stroke="currentColor" strokeWidth="4" /><ellipse cx="13" cy="35" rx="6" ry="5" /><ellipse cx="33" cy="32" rx="6" ry="5" /></g>);
export const SoundIcon = icon(<g fill="currentColor"><path d="M8 18h8l10-8v28l-10-8H8Z" /><path d="M32 17c3 3 3 11 0 14m5-19c6 6 6 18 0 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></g>);
export const ChestIcon = icon(
  <g stroke={ink} strokeWidth="2.5" strokeLinejoin="round">
    <path d="M7 22h34v18H7Z" fill="#B5834F" />
    <path d="M7 22c0-8 6-12 17-12s17 4 17 12Z" fill="#9A6338" />
    <path d="M7 22h34" />
    <rect x="20" y="19" width="8" height="9" rx="2" fill="#F7C23C" />
  </g>,
);
export const ArrowIcon = ({ dir, ...p }: P & { dir: "up" | "down" | "left" | "right" }) => (
  <S {...p}>
    <path
      d="M24 8 40 26H30v14H18V26H8Z"
      fill="currentColor"
      strokeLinejoin="round"
      transform={`rotate(${{ up: 0, right: 90, down: 180, left: 270 }[dir]} 24 24)`}
    />
  </S>
);

export function PowerIcon({ id, ...p }: P & { id: PowerId }) {
  const d: Record<PowerId, React.ReactNode> = {
    magnet: <g stroke={ink} strokeWidth="2.5" strokeLinejoin="round"><path d="M10 8h9v17a5 5 0 0 0 10 0V8h9v17a14 14 0 0 1-28 0Z" fill="#E2473D" /><path d="M10 8h9v6h-9zM29 8h9v6h-9z" fill="#E9ECEF" /></g>,
    shield: <path d="M24 5 40 11v12c0 10-7 17-16 20C15 40 8 33 8 23V11Z" fill="#2F7BEA" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />,
    boots: <g stroke={ink} strokeWidth="2.5" strokeLinejoin="round"><path d="M14 8h11v18l12 5c3 1 3 4 3 7H12Z" fill="#5DAA3A" /><path d="M14 18c-5-2-9-1-11 1 3 1 6 3 11 3" fill="#fff" /></g>,
    doubler: <g stroke={ink} strokeWidth="2.5"><circle cx="19" cy="26" r="12" fill="#F7C23C" /><circle cx="29" cy="21" r="12" fill="#FFE07A" /><text x="29" y="26" textAnchor="middle" fontSize="13" fontWeight="900" fill={ink} stroke="none">×2</text></g>,
    wings: <g stroke={ink} strokeWidth="2.5" strokeLinejoin="round" fill="#fff"><path d="M23 22C17 12 8 10 3 12c3 3 3 7 6 9-2 1-3 4-2 6 4 0 10 0 16-5Z" /><path d="M25 22c6-10 15-12 20-10-3 3-3 7-6 9 2 1 3 4 2 6-4 0-10 0-16-5Z" /></g>,
    clock: <g stroke={ink} strokeWidth="2.5"><circle cx="24" cy="25" r="16" fill="#8D6BE8" /><circle cx="24" cy="25" r="12" fill="#fff" /><path d="M24 17v8l5 4" fill="none" strokeLinecap="round" /><path d="M19 6h10" strokeLinecap="round" /></g>,
  };
  return <S {...p}>{d[id]}</S>;
}

/** Simple achievement emblems. */
export function BadgeIcon({ icon: name, ...p }: P & { icon: string }) {
  const body: Record<string, React.ReactNode> = {
    flag: <path d="M14 42V6m0 2h20l-5 6 5 6H14" fill="#E2473D" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />,
    tree: <g stroke={ink} strokeWidth="2.5"><path d="M22 30h4v12h-4z" fill="#8A5A33" /><circle cx="24" cy="20" r="13" fill="#5DAA3A" /></g>,
    palm: <g stroke={ink} strokeWidth="2.5" strokeLinejoin="round"><path d="M23 18c1 9 0 17-3 24h5c2-7 3-15 1-24" fill="#A87442" /><path d="M24 18c-6-6-13-6-17-3 6 0 10 2 17 3Zm0 0c6-6 13-6 17-3-6 0-10 2-17 3Zm0 0c-3-7-1-12 3-14-1 5-2 9-3 14Z" fill="#3E9E45" /></g>,
    door: <g stroke={ink} strokeWidth="2.5" strokeLinejoin="round"><path d="M9 42V14l15-8 15 8v28Z" fill="#C98F57" /><path d="M17 42V24h14v18" fill="#1E9E96" /></g>,
    crystal: <path d="M24 4 34 16 30 42H18L14 16Z" fill="#B98CFF" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />,
    cloud: <path d="M12 36a8 8 0 0 1 1-16 11 11 0 0 1 21-2 9 9 0 0 1 2 18Z" fill="#fff" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />,
    gem: <path d="M13 12h22l7 9-18 21L6 21Z" fill="#4DABF7" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />,
    jump: <g fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round"><path d="M8 40c6-24 26-24 32 0" strokeDasharray="4 4" /><path d="M24 6v12m-6-6 6-6 6 6" /></g>,
    star: <path d="m24 4 6 12.6 13.8 1.7-10.2 9.5 2.7 13.7L24 34.8l-12.3 6.7 2.7-13.7L4.2 18.3 18 16.6Z" fill="#FFC43D" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />,
    coin: <g stroke={ink} strokeWidth="2.5"><circle cx="24" cy="24" r="17" fill="#F7C23C" /><circle cx="24" cy="24" r="11" fill="#FFE07A" /></g>,
    bolt: <path d="M27 4 10 27h12l-3 17 19-25H26Z" fill="#FFD34E" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />,
    wind: <g fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round"><path d="M6 18h26a5 5 0 1 0-5-5M6 26h32a5 5 0 1 1-5 5M6 34h16" /></g>,
    globe: <g stroke={ink} strokeWidth="2.5"><circle cx="24" cy="24" r="17" fill="#4DABF7" /><path d="M13 14c5 2 6 6 3 9s0 7 4 8M30 9c-2 4 1 6 5 6s5 5 2 8" fill="#69DB7C" /></g>,
  };
  return <S {...p}>{body[name] ?? body.star}</S>;
}
