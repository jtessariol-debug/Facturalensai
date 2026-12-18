import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { sample } from "./app/core";
const parse = vi.hoisted(() => vi.fn());
vi.mock("openai", () => ({
  default: class {
    responses = { parse };
  },
}));
beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("OPENAI_API_KEY", "test");
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
  vi.stubEnv("LENS_DEMO_DAILY_LIMIT", "30");
  parse.mockReset().mockResolvedValue({ output_parsed: sample() });
});
afterEach(() => vi.unstubAllEnvs());
async function send(
  data: Blob | string = new Blob(["%PDF-1.7"], { type: "application/pdf" }),
  headers = {},
) {
  const { POST } = await import("./app/api/ai/route");
  const body = new FormData();
  if (typeof data === "string") body.set("q", data);
  else body.set("file", data);
  return POST(
    new Request("https://lens.test/api/ai", {
      method: "POST",
      headers: {
        host: "lens.test",
        origin: "https://lens.test",
        "x-lens-demo": "invoice",
        ...headers,
      },
      body,
    }),
  );
}
it.each([
  [new Blob(["%PDF-1.7"], { type: "application/pdf" }), "input_file"],
  [
    new Blob([new Uint8Array([255, 216, 255])], { type: "image/jpeg" }),
    "input_image",
  ],
] as const)("extracts %s without a session", async (file, type) => {
  const res = await send(file);
  expect(res.status).toBe(200);
  expect((await res.json()).lines[0].sku).toBe("NH-001");
  expect(parse.mock.calls[0][0]).toMatchObject({
    model: "gpt-4.1-mini",
    store: false,
    max_output_tokens: 4096,
    input: [{ content: [{ type }] }],
  });
});
it("rejects private context, cross-site calls, advice and invalid files", async () => {
  expect(
    (await send(undefined, { authorization: "Bearer invalid" })).status,
  ).toBe(403);
  expect((await send(undefined, { origin: "https://other.test" })).status).toBe(
    403,
  );
  expect((await send("q")).status).toBe(400);
  expect((await send(new Blob(["bad"], { type: "image/png" }))).status).toBe(
    400,
  );
  expect((await send(new Blob([new Uint8Array(4200001)]))).status).toBe(413);
  expect(parse).not.toHaveBeenCalled();
});
it("limits bursts", async () => {
  for (let i = 0; i < 4; i++) await send();
  expect((await send()).status).toBe(429);
  expect(parse).toHaveBeenCalledTimes(4);
});
it("caps the day and handles missing credentials", async () => {
  vi.stubEnv("LENS_DEMO_DAILY_LIMIT", "1");
  expect((await send()).status).toBe(200);
  expect((await send()).status).toBe(429);
  vi.stubEnv("OPENAI_API_KEY", "");
  expect((await send()).status).toBe(503);
  expect(parse).toHaveBeenCalledTimes(1);
});
