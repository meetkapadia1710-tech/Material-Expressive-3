import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import config from "../next.config";
import { historyScript, introGateScript, themeBootstrapScript } from "../lib/bootstrap-scripts";
import { lateFontsScript } from "../lib/late-fonts";

test("report-only CSP authorizes both exact bootstrap scripts without unsafe inline scripts", async () => {
  const headers = await config.headers!();
  const globalHeaders = headers.find((entry) => entry.source === "/:path*") ?? headers[0];
  const policy = globalHeaders.headers.find((header) => header.key === "Content-Security-Policy-Report-Only")?.value;
  assert.ok(policy);
  const scriptDirective = policy.split(";").find((part) => part.trim().startsWith("script-src"));
  assert.ok(scriptDirective);
  for (const script of [themeBootstrapScript, historyScript, introGateScript, lateFontsScript]) {
    assert.ok(scriptDirective.includes(`'sha256-${createHash("sha256").update(script).digest("base64")}'`));
  }
  assert.ok(!scriptDirective.includes("'unsafe-inline'"));

  const projectMediaHeaders = headers.find((entry) => entry.source === "/projects/:slug/:file*");
  const cacheControl = projectMediaHeaders?.headers.find((header) => header.key === "Cache-Control")?.value;
  assert.equal(cacheControl, "public, max-age=31536000, immutable");
});
