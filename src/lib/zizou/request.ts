export class ZizouRequestError extends Error {
  constructor(public readonly status: number, public readonly code: string) {
    super(code);
  }
}

export async function readObject(request: Request, maximum: number): Promise<Record<string, unknown>> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) throw new ZizouRequestError(415, "invalid");
  const reader = request.body?.getReader();
  if (!reader) throw new ZizouRequestError(400, "invalid");
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maximum) {
        await reader.cancel();
        throw new ZizouRequestError(413, "too-large");
      }
      chunks.push(value);
    }
    const data: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new ZizouRequestError(400, "invalid");
    return data as Record<string, unknown>;
  } catch (error) {
    if (error instanceof ZizouRequestError) throw error;
    throw new ZizouRequestError(400, "invalid");
  } finally {
    reader.releaseLock();
  }
}

export function boundedText(value: unknown, min: number, max: number): string {
  const result = typeof value === "string" ? value.trim() : "";
  if (result.length < min || result.length > max) throw new ZizouRequestError(400, "invalid");
  return result;
}

export function zizouResponse<T>(data: T, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function zizouError(error: unknown) {
  if (error instanceof ZizouRequestError) return zizouResponse({ error: error.code }, error.status);
  return zizouResponse({ error: "unavailable" }, 502);
}
