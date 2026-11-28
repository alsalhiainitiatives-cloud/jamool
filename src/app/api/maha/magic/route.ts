/**
 * Maha's magic wand: repaints a child's drawing through Vercel AI Gateway
 * (an image-capable model via the Chat Completions endpoint). Authentication
 * uses the deployment's OIDC token on Vercel, or AI_GATEWAY_API_KEY elsewhere.
 * The drawing is sent only for this request and is not stored.
 */
const MODEL = process.env.MAHA_IMAGE_MODEL ?? "google/gemini-3.1-flash-image";

const prompts: Record<string, string> = {
  cartoon: "Redraw this child's drawing as a bright, friendly, professional children's cartoon illustration. Keep the same subjects, layout and colours the child chose. Clean outlines, soft shading, cheerful. No text.",
  real: "Turn this child's drawing into a realistic, gentle, child-friendly picture. Keep the same subjects, layout and colours the child chose. Soft natural light. No text, nothing scary.",
  clay: "Turn this child's drawing into a cute 3D clay / plasticine scene. Keep the same subjects, layout and colours the child chose. Soft studio light. No text.",
};

export async function POST(req: Request) {
  const token = process.env.AI_GATEWAY_API_KEY ?? req.headers.get("x-vercel-oidc-token") ?? process.env.VERCEL_OIDC_TOKEN;
  if (!token) return Response.json({ error: "not-configured" }, { status: 503 });

  let body: { image?: string; style?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "bad-request" }, { status: 400 });
  }
  const image = body.image ?? "";
  if (!/^data:image\/(png|jpeg|webp);base64,/.test(image) || image.length > 4_000_000) return Response.json({ error: "bad-image" }, { status: 400 });
  const prompt = prompts[body.style ?? ""] ?? prompts.cartoon;

  const res = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      modalities: ["text", "image"],
      messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: image } }] }],
    }),
  });
  if (!res.ok) return Response.json({ error: "gateway", status: res.status }, { status: 502 });
  const data = (await res.json()) as { choices?: { message?: { images?: { image_url?: { url?: string } }[] } }[] };
  const out = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
  if (!out) return Response.json({ error: "no-image" }, { status: 502 });
  return Response.json({ image: out });
}
