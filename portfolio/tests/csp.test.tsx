import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import config from "../next.config";
import { introGateScript, themeBootstrapScript } from "../lib/bootstrap-scripts";

test("report-only CSP authorizes both exact bootstrap scripts without unsafe inline scripts", async () => {
  const headers = await config.headers!();
  const policy = headers[0].headers.find((header) => header.key === "Content-Security-Policy-Report-Only")?.value;
  assert.ok(policy);
  const scriptDirective = policy.split(";").find((part) => part.trim().startsWith("script-src"));
  assert.ok(scriptDirective);
  for (const script of [themeBootstrapScript, introGateScript]) {
    assert.ok(scriptDirective.includes(`'sha256-${createHash("sha256").update(script).digest("base64")}'`));
  }
  assert.ok(!scriptDirective.includes("'unsafe-inline'"));
});
