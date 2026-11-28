import { randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { CatalogItem, SourceStory } from "./types";

const samples: SourceStory[] = [
  {
    id: "sample-star",
    title: "النجمة الضائعة",
    author: "فريق جمّول",
    blurb: "يجد بطل الحكاية نجمة صغيرة بين الكثبان ويساعدها على العودة إلى السماء.",
    cover: "/assets/zizou-story/boat.webp",
    sample: true,
    text: "في مساء هادئ، يجد بطل الحكاية نجمة صغيرة بين الكثبان. لا تستطيع النجمة العودة وحدها إلى السماء. يسأل البطل صديقًا عن أعلى مكان في الواحة، فينظران معًا إلى برج قديم. يصعدان إلى أعلى البرج، فترى النجمة شقيقاتها وتعود إليهن. يتعلّم البطل أن طلب المساعدة يجعل الطريق أسهل.",
  },
  {
    id: "sample-forest",
    title: "سرّ الغابة المضيئة",
    author: "فريق جمّول",
    blurb: "تبدأ مغامرة في الغابة حين تنطفئ الفوانيس وتظهر آثار تنّين صغير.",
    cover: "/assets/zizou-story/dragons.webp",
    sample: true,
    text: "تنطفئ فوانيس الغابة في ليلة الاحتفال. يجد البطل آثار تنّين صغير تتجه إلى كوخ قرب النهر، لكن التنّين لم يطفئها، بل ابتلت أعوادها من المطر. يتعاون البطل مع التنّين وأهل الغابة لتجفيف الأعواد وإشعال الفوانيس مجددًا. يعود الضوء إلى الغابة ويشارك التنّين الجميع في الاحتفال.",
  },
];

function catalogItem({ id, title, author, blurb, cover, sample }: SourceStory): CatalogItem {
  return { id, title, author, blurb, cover, sample };
}

function redisConfig() {
  const url = process.env.ZIZOU_REDIS_URL;
  const token = process.env.ZIZOU_REDIS_TOKEN;
  return url && token ? { url, token } : null;
}

export function catalogWritable() {
  return Boolean(redisConfig() || process.env.ZIZOU_LIBRARY_DIR);
}

async function redis<T>(config: { url: string; token: string }, ...command: string[]) {
  const response = await fetch(config.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error("Catalog unavailable");
  const data = (await response.json()) as { result: T; error?: string };
  if (data.error) throw new Error("Catalog unavailable");
  return data.result;
}

const key = "jamool:zizou:catalog:v1";

function parseSource(raw: string) {
  return JSON.parse(raw) as SourceStory;
}

export async function listCatalog(): Promise<CatalogItem[]> {
  const config = redisConfig();
  const dir = process.env.ZIZOU_LIBRARY_DIR;
  let uploaded: SourceStory[] = [];
  if (config) {
    const records = await redis<string[]>(config, "HVALS", key);
    uploaded = records.map(parseSource);
  } else if (dir) {
    const files = await readdir(dir).catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return [];
      throw error;
    });
    uploaded = await Promise.all(files.filter((file) => /^[a-f0-9-]{36}\.json$/.test(file)).map(async (file) =>
      parseSource(await readFile(join(dir, file), "utf8")),
    ));
  }
  return [...uploaded.sort((a, b) => a.title.localeCompare(b.title, "ar")), ...samples].map(catalogItem);
}

export async function getSource(id: string): Promise<SourceStory | null> {
  const sample = samples.find((item) => item.id === id);
  if (sample) return sample;
  if (!/^[a-f0-9-]{36}$/.test(id)) return null;
  const config = redisConfig();
  if (config) {
    const raw = await redis<string | null>(config, "HGET", key, id);
    return raw ? parseSource(raw) : null;
  }
  const dir = process.env.ZIZOU_LIBRARY_DIR;
  if (!dir) return null;
  try {
    return parseSource(await readFile(join(dir, `${id}.json`), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function addSource(data: Pick<SourceStory, "title" | "author" | "blurb" | "text">) {
  const story: SourceStory = { ...data, id: randomUUID() };
  const config = redisConfig();
  if (config) {
    await redis(config, "HSET", key, story.id, JSON.stringify(story));
  } else {
    const dir = process.env.ZIZOU_LIBRARY_DIR;
    if (!dir) throw new Error("Catalog storage unavailable");
    await mkdir(dir, { recursive: true, mode: 0o700 });
    const temporary = join(dir, `${story.id}.tmp`);
    await writeFile(temporary, JSON.stringify(story), { flag: "wx", mode: 0o600 });
    await rename(temporary, join(dir, `${story.id}.json`));
  }
  return catalogItem(story);
}
