import { unstable_cache } from "next/cache";
import { filmEditionStation, libraryStation, stations } from "@/components/zizou/journey";

const scripts = new Map([
  ["launch", "أهلًا! أنا زيزو. إلى أين تريدنا أن ننطلق اليوم؟"],
  ...[...stations, filmEditionStation, libraryStation].map(({ audio, guide }) => [audio, guide] as const),
]);

const synthesize = unstable_cache(async (voice: string, line: string) => {
  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY!, "content-type": "application/json", accept: "audio/mpeg" },
    body: JSON.stringify({
      text: line,
      model_id: "eleven_multilingual_v2",
      voice_settings: { stability: .48, similarity_boost: .75, style: .28 },
    }),
    signal: AbortSignal.timeout(7500),
  });
  if (!response.ok) throw new Error("Zizou guide synthesis unavailable");
  return Buffer.from(await response.arrayBuffer()).toString("base64");
}, ["zizou-elevenlabs-guide-v1"], { revalidate: 86400 * 30 });

export async function GET(request: Request, { params }: { params: Promise<{ clip: string }> }) {
  const { clip } = await params;
  const line = scripts.get(clip);
  if (!line) return new Response(null, { status: 404 });
  const voice = process.env.ZIZOU_ELEVENLABS_VOICE_ID;
  if (process.env.ELEVENLABS_API_KEY && voice && /^[a-zA-Z0-9_-]{6,80}$/.test(voice)) {
    try {
      return new Response(new Uint8Array(Buffer.from(await synthesize(voice, line), "base64")), {
        headers: { "content-type": "audio/mpeg", "cache-control": "public, max-age=86400, s-maxage=604800", "x-zizou-voice": "elevenlabs" },
      });
    } catch {
      // Keep the welcome and every stage playable during an upstream outage.
    }
  }
  return new Response(null, {
    status: 307,
    headers: { location: new URL(`/assets/zizou-journey/${clip}.mp3`, request.url).href, "cache-control": "no-store" },
  });
}
