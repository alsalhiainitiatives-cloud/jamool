import Link from "next/link";
import { Character } from "@/components/brand/Character";
import { Sparkle } from "@/components/brand/Decor";
import { Glyph } from "@/components/ui/Glyph";
import { worldByHero, type World } from "@/data/worlds";
import { cn } from "@/lib/cn";

/* Right to left, as the eye reads: Thaloob, Zizou, Jamool (centre), Noor, Maha. */
const order = ["thaloob", "zizou", "jamool", "noor", "maha"] as const;

/**
 * "Choose your world": each hero stands in an arch of their colour and the
 * whole arch is the door into their world. Jamool, the guide, is larger and
 * stands in the middle.
 */
export function WorldsArches() {
  return (
    <section
      id="sections"
      aria-label="عوالم جمّول"
      className="surface relative overflow-hidden py-14 transition-[background-color] duration-1000 sm:py-20"
      style={{ background: "color-mix(in oklab, var(--page) 13%, #FFF8EC)" }}
    >
      <Sparkle size={28} className="absolute end-[18%] top-[14%] animate-twinkle text-saffron" />
      <span aria-hidden className="absolute start-[4%] top-[38%] grid size-16 rotate-45 place-items-center rounded-xl border-4 border-saffron/50">
        <span className="size-4 rounded bg-saffron/50" />
      </span>

      <ul className="container-page relative grid grid-cols-2 items-end gap-x-4 gap-y-10 sm:gap-x-6 lg:flex lg:justify-center lg:gap-10">
        {order.map((id) => {
          const big = id === "jamool";
          return (
            <li key={id} className={cn(big ? "order-first col-span-2 lg:order-none" : "")}>
              <Arch world={worldByHero[id]} big={big} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Arch({ world, big }: { world: World; big: boolean }) {
  return (
    <Link href={world.href} aria-label={`عالم ${world.name}`} className="group mx-auto flex w-fit flex-col items-center">
      <div className={cn("relative", big ? "h-[min(68vw,27rem)] w-[min(56vw,22.5rem)]" : "h-[min(52vw,16.5rem)] w-[min(40vw,13rem)]")}>
        {big ? (
          <span aria-hidden className="absolute left-1/2 top-[-12%] aspect-square w-[140%] -translate-x-1/2 rounded-full border-[3px] border-dashed border-saffron/60 motion-safe:animate-[spin_80s_linear_infinite]" />
        ) : null}
        {/* the arch */}
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 top-[18%] rounded-t-full shadow-[0_18px_30px_-18px_rgb(31_42_92/0.55)] transition-transform duration-300 group-hover:-translate-y-1"
          style={{ background: world.color }}
        >
          <span className="absolute inset-[5%] bottom-[4%] rounded-t-full border-2 border-white/25" />
        </span>
        {/* the hero, standing out of the arch */}
        <span className="absolute inset-x-[-6%] bottom-0 top-0 flex items-end justify-center transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:-translate-y-3 group-hover:scale-105">
          <Character id={world.hero} decorative sizes={big ? "400px" : "240px"} className="!h-full !w-auto" />
        </span>
      </div>
      <p className={cn("mt-4 font-display font-extrabold text-navy", big ? "text-4xl sm:text-5xl" : "text-3xl")}>{world.name}</p>
      <span
        className="mt-2 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-display text-base font-bold transition-transform group-hover:-translate-x-1 sm:text-lg"
        style={{ background: world.light, color: world.deep }}
      >
        {world.pill}
        <Glyph name="forward" size={18} />
      </span>
    </Link>
  );
}
