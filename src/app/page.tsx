import { HeroSlider } from "@/components/home/HeroSlider";
import { JamoolShelf, MahaGallery, NoorOrbit, ThaloobCards, ZizouHolo } from "@/components/home/Worlds";
import { WorldsArches } from "@/components/home/WorldsArches";

/**
 * The landing page: the heroes (a cover slider), their worlds (arches),
 * then a short visit to each world, each designed in its own way.
 */
export default function HomePage() {
  return (
    <div className="home-type">
      <HeroSlider />
      <WorldsArches />
      <JamoolShelf />
      <ThaloobCards />
      <ZizouHolo />
      <NoorOrbit />
      <MahaGallery />
    </div>
  );
}
