import { createHash } from "node:crypto";

const counters = new Map<string, { count: number; until: number }>();

async function consume(key: string, seconds: number, limit: number) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url || token) {
    if (!url || !token || !url.startsWith("https://")) return false;
    try {
      const res = await fetch(url + "/multi-exec", {
        method: "POST",
        redirect: "error",
        cache: "no-store",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", key],
          ["EXPIRE", key, seconds, "NX"],
        ]),
        signal: AbortSignal.timeout(3000),
      });
      if (!res.ok) return false;
      const [counter, expiry] = await res.json();
      return (
        !expiry.error &&
        Number.isInteger(counter.result) &&
        counter.result <= limit
      );
    } catch {
      return false;
    }
  }
  const now = Date.now();
  for (const [k, v] of counters) if (v.until <= now) counters.delete(k);
  const bucket = counters.get(key) ?? { count: 0, until: now + seconds * 1000 };
  counters.set(key, bucket);
  return ++bucket.count <= limit;
}

export async function allowDemo(req: Request) {
  const ip = process.env.VERCEL
    ? req.headers.get("x-vercel-forwarded-for")
    : null;
  const visitor = createHash("sha256")
    .update(ip || "shared")
    .digest("hex");
  const daily = Number(process.env.LENS_DEMO_DAILY_LIMIT ?? 30);
  if (!Number.isSafeInteger(daily) || daily <= 0) return false;
  return (
    (await consume("lens:demo:minute:" + visitor, 60, 4)) &&
    (await consume("lens:demo:day", 86400, daily))
  );
}

// Count actual bytes even when a proxy omits Content-Length.
export async function readForm(req: Request) {
  const reader = req.body?.getReader();
  if (!reader) throw Error("Missing body");
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let bytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 4200000) {
      await reader.cancel();
      return null;
    }
    chunks.push(new Uint8Array(value));
  }
  return new Response(new Blob(chunks), {
    headers: { "Content-Type": req.headers.get("content-type") || "" },
  }).formData();
}
