import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { UpNext } from "./UpNext";

/**
 * The screen for watching, listening and looking: the media takes the whole
 * height of the screen, "up next" stands beside it on wide screens (under
 * it on phones), and the title, likes and comments follow below.
 */
export function ViewerLayout({ current, media, below, dark, style, className }: { current: string; media: ReactNode; below: ReactNode; dark?: boolean; style?: CSSProperties; className?: string }) {
  return (
    <div className={cn("min-h-[var(--stage)] pb-16", className)} style={style}>
      <div className="mx-auto grid max-w-[120rem] gap-6 px-3 pt-3 sm:px-6 sm:pt-4 lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0">{media}</div>
        <aside aria-label="التالي" className="min-w-0 lg:sticky lg:top-24 lg:row-span-2 lg:h-[calc(var(--stage)-2rem)]">
          <UpNext current={current} dark={dark} />
        </aside>
        <div className="min-w-0">{below}</div>
      </div>
    </div>
  );
}
