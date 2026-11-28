import { HeroSlider } from "@/components/home/HeroSlider";
import { Reel, type ReelStop } from "@/components/home/Reel";
import { JamoolShelf, MahaGallery, NoorOrbit, ThaloobCards } from "@/components/home/Worlds";
import { WorldsArches } from "@/components/home/WorldsArches";
import { ZizouStudio } from "@/components/home/ZizouStudio";

const stops: ReelStop[] = [
  { label: "البداية", color: "#2a2578" },
  { label: "العوالم", color: "#FFC43D" },
  { label: "عالم جمّول", face: "jamool", color: "#F5A63A" },
  { label: "عالم ثعلوب", face: "thaloob", color: "#F0563A" },
  { label: "عالم زيزو", face: "zizou", color: "#2F7BEA" },
  { label: "عالم نور", face: "noor", color: "#8D6BE8" },
  { label: "عالم مها", face: "maha", color: "#1E9E96" },
];

/**
 * The landing page: a reel of cards. The heroes (cover slider), their
 * worlds (arches), then one card per world, each designed its own way.
 */
export default function HomePage() {
  return (
    <div className="home-type">
      <Reel stops={stops}>
        <HeroSlider />
        <WorldsArches />
        <JamoolShelf />
        <ThaloobCards />
        <ZizouStudio />
        <NoorOrbit />
        <MahaGallery />
      </Reel>
    </div>
  );
}
