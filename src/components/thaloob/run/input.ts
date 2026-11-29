/**
 * Keyboard and touch controls. Swipes are read on the game surface only, with
 * browser scrolling and pull-to-refresh blocked there, and fire as soon as the
 * finger has moved far enough (no need to lift it), so quick children are not
 * slowed down. A second swipe can follow in the same touch.
 */
import type { Input } from "@/lib/thaaloob-run/sim";

export type Command = Input | "pause";

export function attachInput(surface: HTMLElement, on: (c: Command) => void, active: () => boolean = () => true) {
  const keys: Record<string, Command> = {
    ArrowLeft: "left", KeyA: "left",
    ArrowRight: "right", KeyD: "right",
    ArrowUp: "jump", KeyW: "jump", Space: "jump",
    ArrowDown: "slide", KeyS: "slide",
    Escape: "pause", KeyP: "pause",
  };
  const onKey = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    // Sliders keep their arrow keys; buttons keep Space.
    if (target?.closest("input, select, textarea") && e.code !== "Escape") return;
    if (target?.closest("button, a") && e.code === "Space") return;
    const c = keys[e.code];
    if (!c) return;
    e.preventDefault();
    if (e.repeat && c !== "left" && c !== "right") return;
    on(c);
  };

  let start: { x: number; y: number; id: number } | null = null;
  const threshold = () => Math.max(22, Math.min(48, surface.clientWidth * 0.045));
  const down = (e: PointerEvent) => {
    if (!active() || (e.target as HTMLElement).closest("button, input, a")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const move = (e: PointerEvent) => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const t = threshold();
    if (Math.abs(dx) < t && Math.abs(dy) < t) return;
    if (Math.abs(dx) > Math.abs(dy)) on(dx > 0 ? "right" : "left");
    else on(dy < 0 ? "jump" : "slide");
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const up = (e: PointerEvent) => {
    if (start && e.pointerId === start.id) start = null;
  };
  const blockScroll = (e: TouchEvent) => {
    if (active() && e.cancelable) e.preventDefault();
  };

  window.addEventListener("keydown", onKey);
  surface.addEventListener("pointerdown", down);
  surface.addEventListener("pointermove", move);
  surface.addEventListener("pointerup", up);
  surface.addEventListener("pointercancel", up);
  surface.addEventListener("touchmove", blockScroll, { passive: false });
  return () => {
    window.removeEventListener("keydown", onKey);
    surface.removeEventListener("pointerdown", down);
    surface.removeEventListener("pointermove", move);
    surface.removeEventListener("pointerup", up);
    surface.removeEventListener("pointercancel", up);
    surface.removeEventListener("touchmove", blockScroll);
  };
}
