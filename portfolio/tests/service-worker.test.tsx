import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import test from "node:test";

test("service worker activation preserves unrelated same-origin caches", async () => {
  const handlers = new Map<string, (event: { waitUntil: (promise: Promise<unknown>) => void }) => void>();
  const deleted: string[] = [];
  const caches = {
    keys: async () => ["other-application", "portfolio-pages-v2", "portfolio-pages-v3", "portfolio-api-v3", "portfolio-assets-v3"],
    delete: async (key: string) => { deleted.push(key); return true; },
  };
  const self = { addEventListener: (type: string, handler: (event: { waitUntil: (promise: Promise<unknown>) => void }) => void) => handlers.set(type, handler), clients: { claim: async () => {} } };
  runInNewContext(readFileSync("public/sw.js", "utf8"), { self, caches });
  let pending: Promise<unknown> | undefined;
  handlers.get("activate")!({ waitUntil: (promise) => { pending = promise; } });
  await pending;
  assert.deepEqual(deleted, ["portfolio-pages-v2"]);
});

test("installation precaches the offline fallback before activating", async () => {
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
