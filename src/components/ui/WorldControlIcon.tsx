import type { IconName } from "@/components/jamool/icons";
import { WorldIcon, type WorldIconName } from "./WorldIcon";

const controls = {
  home: "home", next: "forward", prev: "back", play: "play", pause: "pause", speaker: "volume",
  mute: "mute", full: "full", up: "upload", down: "download", comment: "story",
  star: "star", close: "close", replay: "refresh", game: "game", book: "story",
  textUp: "textUp", textDown: "textDown", check: "check", slides: "storyFilm", bookmark: "bookmark",
  turtle: "animal", camel: "animal", rabbit: "animal", coin: "star",
  music: "headphones", musicOff: "mute", gear: "gear", robot: "science", friends: "teammates",
  bolt: "bolt", erase: "eraser", trophy: "trophy", brain: "bulb", shield: "check",
} satisfies Record<IconName, WorldIconName>;

export function WorldControlIcon({ name, size = 36, className }: { name: IconName; size?: number; className?: string }) {
  return <WorldIcon name={controls[name]} size={size} className={className} />;
}
