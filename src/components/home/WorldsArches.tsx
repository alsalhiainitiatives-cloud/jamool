import Image from "next/image";
import Link from "next/link";
import { Glyph } from "@/components/ui/Glyph";
import { worlds } from "@/data/worlds";

export function WorldsArches() {
  return (
    <section id="sections" className="jamool-worlds" aria-labelledby="jamool-worlds-title">
      <div className="jamool-worlds-inner">
        <h2 id="jamool-worlds-title">اختر عالمك</h2>
        <ul>
          {worlds.map((world) => (
            <li key={world.hero}>
              <Link href={world.href} className={`jamool-world-tile jamool-cover--${world.hero}`}>
                <Image src={`/assets/home/covers/${world.hero}.webp`} alt="" fill sizes="(max-width: 700px) 45vw, 240px" />
                <span className="jamool-world-label">
                  <span><strong>{world.name}</strong><small>{world.pill}</small></span>
                  <Glyph name="forward" size={18} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
