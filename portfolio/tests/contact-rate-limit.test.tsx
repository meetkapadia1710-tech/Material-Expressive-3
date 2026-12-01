import assert from "node:assert/strict";
import test from "node:test";
import { checkContactRateLimit, contactClientKey } from "../lib/contact-rate-limit";
import { POST } from "../app/api/contact/route";

test("contact limiter isolates clients, blocks after five and resets after the window", () => {
  const now = 1_000;
  for (let i = 0; i < 5; i++) assert.equal(checkContactRateLimit("test-client-a", now), null);
  assert.equal(checkContactRateLimit("test-client-a", now), 600);
  assert.equal(checkContactRateLimit("test-client-b", now), null);
  assert.equal(checkContactRateLimit("test-client-a", now + 600_000), null);
});

test("untrusted proxy headers are ignored outside Vercel", () => {
  const previous = process.env.VERCEL;
  delete process.env.VERCEL;
  try { assert.equal(contactClientKey(new Headers({ "x-vercel-forwarded-for": "203.0.113.1" })), "unknown"); }
  finally { if (previous !== undefined) process.env.VERCEL = previous; }
});

test("contact returns 429 with Retry-After before provider work", async (t) => {
  const old = process.env.VERCEL;
  process.env.VERCEL = "1";
  t.after(() => { if (old === undefined) delete process.env.VERCEL; else process.env.VERCEL = old; });
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw new Error("Unexpected provider call"); });
  const make = () => new Request("http://localhost/api/contact", { method: "POST", headers: { "x-vercel-forwarded-for": "203.0.113.123" }, body: "{}" });
  for (let i = 0; i < 5; i++) assert.equal((await POST(make())).status, 400);
  const result = await POST(make());
  assert.equal(result.status, 429);
  assert.ok(Number(result.headers.get("retry-after")) > 0);
  assert.equal(fetch.mock.callCount(), 0);
});
