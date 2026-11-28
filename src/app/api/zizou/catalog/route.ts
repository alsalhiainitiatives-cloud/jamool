import { createHash, timingSafeEqual } from "node:crypto";
import { addSource, catalogWritable, listCatalog } from "@/lib/zizou/catalog";
import { boundedText, readObject, zizouError, zizouResponse } from "@/lib/zizou/request";

export async function GET() {
  try {
    return zizouResponse({ items: await listCatalog() });
  } catch (error) {
    return zizouError(error);
  }
}

export async function POST(request: Request) {
  const secret = process.env.ZIZOU_EDITOR_TOKEN;
  if (!secret || !catalogWritable()) return zizouResponse({ error: "not-configured" }, 503);
  const digest = (text: string) => createHash("sha256").update(text).digest();
  if (!timingSafeEqual(digest(request.headers.get("authorization") ?? ""), digest(`Bearer ${secret}`))) {
    return zizouResponse({ error: "unauthorized" }, 401);
  }
  try {
    const data = await readObject(request, 65_000);
    if (data.rights !== true) return zizouResponse({ error: "rights" }, 400);
    const item = await addSource({
      title: boundedText(data.title, 2, 90),
      author: boundedText(data.author, 2, 90),
      blurb: boundedText(data.blurb, 10, 220),
      text: boundedText(data.text, 80, 12_000),
    });
    return zizouResponse({ item }, 201);
  } catch (error) {
    return zizouError(error);
  }
}
