import type { CharacterId } from "@/lib/brand-assets";
import { stories } from "./stories";

/**
 * Jamool's world: everything to watch, read, hear and look at.
 * The entries reuse the prototype stories and the clips and pictures that
 * already ship with the site; they are samples until the editorial team
 * supplies reviewed content.
 */

export type LibraryKind = "story" | "video" | "audio" | "photos";
export type LibraryFilter = "all" | LibraryKind;

export const filters: { id: LibraryFilter; label: string }[] = [
  { id: "all", label: "المقترحة" },
  { id: "story", label: "القصص" },
  { id: "video", label: "الفيديو" },
  { id: "audio", label: "حكايات مسموعة" },
  { id: "photos", label: "الصور" },
];

export type LibraryItem = {
  id: string;
  kind: LibraryKind;
  title: string;
  /** Shown on the thumbnail badge, e.g. "٣ د" or "٤ صور". */
  badge: string;
  hero: CharacterId;
  /** Thumbnail colours (top → bottom), or a picture. */
  thumb: { from: string; to: string } | { src: string };
  /** Where the item opens. */
  href: string;
  /** The story an audio tale reads (for its game). */
  story?: string;
  video?: { mp4: string; webm: string; poster: string };
  /** Pages read aloud for an audio story. */
  pages?: string[];
  photos?: { src: string; caption: string }[];
};

const ar = (n: number) => n.toLocaleString("ar-EG");

const palette: Record<CharacterId, { from: string; to: string }> = {
  jamool: { from: "#FFD58A", to: "#F5A63A" },
  thaloob: { from: "#FFC7B5", to: "#F0563A" },
  zizou: { from: "#C6DCFF", to: "#2F7BEA" },
  noor: { from: "#D9CCFF", to: "#8D6BE8" },
  maha: { from: "#BFEDE3", to: "#1E9E96" },
};

const storyItems: LibraryItem[] = stories.map((s) => ({
  id: `story-${s.slug}`,
  kind: "story",
  title: s.title,
  badge: `${ar(s.minutes)} د`,
  hero: s.hero,
  thumb: s.cover.image ? { src: s.cover.image.src } : palette[s.hero],
  href: `/stories/${s.slug}`,
}));

const audioItems: LibraryItem[] = stories.map((s) => ({
  id: `audio-${s.slug}`,
  kind: "audio",
  title: s.title,
  badge: `${ar(s.minutes)} د`,
  hero: s.hero,
  thumb: s.cover.image ? { src: s.cover.image.src } : palette[s.hero],
  href: `/stories/listen/${s.slug}`,
  story: s.slug,
  pages: s.pages,
}));

const videoItems: LibraryItem[] = [
  {
    id: "video-friends",
    kind: "video",
    title: "جمّول وأصدقاؤه",
    badge: "٠:٢٠",
    hero: "jamool",
    thumb: { src: "/assets/video/hero-friends-poster.webp" },
    href: "/stories/watch/video-friends",
    video: { mp4: "/assets/video/hero-friends.mp4", webm: "/assets/video/hero-friends.webm", poster: "/assets/video/hero-friends-poster.webp" },
  },
];

const photoItems: LibraryItem[] = [
  {
    id: "photos-magic-forest",
    kind: "photos",
    title: "رحلة إلى الغابة السحرية",
    badge: "٤ صور",
    hero: "zizou",
    thumb: { src: "/assets/zizou-story/forest.webp" },
    href: "/stories/photos/photos-magic-forest",
    photos: [
      { src: "/assets/zizou-story/forest.webp", caption: "الغابة السحرية" },
      { src: "/assets/zizou-story/dragons.webp", caption: "التنّين الصغير الودود" },
      { src: "/assets/zizou-story/boat.webp", caption: "رحلة تحت ضوء القمر" },
      { src: "/assets/zizou-story/cave.webp", caption: "كهف الكنوز" },
    ],
  },
  {
    id: "photos-friends",
    kind: "photos",
    title: "أصدقاء جمّول",
    badge: "٢ صور",
    hero: "jamool",
    thumb: { src: "/assets/illustrations/friends-group.webp" },
    href: "/stories/photos/photos-friends",
    photos: [
      { src: "/assets/illustrations/friends-group.webp", caption: "الأصدقاء معًا" },
      { src: "/assets/illustrations/friends-lineup.webp", caption: "جمّول وثعلوب وزيزو ونور ومها" },
    ],
  },
];

/** Mixed so the "suggested" view starts with something of every kind. */
export const library: LibraryItem[] = [
  storyItems[0],
  videoItems[0],
  audioItems[1],
  photoItems[0],
  storyItems[1],
  audioItems[0],
  storyItems[2],
  photoItems[1],
  storyItems[3],
  audioItems[2],
  storyItems[4],
  audioItems[3],
  audioItems[4],
  ...storyItems.slice(5),
  ...audioItems.slice(5),
];

export const itemById = (id: string) => library.find((it) => it.id === id);
export const audioBySlug = (slug: string) => library.find((it) => it.kind === "audio" && it.story === slug);
