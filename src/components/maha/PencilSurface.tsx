"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { ColoredPencil } from "./Crayons";

export function PencilSurface({ color, erase = false, touchPreview = false, children }: {
  color: string;
  erase?: boolean;
  touchPreview?: boolean;
  children: ReactNode;
}) {
  const pencil = useRef<HTMLSpanElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  function hide() {
    window.clearTimeout(hideTimer.current);
    if (pencil.current) pencil.current.hidden = true;
  }

  function position(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || !pencil.current) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    if (x < 0 || y < 0 || x > bounds.width || y > bounds.height) {
      hide();
      return;
    }
    window.clearTimeout(hideTimer.current);
    pencil.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    pencil.current.dataset.flip = x > bounds.width - 72 ? "true" : "false";
    pencil.current.hidden = false;
  }

  return (
    <div className="maha-pencil-surface" onPointerDown={position} onPointerMove={position} onPointerLeave={hide} onPointerCancel={hide}
      onPointerUp={(event) => {
        if (!event.isPrimary || event.pointerType === "mouse") return;
        if (touchPreview) {
          position(event);
          hideTimer.current = window.setTimeout(hide, 240);
        } else {
          hide();
        }
      }}>
      {children}
      <span ref={pencil} className="maha-pencil-follower" hidden aria-hidden>
        {erase ? <span className="maha-eraser-follower" /> : <ColoredPencil color={color} />}
      </span>
    </div>
  );
}
