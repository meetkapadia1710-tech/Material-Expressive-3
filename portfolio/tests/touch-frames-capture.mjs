import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

const base = process.env.MOBILE_URL ?? "http://127.0.0.1:4383";
const output = "artifacts/mobile/phase52-touch-frames";

await mkdir(output, { recursive: true });
const server = process.env.MOBILE_URL
  ? null
  : spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "4383"], {
      stdio: "inherit",
      windowsHide: true,
    });

let browser;
try {
  for (let attempt = 0; ; attempt += 1) {
    if (await fetch(base).then((r) => r.ok).catch(() => false)) break;
    if (attempt >= 60 || server?.exitCode != null) throw new Error("Production server unavailable");
    await delay(400);
  }

  browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : undefined,
  );
  const frames = [];
  const summary = {
    note: "Chromium CDP touch emulation on headless Chromium (not physical mobile hardware).",
    captures: {},
    latency: { tabTapMs: [], cardPressMs: [] },
  };

  async function measureTouchFeedbackLatency(page, targetLocator) {
    await targetLocator.scrollIntoViewIfNeeded();
    const box = await targetLocator.boundingBox();
    const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const client = await page.context().newCDPSession(page);
    await targetLocator.evaluate((node) => {
      node.addEventListener(
        "pointerdown",
        () => {
          const inputTs = performance.now();
          const check = () => {
            const hasState =
              node.dataset.highlighted === "true" ||
              node.dataset.touchPressed === "true" ||
              node.dataset.touchRippleActive === "true" ||
              Boolean(node.querySelector(".touch-ripple"));
            if (hasState) {
              (window).__phase52Latency = performance.now() - inputTs;
            } else if (performance.now() - inputTs < 500) {
              requestAnimationFrame(check);
            }
          };
          requestAnimationFrame(check);
        },
        { once: true },
      );
    });
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
    await page.waitForFunction(() => typeof (window).__phase52Latency === "number");
    const ms = await page.evaluate(() => {
      const v = (window).__phase52Latency;
      delete (window).__phase52Latency;
      return v;
    });
    await client.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
    await client.detach();
    return Number(ms.toFixed(2));
  }

  async function recordScreencast(page, name, action, settleMs = 450) {
    const client = await page.context().newCDPSession(page);
    frames.length = 0;
    client.on("Page.screencastFrame", ({ sessionId, data, metadata }) => {
      frames.push({ data, timestamp: metadata.timestamp });
      void client.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
    });
    await client.send("Page.startScreencast", { format: "png", everyNthFrame: 1 });
    await action(client);
    await page.waitForTimeout(settleMs);
    await client.send("Page.stopScreencast");
    await Promise.all(
      frames.map(({ data }, i) =>
        writeFile(`${output}/${name}-${String(i).padStart(3, "0")}.png`, Buffer.from(data, "base64")),
      ),
    );
    summary.captures[name] = {
      frameCount: frames.length,
      timestamps: frames.map((x) => x.timestamp),
    };
    await client.detach();
  }

  // 1. Cold Loader start & exit strip
  const loaderContext = await browser.newContext({ viewport: { width: 390, height: 820 }, isMobile: true, hasTouch: true });
  try {
    const page = await loaderContext.newPage();
    await recordScreencast(
      page,
      "loader-start-exit",
      async () => {
        await page.goto(base, { waitUntil: "domcontentloaded" });
        await page.locator("#portfolio-intro").waitFor({ state: "hidden" });
      },
      300,
    );
  } finally {
    await loaderContext.close();
  }

  // 2. Touch interactions + latency measurements (warm app session)
  const touchContext = await browser.newContext({ viewport: { width: 390, height: 820 }, isMobile: true, hasTouch: true });
  try {
    await touchContext.addInitScript(() => sessionStorage.setItem("meet-portfolio-intro-seen-v4", "true"));
    const page = await touchContext.newPage();

    // Tab tap latency (5 samples across isolated visits/loads)
    for (let i = 0; i < 5; i += 1) {
      await page.goto(base, { waitUntil: "load" });
      const aboutTab = page.locator('[data-mobile-destination][href="/about"]').last();
      await aboutTab.waitFor({ state: "visible" });
      summary.latency.tabTapMs.push(await measureTouchFeedbackLatency(page, aboutTab));
    }

    // Bottom-tab switch with page transition frame strip
    await page.goto(base, { waitUntil: "load" });
    const projectsTab = page.locator('[data-mobile-destination][href="/projects"]').last();
    await projectsTab.waitFor({ state: "visible" });
    const tabBox = await projectsTab.boundingBox();
    const tabPt = { x: tabBox.x + tabBox.width / 2, y: tabBox.y + tabBox.height / 2 };
    await recordScreencast(page, "tab-switch-transition", async (client) => {
      await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [tabPt] });
      await page.waitForTimeout(45);
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await page.waitForURL("**/projects");
    });

    // Card press latency (5 samples on /projects cards)
    for (let i = 0; i < 5; i += 1) {
      await page.goto(base + "/projects", { waitUntil: "load" });
      const card = page.locator("article.project-card").nth(i % 2);
      await card.waitFor({ state: "visible" });
      // What answers a finger loads after the page.
      await page.waitForTimeout(500);
      summary.latency.cardPressMs.push(await measureTouchFeedbackLatency(page, card));
    }

    // Card press with ripple frame strip
    await page.goto(base + "/projects", { waitUntil: "load" });
    const firstCard = page.locator("article.project-card").first();
    await firstCard.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const cardBox = await firstCard.boundingBox();
    const cardPt = { x: cardBox.x + cardBox.width / 2, y: cardBox.y + cardBox.height * 0.68 };
    await recordScreencast(page, "card-press-ripple", async (client) => {
      await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [cardPt] });
      await page.waitForTimeout(160);
      await client.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
    });

    // Filter sheet open & close strip
    const filterBtn = page.getByRole("button", { name: /^Filters/ }).first();
    await filterBtn.scrollIntoViewIfNeeded();
    const filterDialog = page.getByRole("dialog", { name: "Filters" });
    await recordScreencast(page, "filter-sheet-open-close", async () => {
      await filterBtn.tap();
      await filterDialog.waitFor({ state: "visible" });
      await page.waitForTimeout(150);
      await filterDialog.getByRole("button", { name: /show \d+ results/i }).tap();
      await filterDialog.waitFor({ state: "hidden" });
    });

    // Sheet swipe close strip
    await filterBtn.tap();
    await filterDialog.waitFor({ state: "visible" });
    // The handle is still on its way up.
    await page.waitForTimeout(700);
    const handleBox = await filterDialog.locator("[data-filter-drag-handle]").boundingBox();
    const dragStart = { x: handleBox.x + handleBox.width / 2, y: handleBox.y + handleBox.height / 2 };
    await recordScreencast(page, "sheet-swipe-close", async (client) => {
      await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [dragStart] });
      for (const distance of [20, 60, 110, 170, 230]) {
        await page.waitForTimeout(16);
        await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: dragStart.x, y: dragStart.y + distance }] });
      }
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await filterDialog.waitFor({ state: "hidden" });
    });
  } finally {
    await touchContext.close();
  }

  const med = (arr) => arr.toSorted((a, b) => a - b)[Math.floor(arr.length / 2)];
  summary.latencySummary = {
    tabTapMedianMs: med(summary.latency.tabTapMs),
    tabTapRangeMs: [Math.min(...summary.latency.tabTapMs), Math.max(...summary.latency.tabTapMs)],
    cardPressMedianMs: med(summary.latency.cardPressMs),
    cardPressRangeMs: [Math.min(...summary.latency.cardPressMs), Math.max(...summary.latency.cardPressMs)],
  };

  await writeFile(`${output}/results.json`, JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary.latencySummary, null, 2));
} finally {
  await browser?.close();
  server?.kill();
}
