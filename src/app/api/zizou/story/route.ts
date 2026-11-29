import { randomUUID } from "node:crypto";
import { getSource } from "@/lib/zizou/catalog";
import { generationEnabled, limit, photoHash, readCompanionPhotos, readImage, readStoryOptions, signMediaGrant, writeStory } from "@/lib/zizou/generate";
import { readObject, zizouError, zizouResponse } from "@/lib/zizou/request";

export const maxDuration = 180;

export async function POST(request: Request) {
  if (!generationEnabled()) return zizouResponse({ error: "not-configured" }, 503);
  try {
    limit(request, "story", 5, 60 * 60_000);
    const body = await readObject(request, 2_780_000);
    const options = readStoryOptions(body.options);
    const photo = readImage(body.photo);
    const companionPhotos = readCompanionPhotos(body.companionPhotos, options.supporting.length);
    const companions = companionPhotos.some(Boolean)
      ? options.supporting.map(({ name }, index) => ({ name, photo: photoHash(companionPhotos[index]) }))
      : undefined;
    const source = options.mode === "adaptation" ? await getSource(options.sourceId) : null;
    if (options.mode === "adaptation" && !source) return zizouResponse({ error: "source" }, 404);
    const { story, characters } = await writeStory(options, source, [photo, ...companionPhotos], request.signal);
    const id = randomUUID();
    const expires = Date.now() + 60 * 60_000;
    const tokens = story.scenes.map((scene, index) =>
      signMediaGrant({ id, index, expires, scene, characters, photo: photoHash(photo), companions, style: options.style, voice: options.voice }),
    );
    return zizouResponse({ story, tokens });
  } catch (error) {
    return zizouError(error);
  }
}
