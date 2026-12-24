import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import test from "node:test";

test("service worker activation preserves unrelated same-origin caches", async () => {
  const handlers = new Map<string, (event: { waitUntil: (promise: Promise<unknown>) => void }) => void>();
  const deleted: string[] = [];
  const caches = {
    keys: async () => ["other-application", "portfolio-pages-v2", "portfolio-pages-v5", "portfolio-api-v5", "portfolio-assets-v5", "portfolio-media-v5"],
    delete: async (key: string) => { deleted.push(key); return true; },
  };
  const self = { addEventListener: (type: string, handler: (event: { waitUntil: (promise: Promise<unknown>) => void }) => void) => handlers.set(type, handler), clients: { claim: async () => {} } };
  runInNewContext(readFileSync("public/sw.js", "utf8"), { self, caches });
  let pending: Promise<unknown> | undefined;
  handlers.get("activate")!({ waitUntil: (promise) => { pending = promise; } });
  await pending;
  assert.deepEqual(deleted, ["portfolio-pages-v2"]);
});

test("installation precaches only the offline fallback without eagerly precaching screenshots", async () => {
  const handlers = new Map<string, (event: { waitUntil: (promise: Promise<unknown>) => void }) => void>();
  const added: string[] = [];
  let skipped = false;
  const self = { addEventListener: (type: string, handler: (event: { waitUntil: (promise: Promise<unknown>) => void }) => void) => handlers.set(type, handler), skipWaiting: async () => { skipped = true; } };
  const caches = { open: async () => ({ add: async (url: string) => { added.push(url); } }) };
  runInNewContext(readFileSync("public/sw.js", "utf8"), { self, caches });
  let pending: Promise<unknown> | undefined;
  handlers.get("install")!({ waitUntil: (promise) => { pending = promise; } });
  await pending;
  assert.deepEqual(added, ["/offline.html"]);
  assert.equal(skipped, true);
});

test("opening a page always asks the server for a newer one", async () => {
  const handlers = new Map<string, (event: { request: Request; respondWith: (promise: Promise<Response>) => void }) => void>();
  const asked: (RequestInit | undefined)[] = [];
  const self = { location: { origin: "https://example.test" }, addEventListener: (type: string, handler: (event: { request: Request; respondWith: (promise: Promise<Response>) => void }) => void) => handlers.set(type, handler) };
  runInNewContext(readFileSync("public/sw.js", "utf8"), {
    self,
    caches: { open: async () => ({ put: async () => {}, match: async () => undefined }) },
    fetch: async (_request: Request, init?: RequestInit) => { asked.push(init); return new Response("page"); },
    URL,
    Response,
  });
  let answer: Promise<Response> | undefined;
  const request = { url: "https://example.test/projects/repograde", method: "GET", mode: "navigate", destination: "document", headers: new Headers() } as Request;
  handlers.get("fetch")!({ request, respondWith: (promise) => { answer = promise; } });
  assert.equal(await (await answer!).text(), "page");
  assert.equal(asked[0]?.cache, "no-cache");
});

test("runtime media handler caches bounded project screenshots stale-while-revalidate and skips oversized responses", async () => {
  const handlers = new Map<string, (event: { request: Request; respondWith: (promise: Promise<Response>) => void }) => void>();
  const stored = new Map<string, Response>();
  const mediaCache = {
    keys: async () => Array.from(stored.keys()),
    match: async (req: Request) => stored.get(req.url),
    put: async (req: Request, res: Response) => { stored.set(req.url, res); },
    delete: async (key: string) => stored.delete(key),
  };
  const smallPayload = new Uint8Array(1024);
  const largePayload = new Uint8Array(260 * 1024);
  const fetchMock = async (req: Request) => {
    if (req.url.includes("oversized.webp")) {
      return new Response(largePayload, { status: 200, headers: { "Content-Length": String(largePayload.byteLength) } });
    }
    return new Response(smallPayload, { status: 200, headers: { "Content-Length": String(smallPayload.byteLength) } });
  };

  const self = {
    location: { origin: "https://example.test" },
    addEventListener: (type: string, handler: (event: { request: Request; respondWith: (promise: Promise<Response>) => void }) => void) => handlers.set(type, handler),
  };
  runInNewContext(readFileSync("public/sw.js", "utf8"), {
    self,
    caches: { open: async () => mediaCache },
    fetch: fetchMock,
    URL,
    Response,
    Number,
  });

  const fetchHandler = handlers.get("fetch")!;
  let smallPromise: Promise<Response> | undefined;
  fetchHandler({
    request: new Request("https://example.test/projects/repograde/repograde-desktop-480-2fba7a0c.webp"),
    respondWith: (p) => { smallPromise = p; },
  });
  const smallRes = await smallPromise!;
  assert.equal(smallRes.status, 200);
  assert.equal(stored.has("https://example.test/projects/repograde/repograde-desktop-480-2fba7a0c.webp"), true);

  let largePromise: Promise<Response> | undefined;
  fetchHandler({
    request: new Request("https://example.test/projects/repograde/oversized.webp"),
    respondWith: (p) => { largePromise = p; },
  });
  const largeRes = await largePromise!;
  assert.equal(largeRes.status, 200);
  assert.equal(stored.has("https://example.test/projects/repograde/oversized.webp"), false);
});
