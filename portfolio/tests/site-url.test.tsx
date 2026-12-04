import assert from "node:assert/strict";
import test from "node:test";
import { getSiteOrigin } from "../lib/site-url";
import sitemap from "../app/sitemap";
import robots from "../app/robots";
import { buildAchievementsJsonLd } from "../lib/coding-stats";

test("canonical origin is shared by metadata sources and rejects malformed settings", (t) => {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;
  t.after(() => { if (previous === undefined) delete process.env.NEXT_PUBLIC_SITE_URL; else process.env.NEXT_PUBLIC_SITE_URL = previous; });
  process.env.NEXT_PUBLIC_SITE_URL = "https://example.test/path/";
  assert.equal(getSiteOrigin(), "https://example.test");
  assert.ok(sitemap().every((entry) => new URL(entry.url).origin === "https://example.test"));
  assert.equal(robots().sitemap, "https://example.test/sitemap.xml");
  assert.equal((buildAchievementsJsonLd(null).mainEntity as { url: string }).url, "https://example.test");
  process.env.NEXT_PUBLIC_SITE_URL = "javascript:alert(1)";
  assert.equal(getSiteOrigin(), "https://meet-material-portfolio.vercel.app");
});
