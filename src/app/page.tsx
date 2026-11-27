import { HeroSlider } from "@/components/home/HeroSlider";
import { HeroWorld } from "@/components/home/HeroWorld";
import { WorldsArches } from "@/components/home/WorldsArches";
import { worlds } from "@/data/worlds";

/**
 * The landing page in three movements: the heroes (slider), their worlds
 * (arches), then a short visit to each world. Few words, many pictures.
 */
export default function HomePage() {
  return (
    <div className="home-type">
      <HeroSlider />
      <WorldsArches />
      {worlds.map((w, k) => (
        <HeroWorld key={w.hero} world={w} flip={k % 2 === 1} tone={k % 2 === 1 ? "deep" : "page"} />
      ))}
    </div>
  );
}
