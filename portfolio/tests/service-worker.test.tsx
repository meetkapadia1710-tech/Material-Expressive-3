import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import test from "node:test";

test("service worker activation preserves unrelated same-origin caches", async () => {
  const handlers = new Map<string, (event: { waitUntil: (promise: Promise<unknown>) => void }) => void>();
  const deleted: string[] = [];
  const caches = {
    keys: async () => ["other-application", "portfolio-pages-v1", "portfolio-pages-v2", "portfolio-api-v2", "portfolio-assets-v2"],
    delete: async (key: string) => { deleted.push(key); return true; },
  };
  const self = { addEventListener: (type: string, handler: (event: { waitUntil: (promise: Promise<unknown>) => void }) => void) => handlers.set(type, handler), clients: { claim: async () => {} } };
  runInNewContext(readFileSync("public/sw.js", "utf8"), { self, caches });
  let pending: Promise<unknown> | undefined;
  handlers.get("activate")!({ waitUntil: (promise) => { pending = promise; } });
  await pending;
  assert.deepEqual(deleted, ["portfolio-pages-v1"]);
});
