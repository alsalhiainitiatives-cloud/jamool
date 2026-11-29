import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const ink = "#29213f";
const cream = "#fff4db";

function Star({ x, y, fill = "#ffd66e" }: { x: number; y: number; fill?: string }) {
  return <path d="M0-5 1.6-1.6 5 0 1.6 1.6 0 5-1.6 1.6-5 0-1.6-1.6Z" transform={`translate(${x} ${y})`} fill={fill} />;
}

const drawings = {
  toybox: <>
    <path d="M15 33 10 25l10-6 6 9m10 1 2-14 11 2-2 13" fill="#a4d9ff" />
    <path d="m22 27 5-14 11 5-6 14" fill="#fbab68" />
    <path d="m9 31 7 21c10 4 24 4 34-1l5-22" fill="#ed7774" />
    <path d="M8 29c10 3 30 4 47-2l-1 7C41 40 20 39 9 36Z" fill="#ffc582" />
    <path d="M26 45c4 3 7 3 11-1" fill="none" />
    <Star x={52} y={12} />
  </>,
  notebook: <>
    <path d="M12 16c7-3 18-4 30-3l2 32c0 5-2 8-7 8L13 51a5 5 0 0 1-5-5l1-26c0-2 1-3 3-4Z" fill="#ffc674" />
    <path d="M16 18c7-2 17-3 24-2l2 29c-7-1-16-1-26 1Z" fill={cream} />
    <path d="m21 27 13-1m-13 8 9-1m-17-9-5 1m5 9-5 1" fill="none" />
    <path d="m33 46 5-11 14-18 6 5-14 20Z" fill="#8cd5bd" />
    <path d="m33 46 5-11 6 7Z" fill="#ffd79f" />
    <path d="m50 19 3-4c2-2 4-1 6 1 1 2 1 4-1 6Z" fill="#ff9a9c" />
  </>,
  clever: <>
    <path d="M31 16c-5-8-17-5-18 3-8 2-8 13-3 17-1 7 5 11 10 10 2 8 11 9 14 3 4 6 14 3 15-4 7 0 11-8 6-13 2-7-3-14-9-14-3-7-12-8-15-2Z" fill="#c9a8f2" />
    <path d="M31 16c-1 6 1 8 4 10m-15-7c4 0 6 3 6 6m-14 6c5-1 10 2 10 6m-2 9c0-4 2-6 5-7m9 10c3-4 3-9 1-12m12-19c0 4-3 6-6 7m8 20c-2-4-6-5-9-4m15-9c-4-2-8-1-10 2" fill="none" />
    <Star x={53} y={8} />
  </>,
  teammates: <>
    <path d="M16 50c-5-1-7-3-5-7l7-13c-5-3-6-9-2-13 5-5 14-2 14 5 0 4-2 6-5 8l7 12c3 5-3 8-16 8Z" fill="#78c9ef" />
    <path d="M37 52c-5-1-7-3-5-7l6-11c-4-3-5-8-2-12 4-5 13-4 16 1 3 5 0 9-3 11l7 11c2 4-2 8-19 7Z" fill="#f6a3a6" />
    <path d="M17 42c3 1 6 1 9 0m12 3c3 1 7 1 11 0" fill="none" />
    <Star x={40} y={11} />
  </>,
  joystick: <>
    <path d="M12 37c8-5 27-7 39-1l3 10c1 6-14 10-29 9-9-1-17-4-17-8Z" fill="#7acbbd" />
    <path d="M12 37c8-5 27-7 39-1 8 7-8 12-24 12-11 0-20-4-15-11Z" fill="#b0e8cb" />
    <path d="m28 39-4-17 6-2 6 18c0 2-6 3-8 1Z" fill="#ffd17b" />
    <circle cx="26" cy="17" r="8" fill="#ee8b89" />
    <ellipse cx="44" cy="38" rx="4.7" ry="3" fill="#f48da5" />
    <Star x={47} y={16} fill="#ffe7a2" />
  </>,
  puzzle: <>
    <path d="m10 20 13-5 3 6c0-6 7-8 10-3 2 4 0 7-3 8l3 7-8 4c-1-5-6-6-9-3-2 2-1 5 1 7l-9 4-5-11c-1-3 0-5 3-7l2-1Z" fill="#ffcc78" />
    <path d="m37 26 9-5 5 8c2-5 8-5 10-1 2 4-1 7-5 7l3 8-10 6c-1-4-6-5-9-2-2 2-1 6 1 7l-9 3-6-10c-1-3 0-5 3-7l3-2c-2-3-1-7 2-8Z" fill="#89d3c5" />
    <Star x={48} y={12} fill="#e1bdfa" />
  </>,
  library: <>
    <path d="M11 35 44 28l9 6-1 7-35 8-7-6Z" fill="#f2a29c" />
    <path d="m12 28 34-8 7 6-1 7-34 8-6-6Z" fill="#a5d8fb" />
    <path d="m15 20 31-9 6 5-1 8-31 9-7-5Z" fill="#ffcf7d" />
    <path d="m20 26 26-7m-27 17 27-7m-28 15 27-6" stroke={cream} fill="none" />
    <Star x={12} y={12} />
  </>,
  story: <>
    <path d="M8 24c10-4 17-3 24 2 8-5 15-6 24-2l-3 24c-7-3-14-1-21 3-7-4-15-6-22-3Z" fill="#f0a05c" />
    <path d="M10 18c9-2 17-1 22 4 7-5 13-6 22-4l-2 24c-8-2-13 0-20 4-6-4-14-6-20-3Z" fill={cream} />
    <path d="M32 22v24m-14-15c3 0 6 1 9 3m10 1c3-2 6-4 10-4" fill="none" />
    <Star x={32} y={11} />
  </>,
  video: <>
    <path d="M10 24c4-5 38-7 43-1 4 5 4 22 1 26-5 4-36 5-43 1-4-4-5-21-1-26Z" fill="#f392a8" />
    <path d="M17 30c5-3 26-4 29-1 3 3 3 11 1 14-5 4-24 4-29 1-3-2-4-11-1-14Z" fill="#fff0cd" />
    <path d="m29 31 9 5-9 6Z" fill="#ed7e79" />
    <path d="m24 18-5-8m18 8 5-8" fill="none" />
    <Star x={53} y={11} />
  </>,
  heroStory: <>
    <path d="M12 24q11-5 20 2 9-7 20-2l3 24q-13-3-23 4-10-7-23-4Z" fill="#ea9d66" />
    <path d="M13 20q12-4 19 3 7-7 19-3l2 23q-13-2-21 5-8-7-21-5Z" fill={cream} />
    <path d="M32 25v22m6-10 8-2m-8 6 6-2" fill="none" />
    <path d="M18 11l7 4 4-8 5 7 8-5-3 14H21Z" fill="#ffcf66" />
    <circle cx="21" cy="33" r="3.7" fill="#f79da8" />
    <Star x={51} y={11} fill="#f6b7bf" />
  </>,
  planet: <>
    <path d="M10 43c-3-5 8-15 20-21s23-9 27-5" fill="none" stroke="#a17acb" strokeWidth="4" />
    <circle cx="33" cy="31" r="17" fill="#c1a5ed" />
    <path d="M20 23c5-2 9-2 14 0m-11 5c4-1 7 0 10 1" fill="none" stroke="#fff1d6" />
    <path d="M57 17c6 7-19 24-33 28-9 3-13 2-14-2" fill="none" stroke="#29213f" strokeWidth="6" />
    <path d="M57 17c6 7-19 24-33 28-9 3-13 2-14-2" fill="none" stroke="#f9ce77" strokeWidth="3" />
    <Star x={12} y={12} />
  </>,
  imagination: <>
    <path d="M12 31q7-4 17 1l4 19q-8-5-20-3Z" fill="#9ed8e9" />
    <path d="M29 32q9-7 21-3l-1 18q-9-3-16 4Z" fill="#b2e4d6" />
    <path d="M17 37q5-1 9 1m-9 4q5-1 10 1m10-4 7-2" fill="none" />
    <path d="M32 8l3.4 9.3 10 2.2-8 6.2 1 10.3-8.4-5.7-9.5 4 2.9-9.8-6.7-7.7 10.3-.3Z" fill="#ffce69" />
    <path d="m27 22 1 .5m5-1 1 .5m-7 4q3 3 6 0" strokeWidth="1.6" />
    <Star x={48} y={10} fill="#adccfa" />
    <Star x={11} y={16} fill="#f5acb7" />
  </>,
  storyFilm: <>
    <path d="M11 26h42v21q0 5-5 5H15q-4 0-4-5Z" fill="#b8a4ef" />
    <path d="m11 26-3-9L47 7l5 9Z" fill="#ffb3be" />
    <path d="m15 15 8 8m5-11 8 7m5-11 8 8" stroke="#fff2d9" strokeWidth="3" />
    <path d="m14 32 36 0M8 17l39-10 5 9-41 10Z" fill="none" />
    <path d="m27 35 12 6-12 6Z" fill="#fff2d9" />
    <Star x={55} y={9} />
  </>,
  audio: <>
    <path d="M11 36c0-16 9-24 21-24s22 8 22 24" strokeWidth="8" fill="none" />
    <path d="M11 36c0-16 9-24 21-24s22 8 22 24" stroke="#8bcdf2" strokeWidth="4" fill="none" />
    <rect x="8" y="33" width="13" height="18" rx="5" fill="#a9defb" />
    <rect x="44" y="33" width="13" height="18" rx="5" fill="#a9defb" />
    <path d="m29 40 1-12 9-2v11" fill="none" />
    <ellipse cx="27" cy="41" rx="3.1" ry="2.3" fill="#fdc875" />
    <ellipse cx="36" cy="38" rx="3.1" ry="2.3" fill="#fdc875" />
  </>,
  photos: <>
    <path d="m13 15 35 3-3 31-36-3Z" fill="#cbbbfa" />
    <path d="m20 20 34-5 5 33-34 5Z" fill={cream} />
    <path d="m26 26 23-4 3 20-22 4Z" fill="#add9f5" />
    <path d="m29 40 7-8 6 4 6-4 4 10-22 4Z" fill="#9bd5a3" />
    <circle cx="44" cy="29" r="3" fill="#ffd477" />
    <Star x={12} y={52} />
  </>,
  art: <>
    <path d="M31 12c14-3 24 4 24 15 0 5-3 8-8 8-4 0-7-2-10 0-4 3 4 7 1 12-4 7-17 6-24-2C2 32 15 16 31 12Z" fill="#ffc894" />
    <circle cx="25" cy="22" r="4" fill="#ef8f96" /><circle cx="38" cy="20" r="4" fill="#bda5e8" /><circle cx="46" cy="26" r="4" fill="#87cde8" /><circle cx="18" cy="34" r="4" fill="#9dceaa" />
    <path d="M32 42c5-6 10-11 18-20l4 3c-6 8-14 17-19 21Z" fill="#a6d1f4" />
    <path d="M35 45c-3 4-9 5-10 2 2-2 4-6 7-6Z" fill="#ef9691" />
  </>,
  robot: <>
    <path d="M13 24c6-5 32-5 39 0l2 18c-6 7-35 7-42 0Z" fill="#80d9cc" />
    <path d="M19 27c7-4 22-3 27 0l1 11c-7 4-20 4-28 0Z" fill="#314162" />
    <path d="M25 33q2-4 4 0m7 0q2-4 4 0" stroke="#bdf1e5" fill="none" />
    <path d="m31 21 2-9" fill="none" />
    <circle cx="34" cy="10" r="4" fill="#ffd273" />
    <path d="M13 32h-4v8h4m40-8h4v8h-4" fill="#f4ae9f" />
  </>,
  sprout: <>
    <path d="M17 37h31l-4 15c-4 5-19 5-23 0Z" fill="#f2a18b" />
    <path d="M15 33h35l-2 6H17Z" fill="#ffc78e" />
    <path d="M32 34c2-9-2-15-7-18m7 11c4-7 10-10 15-11" fill="none" />
    <path d="M30 24c-10-1-15-6-14-12 8 0 14 3 14 12Zm5 2c1-9 7-13 15-13-1 7-5 12-15 13Z" fill="#a5d89c" />
    <Star x={51} y={9} />
  </>,
  trophy: <>
    <path d="M20 18h-9c-2 10 3 16 13 16m21-16h9c2 10-3 16-13 16" fill="none" strokeWidth="3" />
    <path d="M18 14c7-2 22-2 29 0l-3 14c-2 7-5 10-12 10s-11-4-12-11Z" fill="#ffd37a" />
    <path d="M29 38h6v8l8 3v5H21v-5l8-3Z" fill="#edaa68" />
    <Star x={32} y={24} fill="#fff0ba" />
  </>,
  adventure: <>
    <path d="M9 18 23 12l17 6 15-6v34l-15 6-17-6-14 6Z" fill="#a8e0c4" />
    <path d="M23 12v34m17-28v34" fill="none" />
    <path d="M14 40c5-3 8-9 14-8 5 1 6-6 12-9" fill="none" strokeDasharray="3 4" />
    <path d="m43 19 6 6m0-6-6 6" stroke="#e8605c" strokeWidth="3" />
    <Star x={52} y={8} />
  </>,
} satisfies Record<string, ReactNode>;

export type CartoonIconName = keyof typeof drawings;

export function CartoonIcon({ name, className, size = 64 }: { name: CartoonIconName; className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" data-icon-name={name} className={cn("jamool-icon-art", className)} aria-hidden="true" focusable="false">
      <g fill="none" stroke={ink} strokeWidth="2.15" strokeLinecap="round" strokeLinejoin="round">{drawings[name]}</g>
    </svg>
  );
}
