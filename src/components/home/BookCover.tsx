import { Character } from "@/components/brand/Character";
import type { World } from "@/data/worlds";
import { cn } from "@/lib/cn";

const GOLD = "#F2CF7A";

/**
 * A hardcover picture book for one hero: cloth-coloured cover with a
 * spine on the right (Arabic books open from the right), a gold-foil frame,
 * the hero's name stamped in gold, and the hero standing in an arched window.
 * Sizes are in container units so the whole cover scales as one piece.
 */
export function BookCover({ world, kind, className, priority }: { world: World; kind: string; className?: string; priority?: boolean }) {
  return (
    <div className={cn("@container relative aspect-[3/4]", className)}>
      {/* page block peeking out behind the cover */}
      <div aria-hidden className="absolute inset-y-[1.6%] left-[-2.2%] right-[3%] rounded-[3cqw] bg-[repeating-linear-gradient(90deg,#FFF8EA_0_0.6cqw,#EADFC6_0.6cqw_0.75cqw)] shadow-[0_3cqw_6cqw_-2cqw_rgb(0_0_0/0.45)]" />

      {/* the cover */}
      <div
        className="absolute inset-0 overflow-hidden rounded-[2.2cqw_3.2cqw_3.2cqw_2.2cqw] shadow-[inset_0_0_0_0.4cqw_rgb(255_255_255/0.08),0_4cqw_8cqw_-3cqw_rgb(0_0_0/0.55)]"
        style={{ background: `radial-gradient(120% 90% at 50% 30%, ${world.color} 0%, ${world.deep} 78%)` }}
      >
        {/* cloth weave + sprinkled stars */}
        <div aria-hidden className="absolute inset-0 opacity-[0.12] [background-image:repeating-linear-gradient(45deg,#fff_0_0.25cqw,transparent_0.25cqw_1.2cqw)]" />
        <svg aria-hidden className="absolute inset-0 size-full opacity-40" viewBox="0 0 300 400">
          {[[40, 70], [255, 60], [30, 250], [270, 230], [60, 345], [240, 350], [150, 40]].map(([x, y], i) => (
            <path key={i} transform={`translate(${x} ${y}) scale(${i % 2 ? 0.6 : 0.9})`} d="M0 -9C1 -3 3 -1 9 0C3 1 1 3 0 9C-1 3 -3 1 -9 0C-3 -1 -1 -3 0 -9Z" fill={GOLD} />
          ))}
        </svg>

        {/* spine (right) */}
        <div aria-hidden className="absolute inset-y-0 right-0 w-[8%] bg-[linear-gradient(90deg,rgb(0_0_0/0.28),rgb(255_255_255/0.12)_40%,rgb(0_0_0/0.35))]">
          <span className="absolute inset-x-0 top-[9%] h-[0.8cqw]" style={{ background: GOLD }} />
          <span className="absolute inset-x-0 top-[11.5%] h-[0.4cqw]" style={{ background: GOLD }} />
          <span className="absolute inset-x-0 bottom-[11.5%] h-[0.4cqw]" style={{ background: GOLD }} />
          <span className="absolute inset-x-0 bottom-[9%] h-[0.8cqw]" style={{ background: GOLD }} />
        </div>

        {/* gold frame */}
        <div aria-hidden className="absolute inset-[5%] right-[12%] rounded-[2cqw] border-[0.7cqw]" style={{ borderColor: GOLD }}>
          <div className="absolute inset-[1.6cqw] rounded-[1.4cqw] border-[0.3cqw]" style={{ borderColor: `${GOLD}aa` }} />
          {["-left-[2.2cqw] -top-[2.2cqw]", "-right-[2.2cqw] -top-[2.2cqw]", "-left-[2.2cqw] -bottom-[2.2cqw]", "-right-[2.2cqw] -bottom-[2.2cqw]"].map((pos) => (
            <span key={pos} className={cn("absolute size-[4.4cqw] rotate-45 rounded-[0.6cqw]", pos)} style={{ background: GOLD }} />
          ))}
        </div>

        {/* title */}
        <div className="absolute inset-x-[12%] right-[16%] top-[9%] text-center">
          <p
            className="font-display text-[19cqw] font-extrabold leading-[1.05]"
            style={{ color: GOLD, textShadow: `0 0.6cqw 0 ${world.deep}, 0 1.6cqw 2.4cqw rgb(0 0 0 / 0.35)` }}
          >
            {world.name}
          </p>
          <p className="mx-auto mt-[1cqw] w-fit rounded-full px-[3cqw] py-[0.6cqw] font-display text-[4.4cqw] font-bold" style={{ color: world.deep, background: GOLD }}>
            {kind}
          </p>
        </div>

        {/* arched window with the hero */}
        <div className="absolute bottom-[8%] left-[14%] right-[20%] h-[50%]">
          <div className="absolute inset-0 rounded-t-full border-[0.6cqw] shadow-[inset_0_0_6cqw_rgb(255_255_255/0.35)]" style={{ borderColor: GOLD, background: `radial-gradient(circle at 50% 70%, ${world.light} 0%, ${world.color} 85%)` }} />
          <div className="absolute inset-x-[-12%] bottom-[2%] top-[-26%] flex items-end justify-center">
            <Character id={world.hero} decorative priority={priority} sizes="420px" className="!h-full !w-auto drop-shadow-[0_2cqw_2cqw_rgb(0_0_0/0.3)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
