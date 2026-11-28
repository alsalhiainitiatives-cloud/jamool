/** Chunky, rounded icons for kids' controls. Buttons carry the words as labels for screen readers only. */
const P = { fill: "none", stroke: "currentColor", strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export type IconName =
  | "home" | "next" | "prev" | "play" | "pause" | "speaker" | "mute" | "full" | "up" | "down" | "comment"
  | "star" | "close" | "replay" | "game" | "book" | "textUp" | "textDown" | "check" | "slides";

export function Icon({ name, size = 26, className }: { name: IconName; size?: number; className?: string }) {
  const s = { width: size, height: size, viewBox: "0 0 24 24", className, "aria-hidden": true } as const;
  switch (name) {
    case "home":
      return <svg {...s}><path {...P} d="M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5" /><path {...P} d="M10 20v-5h4v5" /></svg>;
    case "next": // reading goes right-to-left, so "next" points left
      return <svg {...s}><path {...P} strokeWidth={3.2} d="M15 5l-7 7 7 7" /></svg>;
    case "prev":
      return <svg {...s}><path {...P} strokeWidth={3.2} d="M9 5l7 7-7 7" /></svg>;
    case "play":
      return <svg {...s}><path fill="currentColor" d="M17.5 4.6v14.8a1 1 0 0 1-1.5.86L5.2 13.3a1.5 1.5 0 0 1 0-2.6L16 3.74a1 1 0 0 1 1.5.86z" /></svg>;
    case "pause":
      return <svg {...s}><rect x="6" y="4.5" width="4.2" height="15" rx="1.6" fill="currentColor" /><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.6" fill="currentColor" /></svg>;
    case "speaker":
      return <svg {...s}><path fill="currentColor" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" /><path {...P} d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></svg>;
    case "mute":
      return <svg {...s}><path fill="currentColor" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" /><path {...P} d="M16 9.5l5 5M21 9.5l-5 5" /></svg>;
    case "full":
      return <svg {...s}><path {...P} d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>;
    case "up":
      return <svg {...s}><path fill="currentColor" d="M2.5 10.5h3.8v10H2.5zM8.3 20.5V10.4l4.1-6.6a1.8 1.8 0 0 1 3.3 1.2l-.8 4.5h5a2 2 0 0 1 2 2.4l-1.5 7a2 2 0 0 1-2 1.6z" /></svg>;
    case "down":
      return <svg {...s}><path fill="currentColor" d="M2.5 13.5h3.8v-10H2.5zM8.3 3.5v10.1l4.1 6.6a1.8 1.8 0 0 0 3.3-1.2l-.8-4.5h5a2 2 0 0 0 2-2.4l-1.5-7a2 2 0 0 0-2-1.6z" /></svg>;
    case "comment":
      return <svg {...s}><path fill="currentColor" d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.6 4.1A.8.8 0 0 1 5 19.5V16h0a2.5 2.5 0 0 1-1-2z" /><circle cx="8.5" cy="9.5" r="1.3" fill="#fff" /><circle cx="12" cy="9.5" r="1.3" fill="#fff" /><circle cx="15.5" cy="9.5" r="1.3" fill="#fff" /></svg>;
    case "star":
      return <svg {...s}><path fill="currentColor" d="M12 2.6l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" /></svg>;
    case "close":
      return <svg {...s}><path {...P} strokeWidth={3} d="M6 6l12 12M18 6L6 18" /></svg>;
    case "replay":
      return <svg {...s}><path {...P} d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5" /><path {...P} d="M4 3.5V8h4.5" /></svg>;
    case "game":
      return <svg {...s}><path fill="currentColor" d="M7 7h10a5 5 0 0 1 4.9 6l-.9 4.2a2.4 2.4 0 0 1-4.2 1L15 16H9l-1.8 2.2a2.4 2.4 0 0 1-4.2-1L2.1 13A5 5 0 0 1 7 7z" /><path stroke="#F5A63A" strokeWidth="2.2" strokeLinecap="round" d="M7.5 10v4M5.5 12h4" /><circle cx="15.5" cy="10.8" r="1.4" fill="#F0563A" /><circle cx="17.8" cy="13.3" r="1.4" fill="#2F7BEA" /></svg>;
    case "book":
      return <svg {...s}><path fill="currentColor" d="M12 6.2C9.8 4.6 6.6 4.2 3 4.8v13.6c3.6-.6 6.8-.2 9 1.4 2.2-1.6 5.4-2 9-1.4V4.8c-3.6-.6-6.8-.2-9 1.4z" /><path stroke="#fff" strokeWidth="1.6" d="M12 6.5v12.8" /></svg>;
    case "textUp":
      return <svg {...s}><path {...P} d="M3 19L8.5 5 14 19M5 14h7" /><path {...P} d="M19 6v7M15.5 9.5h7" /></svg>;
    case "textDown":
      return <svg {...s}><path {...P} d="M3 19L8.5 5 14 19M5 14h7" /><path {...P} d="M15.5 9.5h7" /></svg>;
    case "check":
      return <svg {...s}><path {...P} strokeWidth={3.4} d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
    case "slides":
      return <svg {...s}><rect x="3" y="5" width="13" height="11" rx="2" fill="currentColor" /><path {...P} d="M19 8v10a2 2 0 0 1-2 2H7" /></svg>;
  }
}
