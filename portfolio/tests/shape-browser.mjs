import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";
import { motionFrames, startFrameTrace } from "./motion-trace.mjs";

const base = process.env.MOTION_URL ?? "http://127.0.0.1:4489";
const behaviorOnly = process.argv.includes("--behavior-only");
const pacingProfiles = [
  { mode: "loader", cpu: 1, limit: 10, goal: 2 },
  { mode: "card", cpu: 1, limit: 2, goal: 2 },
  { mode: "loader", cpu: 4, limit: 35, goal: 5 },
  { mode: "card", cpu: 4, limit: 5, goal: 5 },
];
const median = values => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
const server = process.env.MOTION_URL
  ? null
  : spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "4489"], {
      stdio: "inherit",
      windowsHide: true,
    });
let browser;
const output = {};
try {
  for (let attempt = 0; ; attempt += 1) {
    if (await fetch(base).then((response) => response.ok).catch(() => false)) break;
    if (attempt >= 60 || server?.exitCode != null) {
      throw new Error("Production server unavailable. Run npm run build first.");
    }
    await delay(500);
  }
  browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : undefined,
  );
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await page.addInitScript(() => {
    const values = [0];
    const observer = new MutationObserver(records => {
      for (const { target } of records) {
        if (target.classList.contains("intro-meter")) values.push(Number(target.getAttribute("aria-valuenow")));
      }
    });
    observer.observe(document, { attributes: true, attributeFilter: ["aria-valuenow"], subtree: true });
    // Where the panel and the form are sent, and where the poster is.
    let landed;
    new MutationObserver(() => {
      const way = document.documentElement.dataset.introExiting;
      if (!way || landed) return;
      const panel = document.querySelector(".intro-panel"), form = document.querySelector(".intro-form");
      const [hero, art] = [".hero", ".hero-art-frame"].map(selector => document.querySelector(selector).getBoundingClientRect());
      const goal = name => (panel.style.getPropertyValue(`--intro-${name}`).match(/-?[\d.]+/g) ?? []).map(Number);
      const [x, y] = goal("way");
      const away = {
        left: panel.offsetWidth / 2 + x - (art.x + art.width / 2),
        top: panel.offsetHeight / 2 + .0099 * form.offsetWidth + y - (art.y + art.height * .5099),
        width: form.offsetWidth * goal("scale")[0] - art.width, "cover values": goal("cover").length - 2,
      };
      const sides = [hero.top, panel.offsetWidth - hero.right, panel.offsetHeight - hero.bottom, hero.left];
      goal("inset").forEach((side, index) => { away[`side ${index}`] = side - sides[index]; });
      landed = { way, away };
    }).observe(document, { attributes: true, attributeFilter: ["data-intro-exiting"], subtree: true });
    window.addEventListener("portfolio-intro-finish", () => {
      const { started, reason, progress, display, capping } = window.__portfolioIntro;
      const panel = document.querySelector(".intro-panel");
      const visual = ["hundreds", "tens", "ones"].map(place => panel.style.getPropertyValue(`--intro-${place}`) || "0").join("");
      window.motionFinish = { duration: performance.now() - started, reason, progress, display, capping,
        caption: document.querySelector(".intro-caption")?.textContent, values, visual: Number(visual), landed };
      observer.disconnect();
    }, { once: true });
  });
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.locator(".intro-form").waitFor({ state: "attached" });
  await page.locator("#portfolio-intro").waitFor({ state: "hidden" });
  assert.equal(await page.locator("#portfolio-app").evaluate(node => node.inert), false);
  const release = await page.evaluate(() => window.motionFinish);
  const { duration, reason } = release;
  assert.ok(duration >= 895 && duration < 1950, `unexpected loader duration ${duration}`);
  assert.match(reason, /^(cap|complete)$/);
  assert.ok(release.values.length > 1, "The number did not advance");
  assert.ok(release.values.every((value, index, values) => !index || (value >= values[index - 1] && value - values[index - 1] <= 8)), "Unexpected progress jump");
  assert.equal(release.visual, release.display);
  if (release.capping) assert.equal(release.caption, "Opening the portfolio");
  const { landed } = release;
  assert.equal(landed.way, "poster");
  assert.equal(Object.keys(landed.away).length, 8);
  for (const [part, pixels] of Object.entries(landed.away)) assert.ok(Math.abs(pixels) < 1, `It lands beside the poster, ${part}: ${pixels}`);
  output.loader = release;

  const card = page.locator(".project-card").first();
  const outline = card.locator("[data-form]").first();
  await outline.waitFor({ state: "attached" });
  await card.scrollIntoViewIfNeeded();
  // Where the mouse first appears, it has not moved yet.
  for (const at of [60, 90]) await card.hover({ position: { x: at, y: at } });
  // The form turns with the next frame in which the mouse has moved.
  await page.waitForFunction(node => node.getAnimations().some(a => a.effect?.getKeyframes().some(frame => frame.clipPath?.startsWith("polygon("))), await outline.elementHandle(), { timeout: 3000 });
  await page.mouse.move(0, 0);
  await card.hover();
  await page.mouse.down();
  await page.mouse.move(0, 0);
  await page.mouse.up();
  await page.evaluate(() => {
    const until = performance.now() + 40;
    while (performance.now() < until) { /* simulate a busy renderer */ }
  });
  await page.mouse.move(0, 0);
  // The scroll moves it as well. That animation never ends.
  await page.waitForFunction(() => !document.querySelector(".project-card [data-form]").getAnimations().some(a => a.playState === "running" && a.timeline === document.timeline));
  await page.waitForFunction(node => getComputedStyle(node).clipPath.startsWith("url("), await outline.elementHandle(), { timeout: 3000 });
  output.card = "rapid hover, press and post-stall settlement passed";

  const skip = await context.newPage();
  await skip.goto(base, { waitUntil: "domcontentloaded" });
  await skip.keyboard.press("Escape");
  assert.equal(await skip.evaluate(() => window.__portfolioIntro?.reason), "skip");
  assert.equal(await skip.locator("#portfolio-app").evaluate(node => node.inert), false);

  const skipButtonPage = await context.newPage();
  await skipButtonPage.goto(base, { waitUntil: "domcontentloaded" });
  await skipButtonPage.getByRole("button", { name: "Skip intro" }).click();
  assert.equal(await skipButtonPage.evaluate(() => window.__portfolioIntro?.reason), "skip");
  await skipButtonPage.goto(base + "?return-visit=1", { waitUntil: "domcontentloaded" });
  assert.equal(await skipButtonPage.locator("#portfolio-intro").isVisible(), false);
  const reloadClient = await context.newCDPSession(skipButtonPage);
  const reloaded = skipButtonPage.waitForEvent("domcontentloaded");
  await reloadClient.send("Page.reload", { ignoreCache: true });
  await reloaded;
  assert.equal(await skipButtonPage.evaluate(() => performance.getEntriesByType("navigation")[0].type), "reload");
  await skipButtonPage.getByRole("button", { name: "Skip intro" }).waitFor({ state: "visible" });
  await skipButtonPage.keyboard.press("Escape");

  const noScript = await browser.newContext({ javaScriptEnabled: false });
  const noScriptPage = await noScript.newPage();
  await noScriptPage.goto(base);
  assert.equal(await noScriptPage.locator("#portfolio-intro").isVisible(), false);
  assert.equal(await noScriptPage.locator("main").isVisible(), true);
  await noScript.close();

  const reduced = await browser.newContext({ reducedMotion: "reduce" });
  const staticPage = await reduced.newPage();
  await staticPage.goto(base, { waitUntil: "domcontentloaded" });
  assert.equal(await staticPage.locator(".intro-panel").evaluate(node => node.getAnimations({ subtree: true }).length), 0);
  await reduced.close();
  await context.close();

  console.log(JSON.stringify(output));
  console.log("Loader timing, shape and controls passed.");
  if (!behaviorOnly) {
    const failures = [];
    output.pacing = [];
    for (let run = 1; run <= 7; run++) for (const { cpu, mode } of run % 2 ? pacingProfiles : [...pacingProfiles].reverse()) {
      const capture = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      try {
        const tracePage = await capture.newPage();
        const cdp = await capture.newCDPSession(tracePage);
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
        let stop;
        if (mode === "loader") {
          await tracePage.addInitScript(() => {
            const observer = new MutationObserver(() => {
              if (!document.querySelector(".intro-form")) return;
              performance.mark("fair-start");
              observer.disconnect();
            });
            observer.observe(document, { childList: true, subtree: true });
            addEventListener("portfolio-intro-finish", () => performance.mark("fair-end"), { once: true });
          });
          stop = await startFrameTrace(cdp);
          await tracePage.goto(base, { waitUntil: "commit" });
          await tracePage.waitForFunction(() => performance.getEntriesByName("fair-end").length === 1);
        } else {
          await tracePage.addInitScript(() => sessionStorage.setItem("meet-portfolio-intro-seen-v4", "true"));
          await tracePage.goto(base, { waitUntil: "load" });
          await tracePage.locator("[data-route-ready=true]").waitFor({ state: "attached" });
          await tracePage.evaluate(() => document.fonts.ready);
          await tracePage.locator("#selected-projects").evaluate(node => node.scrollIntoView({ behavior: "instant" }));
          const first = tracePage.locator(".project-card").first();
          await first.scrollIntoViewIfNeeded();
          await first.evaluate(node => node.scrollIntoView({ block: "center", behavior: "instant" }));
          await tracePage.waitForTimeout(1150);
          const box = await first.evaluate(node => node.getBoundingClientRect().toJSON());
          const point = { x: box.x + box.width / 2, y: Math.max(130, Math.min(770, box.y + box.height / 2)) };
          assert.ok(await first.evaluate((node, { x, y }) => node.contains(document.elementFromPoint(x, y)), point), "Card is not below the test pointer");
          stop = await startFrameTrace(cdp);
          await tracePage.evaluate(() => performance.mark("fair-start"));
          await tracePage.mouse.move(point.x, point.y);
          await tracePage.waitForTimeout(460);
          await tracePage.mouse.move(1, 1);
          await tracePage.waitForTimeout(460);
          await tracePage.evaluate(() => performance.mark("fair-end"));
        }
        const result = motionFrames(await stop());
        output.pacing.push({ mode, cpu, run, ...result });
      } finally { await capture.close(); }
    }
    for (const { mode, cpu, limit, goal } of pacingProfiles) {
      const runs = output.pacing.filter(result => result.mode === mode && result.cpu === cpu);
      const drops = runs.map(result => result.dropPercent);
      const typical = median(drops);
      const status = typical <= limit ? "pass" : "fail";
      console.log(`${mode} ${cpu}× ${status}, median drops ${typical.toFixed(2)}% [${Math.min(...drops).toFixed(2)}–${Math.max(...drops).toFixed(2)}%], guard ≤${limit}%`);
      console.log(`  Report only: original drop goal <${goal}% ${typical < goal ? "met" : "missed"}, median p95 ${median(runs.map(result => result.p95)).toFixed(2)} ms, ${runs.filter(result => result.tasks.some(task => task.start < 1000)).length}/7 runs with a task over 50 ms in the first second`);
      if (status === "fail") failures.push(`${mode} ${cpu}× median ${typical.toFixed(2)}% exceeds ${limit}%`);
    }
    assert.deepEqual(failures, [], "Compositor regression limits");
  }
} finally {
  await mkdir("artifacts/49", { recursive: true });
  await writeFile("artifacts/49/browser-guard.json", JSON.stringify(output, null, 2));
  await browser?.close();
  server?.kill();
}
