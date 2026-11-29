import type { CSSProperties } from "react";
import { Glyph, type GlyphName } from "./Glyph";
import "./world-icon.css";


const silhouettes = {
  imagination: "M7.5 3h9A2.5 2.5 0 0 1 19 5.5v13a2 2 0 0 1-2 2H7.5A2.5 2.5 0 0 1 5 18V5.5A2.5 2.5 0 0 1 7.5 3ZM12 6l-1 3-3 1 3 1 1 3 1-3 3-1-3-1Zm-4 11a.75.75 0 1 0 0 1.5h7a.75.75 0 0 0 0-1.5Z",
  teammates: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm6.9-.3a3 3 0 1 0-.7-5.7 5 5 0 0 1 .7 5.7ZM9 12.5A6.5 6.5 0 0 0 2.5 19a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1A6.5 6.5 0 0 0 9 12.5Zm12.5 6.2c0-3.3-2.7-5.8-5.7-5.8-.3 0-.6 0-.9.1a8 8 0 0 1 2.3 6.2h3.3a1 1 0 0 0 1-.5Z",
  art: "M12 3a9 9 0 0 0 0 18h1.3c2 0 2.6-2.1 1.5-3.5-.6-.8-.1-1.5.8-1.5H17c2.5 0 4-1.7 4-4a9 9 0 0 0-9-9ZM7 9a1.4 1.4 0 1 1 0 2.8A1.4 1.4 0 0 1 7 9Zm5-3a1.4 1.4 0 1 1 0 2.8A1.4 1.4 0 0 1 12 6Zm5 3a1.4 1.4 0 1 1 0 2.8A1.4 1.4 0 0 1 17 9ZM7 14a1.4 1.4 0 1 1 0 2.8A1.4 1.4 0 0 1 7 14Z",
  story: "M3 4.8c3.4-.7 6-.1 8 1.5v13c-2.2-1.4-4.9-1.8-8-1.2a1 1 0 0 1-1-1V6a1.2 1.2 0 0 1 1-1.2Zm18 0c-3.4-.7-6-.1-8 1.5v13c2.2-1.4 4.9-1.8 8-1.2a1 1 0 0 0 1-1V6a1.2 1.2 0 0 0-1-1.2Z",
  storyFilm: "m3 6 16-4 1 3.7L4 9.8Zm0 5h18v7.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm7 2v5.5l5-2.75Z",
  bell: "M12 2a2 2 0 0 1 2 2v.3c3 .9 5 3.5 5 6.7v3l2 2v2H3v-2l2-2v-3c0-3.2 2-5.8 5-6.7V4a2 2 0 0 1 2-2Zm-3 18h6a3 3 0 0 1-6 0Z",
  home: "M2.8 10.2 11 3a1.5 1.5 0 0 1 2 0l8.2 7.2a1 1 0 0 1-.7 1.8H20v7a2 2 0 0 1-2 2h-4v-6h-4v6H6a2 2 0 0 1-2-2v-7h-.5a1 1 0 0 1-.7-1.8Z",
  pause: "M6 5h3a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm9 0h3a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z",
  mute: "M3 9h4l5-4v14l-5-4H3Zm12.5.6 2.5 2.5 2.5-2.5L22 11l-2.5 2.5L22 16l-1.5 1.5-2.5-2.5-2.5 2.5L14 16l2.5-2.5L14 11Z",
  trophy: "M7 3h10v2h4v3c0 3-2.2 5.1-5 5.3-.7 1-1.7 1.6-3 1.8V18h3v3H8v-3h3v-2.9c-1.3-.2-2.3-.8-3-1.8C5.2 13.1 3 11 3 8V5h4Zm0 4H5v1c0 1.4.9 2.7 2.3 3.1Zm10 0-.3 4.1C18.1 10.7 19 9.4 19 8V7Z",
  game: "M7 6h10c2 0 3.5 1.5 4 3.4l1.1 5.5c.5 2.7-2.3 4.2-4 2.7l-2.5-2.1H8.4l-2.5 2.1c-1.7 1.5-4.5 0-4-2.7L3 9.4A4.1 4.1 0 0 1 7 6Zm0 3v2H5v1.6h2v2h1.6v-2h2V11h-2V9Zm9 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm3 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
  grid: "M4 4h6v6H4Zm10 0h6v6h-6ZM4 14h6v6H4Zm10 0h6v6h-6Z",
  puzzle: "M4 5h5a3 3 0 1 1 6 0h5v5a3 3 0 1 1 0 6v4h-5v-1a3 3 0 1 0-6 0v1H4v-5H3a3 3 0 1 1 0-6h1Z",
  bulb: "M12 2a7 7 0 0 1 5 12l-1.3 2H8.3L7 14a7 7 0 0 1 5-12ZM9 18h6v2H9Zm1 3h4v1h-4Z",
  bolt: "M13 2 4 14h7l-1 8 10-12h-7Z",
  gear: "m10 2 4 0 .7 3 2 .9 2.8-1.3 2 3.4-2.1 2.2v2.5l2.1 2.2-2 3.4-2.8-1.3-2 .9-.7 3h-4l-.7-3-2-.9-2.8 1.3-2-3.4 2.1-2.2v-2.5L2.5 8l2-3.4 2.8 1.3 2-.9ZM12 8a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z",
  headphones: "M12 3a9 9 0 0 1 9 9v5a3 3 0 0 1-3 3h-2v-8h3a7 7 0 0 0-14 0h3v8H6a3 3 0 0 1-3-3v-5a9 9 0 0 1 9-9Z",
  clock: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 4h-2v7h6v-2h-4Z",
  flag: "M5 3h2v1h12l-3 4 3 4H7v10H5Z",
  bookmark: "M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z",
  full: "M3 3h7v2H5v5H3Zm11 0h7v7h-2V5h-5ZM3 14h2v5h5v2H3Zm16 0h2v7h-7v-2h5Z",
  textUp: "M3 5h11v2H9.5v13h-2V7H3Zm13 6h2v3h3v2h-3v3h-2v-3h-3v-2h3Z",
  textDown: "M3 5h11v2H9.5v13h-2V7H3Zm10 9h8v2h-8Z",
  girl: "M5 16V9a7 7 0 0 1 14 0v7h-3.2A8 8 0 0 1 21 21a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1 8 8 0 0 1 5.2-5ZM8 9a4 4 0 1 0 8 0c-1.8 0-3.4-.9-4.3-2.4A5.1 5.1 0 0 1 8 9Z",
  boy: "M12 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM8.7 8.2a3.3 3.3 0 1 0 6.5-.2A5 5 0 0 1 11 6.5a5.4 5.4 0 0 1-2.3 1.7ZM12 15a9 9 0 0 0-8.5 6 1 1 0 0 0 1 1h15a1 1 0 0 0 1-1 9 9 0 0 0-8.5-6Z",
  animal: "M6 7a2.5 3 0 1 0 0 6 2.5 3 0 0 0 0-6Zm4-4a2.4 3 0 1 0 0 6 2.4 3 0 0 0 0-6Zm4 0a2.4 3 0 1 0 0 6 2.4 3 0 0 0 0-6Zm4 4a2.5 3 0 1 0 0 6 2.5 3 0 0 0 0-6Zm-6 4c-2.2 0-3 2.4-5 4.4C4 18.4 6 22 9 20.8a7.7 7.7 0 0 1 6 0c3 1.2 5-2.4 2-5.4-2-2-2.8-4.4-5-4.4Z",
  mic: "M12 2.5a3.5 3.5 0 0 1 3.5 3.5v5a3.5 3.5 0 0 1-7 0V6A3.5 3.5 0 0 1 12 2.5ZM6 10a1 1 0 0 1 1 1 5 5 0 0 0 10 0 1 1 0 1 1 2 0 7 7 0 0 1-6 6.9V20h2a1 1 0 1 1 0 2H9a1 1 0 1 1 0-2h2v-2.1A7 7 0 0 1 5 11a1 1 0 0 1 1-1Z",
  adventure: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4 5-2 7-6 3 2-7Zm-4 4a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
  science: "M8.5 3h7a1 1 0 1 1 0 2v4l4.6 7.4a3 3 0 0 1-2.6 4.6h-11A3 3 0 0 1 4 16.4L8.5 9V5a1 1 0 1 1 0-2Zm2 2v4.5l-2.2 3.7h7.4l-2.2-3.7V5Zm3.9 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
  nature: "M20 3c.8 10-3.1 15-9.5 15-1.2 0-2.3-.3-3.2-.8l-2 2.8a1 1 0 1 1-1.6-1.2L12.5 8a1 1 0 0 0-1.6 0L6 14.3A6 6 0 0 1 7 8c3-3.2 8.7-2.7 13-5Z",
  friendship: "M12 20S3 15 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 6-9 11-9 11Z",
  space: "M20.5 3.5c-6-.6-10.4 2-13 7.4L4 12l-1 4 4.5-.6 1.2 1.2-.6 4.4 4-1 1.1-3.5c5.4-2.6 8-7 7.3-13ZM15.6 7a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6ZM5.6 17.5c-2 0-3.1 1.7-3.1 4 2.4 0 4-1.2 4-3.1Z",
} as const;

export type WorldIconName = keyof typeof silhouettes | GlyphName;

export function WorldIcon({ name, size = 24, className, style }: { name: WorldIconName; size?: number | string; className?: string; style?: CSSProperties }) {
  const classes = className ? `zz-svg ${className}` : "zz-svg";
  if (!(name in silhouettes)) return <Glyph name={name as GlyphName} width={size} height={size} className={classes} style={style} />;
  return (
    <svg aria-hidden="true" className={classes} style={style} viewBox="0 0 24 24" width={size} height={size}>
      <path fill="currentColor" fillRule="evenodd" d={silhouettes[name as keyof typeof silhouettes]} />
    </svg>
  );
}
