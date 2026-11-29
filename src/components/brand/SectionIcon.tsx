import { CartoonIcon, type CartoonIconName } from "@/components/ui/CartoonIcon";
import type { SectionId } from "@/lib/brand-assets";
import { cn } from "@/lib/cn";

const motifs = {
  stories: "library",
  learn: "notebook",
  surahs: "story",
  games: "toybox",
  art: "art",
  ai: "robot",
  values: "sprout",
  competitions: "trophy",
} satisfies Record<SectionId, CartoonIconName>;

export function SectionIcon({ id, size = 96, className }: { id: SectionId; size?: number; className?: string; priority?: boolean }) {
  return (
    <span className={cn("inline-block shrink-0 align-middle", className)} style={{ width: size, height: size }}>
      <CartoonIcon name={motifs[id]} className="size-full" />
    </span>
  );
}
