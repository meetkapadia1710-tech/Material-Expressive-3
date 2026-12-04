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
  const key = process.env.WEB3FORMS_ACCESS_KEY;
  const legacy = process.env.WEB3FORMS_KEY;
  process.env.VERCEL = "1";
  delete process.env.WEB3FORMS_ACCESS_KEY;
  delete process.env.WEB3FORMS_KEY;
  t.after(() => {
    if (old === undefined) delete process.env.VERCEL; else process.env.VERCEL = old;
    if (key === undefined) delete process.env.WEB3FORMS_ACCESS_KEY; else process.env.WEB3FORMS_ACCESS_KEY = key;
    if (legacy === undefined) delete process.env.WEB3FORMS_KEY; else process.env.WEB3FORMS_KEY = legacy;
  });
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw new Error("Unexpected provider call"); });
  const make = () => new Request("http://localhost/api/contact", { method: "POST", headers: { "x-vercel-forwarded-for": "203.0.113.123" }, body: JSON.stringify({ name: "Test", email: "test@example.test", subject: "Test", message: "Test message" }) });
  for (let i = 0; i < 5; i++) assert.equal((await POST(make())).status, 503);
  const result = await POST(make());
  assert.equal(result.status, 429);
  assert.ok(Number(result.headers.get("retry-after")) > 0);
  assert.equal(fetch.mock.callCount(), 0);
});
