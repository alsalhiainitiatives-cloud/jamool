import { HeroSlider } from "@/components/home/HeroSlider";
import { JamoolShelf, MahaGallery, NoorOrbit, ThaloobCards } from "@/components/home/Worlds";
import { WorldsArches } from "@/components/home/WorldsArches";
import { ZizouStudio } from "@/components/home/ZizouStudio";

export default function HomePage() {
  return (
    <div className="home-type jamool-home">
      <HeroSlider />
      <WorldsArches />
      <JamoolShelf />
      <ThaloobCards />
      <ZizouStudio />
      <NoorOrbit />
      <MahaGallery />
    </div>
  );
}
