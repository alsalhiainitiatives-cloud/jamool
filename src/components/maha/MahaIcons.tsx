import { WorldIcon, type WorldIconName } from "@/components/ui/WorldIcon";

const motifs = {
  discipline: "clock", honesty: "check", determination: "trophy", tolerance: "friendship",
  cooperation: "teammates", belonging: "flag", garden: "nature", palette: "art",
  crayon: "brush", brush: "brush", magic: "sparkle", lock: "lock",
  eraser: "eraser", bucket: "art", save: "save", undo: "undo", sprout: "nature",
} satisfies Record<string, WorldIconName>;
export type MahaIconName = keyof typeof motifs;

export function MahaIcon({ name, size = 48, className }: { name: MahaIconName; size?: number; className?: string }) {
  return <WorldIcon name={motifs[name]} size={size} className={className} />;
}
