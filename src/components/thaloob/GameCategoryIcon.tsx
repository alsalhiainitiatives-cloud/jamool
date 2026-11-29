import type { GameCategory } from "@/data/games";

const symbols = {
  all: (
    <>
      <rect className="gw-icon-fill" x="3.6" y="3.6" width="6.2" height="6.2" rx="1.5" />
      <rect x="14.2" y="3.6" width="6.2" height="6.2" rx="1.5" />
      <rect x="3.6" y="14.2" width="6.2" height="6.2" rx="1.5" />
      <rect className="gw-icon-fill" x="14.2" y="14.2" width="6.2" height="6.2" rx="1.5" />
    </>
  ),
  educational: (
    <>
      <path className="gw-icon-fill" d="M12 6.2c-2.2-2-5.5-2.4-8.6-1.7v12.7c3.1-.7 6.4-.3 8.6 1.7 2.2-2 5.5-2.4 8.6-1.7V4.5c-3.1-.7-6.4-.3-8.6 1.7Z" />
      <path d="M12 6.2v12.7M6.4 8.7a6.8 6.8 0 0 1 2.8.5m-2.8 3a6.8 6.8 0 0 1 2.8.5m5.6-3.5a6.8 6.8 0 0 1 2.8-.5m-2.8 4a6.8 6.8 0 0 1 2.8-.5" />
    </>
  ),
  intelligence: (
    <>
      <path className="gw-icon-fill" d="M8.8 17.5h6.4c0-1.7.6-2.7 1.7-3.9a6 6 0 1 0-9.8 0c1.1 1.2 1.7 2.2 1.7 3.9Z" />
      <path d="M9.5 21h5M12 17.5v-4.8m-2.1-2.1 2.1 2.1 2.1-2.1" />
    </>
  ),
  multiplayer: (
    <>
      <circle className="gw-icon-fill" cx="9" cy="8" r="3.1" />
      <path d="M2.8 19.6v-1.4c0-2.6 2.4-4.5 6.2-4.5 3.8 0 6.2 1.9 6.2 4.5v1.4H2.8Zm13.1-14.4a3 3 0 0 1 0 6m2 2.9c2.2.5 3.3 2 3.3 4.1v1.4h-2.9" />
    </>
  ),
  interactive: (
    <>
      <path className="gw-icon-fill" d="M10 12.8V8.3a1.6 1.6 0 0 1 3.2 0v3.1l1.3-.5 4.1 1.4a2.2 2.2 0 0 1 1.5 2.1c0 3.2-2 6.1-5 6.1h-2c-1.8 0-2.7-.8-3.7-2l-3-3.6a1.5 1.5 0 0 1 2.2-2l1.4 1.3" />
      <path d="M11.6 2.8v1.4M5.7 5.1l1.2 1m10.7-1-1.1 1M4.4 9.5h1.4" />
    </>
  ),
  puzzles: (
    <path className="gw-icon-fill" d="M9 3.7H5a1.3 1.3 0 0 0-1.3 1.3v4.2h1.5a2.4 2.4 0 1 1 0 4.8H3.7V19A1.3 1.3 0 0 0 5 20.3h4.6v-1.6a2.4 2.4 0 1 1 4.8 0v1.6h4.3A1.3 1.3 0 0 0 20 19v-4.9h-1.5a2.4 2.4 0 1 1 0-4.8H20V5a1.3 1.3 0 0 0-1.3-1.3H14V5a2.5 2.5 0 0 1-5 0V3.7Z" />
  ),
};

export function GameCategoryIcon({ category }: { category: GameCategory | "all" }) {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      {symbols[category]}
    </svg>
  );
}
