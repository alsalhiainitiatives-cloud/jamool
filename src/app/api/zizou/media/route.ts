import { illustrate, limit, matchesReference, narrate, photoHash, readCompanionPhotos, readImage, readMediaGrant, signReference } from "@/lib/zizou/generate";
import { readObject, ZizouRequestError, zizouError, zizouResponse } from "@/lib/zizou/request";

export const maxDuration = 120;

export async function POST(request: Request) {
  try {
    const body = await readObject(request, 2_780_000);
    const grant = readMediaGrant(body.token);
    const image = body.image === true;
    const audio = body.audio === true;
    if (!image && !audio) throw new ZizouRequestError(400, "invalid");
    const photo = image ? readImage(body.photo) : undefined;
    if (image && grant.photo && photoHash(photo) !== grant.photo) throw new ZizouRequestError(403, "photo");
    if (image && !grant.photo && photo && (grant.index === 0 || !matchesReference(grant.id, photo, body.reference))) throw new ZizouRequestError(403, "photo");
    const companions = image ? readCompanionPhotos(body.companionPhotos, grant.companions?.length ?? 0) : [];
    if (image && grant.companions?.some((entry, index) => entry.photo !== photoHash(companions[index]))) {
      throw new ZizouRequestError(403, "photo");
    }
    limit(request, "media", 36, 60 * 60_000);
    for (const part of [...(image ? ["image"] : []), ...(audio ? ["audio"] : [])]) {
      limit(request, `media:${grant.id}:${grant.index}:${part}`, 3, 60 * 60_000);
    }
    const [art, voice] = await Promise.allSettled([
      image ? illustrate(grant, photo, companions, request.signal) : Promise.resolve(undefined),
      audio ? narrate(grant, request.signal) : Promise.resolve(undefined),
    ]);
    if (art.status === "rejected" && voice.status === "rejected") return zizouError(art.reason);
    const statusCode = (result: PromiseSettledResult<string | undefined>) =>
      result.status === "rejected" ? (result.reason instanceof ZizouRequestError ? result.reason.code : "unavailable") : undefined;
    const rendered = art.status === "fulfilled" ? art.value : undefined;
    const firstFrame = !grant.photo && !grant.companions?.length && grant.index === 0 && rendered ? readImage(rendered) : undefined;
    return zizouResponse({
      image: rendered,
      reference: firstFrame ? signReference(grant.id, firstFrame) : undefined,
      audio: voice.status === "fulfilled" ? voice.value : undefined,
      imageError: statusCode(art), audioError: statusCode(voice),
    });
  } catch (error) {
    return zizouError(error);
  }
}
