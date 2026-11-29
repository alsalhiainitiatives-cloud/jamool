import type { CSSProperties } from "react";
import Link from "next/link";
import { Character } from "@/components/brand/Character";
import { WorldIcon } from "@/components/ui/WorldIcon";
import { worldByHero } from "@/data/worlds";

const lineup = ["thaloob", "zizou", "jamool", "noor", "maha"] as const;

export function WorldsArches() {
  return (
    <section id="sections" className="jamool-worlds" aria-labelledby="jamool-worlds-title">
      <div className="jamool-worlds-inner">
        <h2 id="jamool-worlds-title">اختر عالمك</h2>
        <div className="jamool-world-stage">
          <WorldIcon name="sparkle" size={30} className="jamool-world-star jamool-world-star-start" />
          <WorldIcon name="sparkle" size={24} className="jamool-world-star jamool-world-star-end" />
          <ul className="jamool-world-lineup">
            {lineup.map((id) => {
              const world = worldByHero[id];
              const theme = { "--arch-color": world.color, "--arch-light": world.light, "--arch-ink": world.deep } as CSSProperties;
              return (
                <li key={id}>
                  <Link href={world.href} className={`jamool-world-door jamool-world-door--${id}`} style={theme}>
                    <span className="jamool-world-portrait" aria-hidden="true">
                      <span className="jamool-world-arch" />
                      <Character id={id} decorative sizes={id === "jamool" ? "(max-width: 740px) 25vw, 280px" : "(max-width: 740px) 19vw, 200px"} className="jamool-world-person" />
                    </span>
                    <strong>{world.name}</strong>
                    <span className="jamool-world-pill">{world.pill}<WorldIcon name="forward" size={15} /></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
