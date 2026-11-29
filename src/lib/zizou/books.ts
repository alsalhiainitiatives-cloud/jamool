"use client";

import { db } from "@/lib/creative/api";
import type { PageLayout } from "@/components/zizou/LookPicker";
import type { SceneMedia, ZizouStory } from "./types";

const bucket = "jamool-story-books";
export type RequestKind = "print" | "publish";
export type RequestState = "pending" | "approved" | "rejected";
export type StoryTicket = { ticket: string; state: RequestState };
export type QueueTicket = {
  id: string; book_id: string; title: string; kind: RequestKind; status: RequestState; created_at: string; contact: string | null;
};

export function storyServiceUnavailable(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "PGRST202";
}
type BookRow = {
  id: string; title: string; summary: string; layout: PageLayout; attribution: ZizouStory["attribution"] | null;
  scenes: Pick<ZizouStory["scenes"][number], "title" | "text">[]; art_prefix: string;
};
type ShelfRow = { id: string; title: string; cover_path: string; pages: number };

async function artUrls(paths: string[]) {
  if (!paths.length) return new Map<string, string>();
  const { data, error } = await db().storage.from(bucket).createSignedUrls(paths, 3600);
  if (error) throw error;
  return new Map(data.flatMap((item) => item.path && item.signedUrl ? [[item.path, item.signedUrl] as const] : []));
}

export async function submitStoryBook(book: string, kind: RequestKind, story: ZizouStory, media: SceneMedia[], layout: PageLayout) {
  const { data: { user } } = await db().auth.getUser();
  if (!user) throw new Error("sign-in");
  const { error: availability } = await db().rpc("jamool_read_story_book", { requested_book: book });
  if (availability) throw availability;
  const storage = db().storage.from(bucket);
  for (const [i, scene] of story.scenes.entries()) {
    const image = media[i]?.image;
    if (!image?.startsWith("data:image/webp;base64,") || !scene.text) throw new Error("incomplete");
    const response = await fetch(image);
    const file = await response.blob();
    const path = `${user.id}/${book}/${i + 1}.webp`;
    const { error } = await storage.upload(path, file, { contentType: "image/webp", upsert: false });
    if (error) {
      // Some Storage versions report an existing immutable object as a 400.
      const exists = await storage.exists(path);
      if (!exists.data) throw error;
    }
  }
  const { data, error } = await db().rpc("jamool_submit_story_book", {
    requested_book: book,
    request_kind: kind,
    book_title: story.title,
    book_summary: story.summary,
    book_attribution: story.attribution ?? null,
    book_layout: layout,
    book_scenes: story.scenes.map(({ title, text }) => ({ title, text })),
    adult_consent: true,
  }).single<StoryTicket>();
  if (error) throw error;
  return data;
}

export async function listPublishedBooks() {
  const { data, error } = await db().rpc("jamool_published_story_books");
  if (error) throw error;
  const rows: ShelfRow[] = Array.isArray(data) ? data : [];
  const covers = await artUrls(rows.map(({ cover_path }) => cover_path));
  return rows.map(({ cover_path, ...book }) => ({ ...book, cover: covers.get(cover_path) }));
}

export async function readStoryBook(id: string) {
  const { data, error } = await db().rpc("jamool_read_story_book", { requested_book: id }).maybeSingle<BookRow>();
  if (error) throw error;
  if (!data) return null;
  const files = data.scenes.map((_, index) => `${data.art_prefix}/${index + 1}.webp`);
  const images = await artUrls(files);
  return {
    story: {
      title: data.title, summary: data.summary, attribution: data.attribution ?? undefined,
      scenes: data.scenes.map((scene) => ({ ...scene, art: "" })),
    } satisfies ZizouStory,
    layout: data.layout,
    media: files.map((file) => ({ image: images.get(file), loading: false })) satisfies SceneMedia[],
  };
}

export async function getStoryQueue() {
  const { data, error } = await db().rpc("jamool_story_review_queue");
  if (error) throw error;
  return Array.isArray(data) ? data as QueueTicket[] : [];
}

export async function reviewStoryTicket(id: string, decision: Exclude<RequestState, "pending">) {
  const { error } = await db().rpc("jamool_review_story_request", { request_id: id, decision });
  if (error) throw error;
}
