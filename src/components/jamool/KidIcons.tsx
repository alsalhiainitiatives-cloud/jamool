import { CartoonIcon, type CartoonIconName } from "@/components/ui/CartoonIcon";
import type { LibraryFilter } from "@/data/jamool-library";

export const libraryIcons = {
  all: "library",
  story: "story",
  video: "video",
  audio: "audio",
  photos: "photos",
} satisfies Record<LibraryFilter, CartoonIconName>;

export function KidIcon({ id, on }: { id: LibraryFilter; on: boolean }) {
  return <CartoonIcon name={libraryIcons[id]} className={on ? "size-full" : "size-full saturate-75"} />;
}
