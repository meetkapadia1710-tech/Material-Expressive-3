import assert from "node:assert/strict";
import test from "node:test";
import { GET as codingStats } from "../app/api/coding-stats/route";
import { GET as leetcode } from "../app/api/leetcode/route";
import { GET as calendar } from "../app/api/github-calendar/route";

test("legacy refresh query cannot request uncached upstream stats", async (t) => {
  const calls: RequestInit[] = [];
  t.mock.method(globalThis, "fetch", async (_url: string | URL | Request, init?: RequestInit) => {
    calls.push(init ?? {});
    return new Response("unavailable", { status: 503 });
  });
  for (const handler of [codingStats, leetcode, calendar]) {
    await (handler as (request: Request) => Promise<Response>)(new Request("http://localhost/api?refresh=1"));
  }
  assert.ok(calls.length >= 3);
  for (const init of calls) assert.notEqual(init.cache, "no-store");
});
