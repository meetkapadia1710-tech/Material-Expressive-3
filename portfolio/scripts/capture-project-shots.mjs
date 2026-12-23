#!/usr/bin/env node
/**
 * Captures above-the-fold desktop & mobile screenshots for every live project URL
 * in content/projects.ts, and converts README/repo images from repositories owned
 * by meetkapadia1710-tech into one crisp WebP asset per view under
 * public/projects/<slug>/.
 *
 * Idempotent by default; pass `--force` to re-capture and overwrite existing files.
 */

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, "..");
const OUTPUT_ROOT = path.join(ROOT_DIR, "public", "projects");
const REPORT_PATH = path.join(ROOT_DIR, "artifacts", "project-shots-report.json");
const OWNED_GITHUB_PREFIX = "https://github.com/meetkapadia1710-tech/";
const TARGET_MAX_BYTES = 58 * 1024;
const DESKTOP_TARGET_WIDTH = 1280;
const MOBILE_TARGET_WIDTH = 640;
const FORCE = process.argv.includes("--force");
const ONLY_ARG = process.argv.find((arg) => arg.startsWith("--only="))?.slice("--only=".length) ?? null;

const USER_AGENT_DESKTOP =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const USER_AGENT_MOBILE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

function loadProjectsFromContent() {
  const loaderScript = `
    import { getPublicProjects } from "./content/projects.ts";
    console.log(JSON.stringify(getPublicProjects()));
  `;
  const raw = execFileSync(
    process.execPath,
    [path.join(ROOT_DIR, "node_modules", "tsx", "dist", "cli.mjs"), "-e", loaderScript],
    { cwd: ROOT_DIR, encoding: "utf8" },
  );
  return JSON.parse(raw.trim());
}

function slugKey(label) {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "site";
}

async function loadExistingReport() {
  if (!existsSync(REPORT_PATH)) return null;
  try {
    return JSON.parse(await readFile(REPORT_PATH, "utf8"));
  } catch {
    return null;
  }
}

async function checkHttpStatus(url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, {
        method: "GET",
        redirect: "follow",
        headers: { "User-Agent": USER_AGENT_DESKTOP },
        signal: AbortSignal.timeout(20_000),
      });
      return { ok: response.status === 200, status: response.status, finalUrl: response.url };
    } catch (error) {
      if (attempt === 1) return { ok: false, status: 0, error: String(error) };
    }
  }
  return { ok: false, status: 0, error: "unreachable" };
}

async function waitUntilSettled(page) {
  await page.waitForLoadState("domcontentloaded");
  try {
    await page.waitForLoadState("networkidle", { timeout: 6500 });
  } catch {
    // Sites with beacons or background sockets can stay busy; proceed with visual settle polling.
  }
  await page.evaluate(async () => {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness errors on constrained pages.
    }
  });

  // Poll until heading/content renders and screenshot bytes stop changing.
  const deadline = Date.now() + 7500;
  let prevHash = null;
  let stableCount = 0;
  let ready = false;
  while (Date.now() < deadline) {
    ready = await page.evaluate(() => {
      const text = (document.body?.innerText || "").trim();
      const heading = document.querySelector("h1, main, header, section, canvas");
      const hRect = heading?.getBoundingClientRect();
      const hasHeading = Boolean(hRect && hRect.width > 10 && hRect.height > 10);
      const bigLoader = [...document.querySelectorAll("[class*='loader' i], [class*='splash' i], [id*='loader' i], [aria-busy='true']")].some((el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return s.display !== "none" && s.visibility !== "hidden" && parseFloat(s.opacity) > 0.25 && r.width > window.innerWidth * 0.6 && r.height > window.innerHeight * 0.6;
      });
      return text.length > 20 && hasHeading && !bigLoader;
    });

    const sample = await page.screenshot({ fullPage: false });
    const nextHash = createHash("sha256").update(sample).digest("hex");
    if (ready && nextHash === prevHash) {
      stableCount++;
      if (stableCount >= 2) return true;
    } else {
      stableCount = 0;
      prevHash = nextHash;
    }
    await page.waitForTimeout(450);
  }
  return ready;
}

async function detectPageProblems(page, screenshotBuffer) {
  const inspection = await page.evaluate(() => {
    const title = document.title || "";
    const text = (document.body?.innerText || "").replace(/\s+/g, " ").trim();
    const lower = `${title} ${text.slice(0, 1200)}`.toLowerCase();

    const isError =
      /\b404\b.*not found|page could not be found|this page does not exist|application error: a client-side exception|502 bad gateway|503 service unavailable|err_name_not_resolved/.test(
        lower,
      );
    const isCaptcha =
      /verify you are human|attention required! \| cloudflare|cf-turnstile|g-recaptcha|h-captcha|just a moment\.\.\./.test(lower);
    const isLoginWall =
      (/^(sign in|log in|login to|create account|welcome back|meet kapadia click to log in)\b/i.test(text) &&
        text.length < 600) ||
      /\bclick to log in\b/i.test(text) ||
      (/\b(?:sign in|log in) with (?:google|github)\b/i.test(text) && /\b(?:welcome back|sign in to|log in to)\b/i.test(text) && text.length < 600) ||
      Boolean(document.querySelector("input[type='password']") && document.querySelectorAll("section, article, main p").length <= 1);

    const blocker = [...document.querySelectorAll("div, section, aside, dialog, [role='dialog'], [id*='cookie' i], [class*='cookie' i], [id*='consent' i], [class*='consent' i]")].some((el) => {
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || parseFloat(style.opacity) === 0) return false;
      const rect = el.getBoundingClientRect();
      const fixedOrSticky = style.position === "fixed" || style.position === "sticky";
      const looksLikeCookie = /cookie|consent|gdpr|privacy preference/i.test(`${el.id} ${el.className} ${el.textContent?.slice(0, 180) || ""}`);
      return (fixedOrSticky || el.tagName === "DIALOG") && looksLikeCookie && rect.height > 70 && rect.width > window.innerWidth * 0.4;
    });

    return { title, textLength: text.length, isError, isCaptcha, isLoginWall, blocker };
  });

  const stats = await sharp(screenshotBuffer).stats();
  const meanStdev = stats.channels.slice(0, 3).reduce((acc, ch) => acc + ch.stdev, 0) / Math.min(3, stats.channels.length);

  if (inspection.isError) return { bad: true, reason: `error page (${inspection.title})`, inspection, meanStdev };
  if (inspection.isCaptcha) return { bad: true, reason: "captcha gate detected", inspection, meanStdev };
  if (inspection.isLoginWall) return { bad: true, reason: `login/lock gate detected (stdev ${meanStdev.toFixed(2)})`, inspection, meanStdev };
  if (meanStdev < 10) return { bad: true, reason: `blank or near-uniform frame (stdev ${meanStdev.toFixed(2)})`, inspection, meanStdev };
  return { bad: false, inspection, meanStdev };
}

async function encodeSingleWebp({ buffer, slug, baseName, targetWidth, maxBytes = TARGET_MAX_BYTES }) {
  const outDir = path.join(OUTPUT_ROOT, slug);
  await mkdir(outDir, { recursive: true });

  const meta = await sharp(buffer).metadata();
  const srcWidth = meta.width || targetWidth;
  const srcHeight = meta.height || Math.round((srcWidth * 10) / 16);

  const blurBuf = await sharp(buffer)
    .rotate()
    .resize(16, Math.max(10, Math.round((16 * srcHeight) / srcWidth)), { fit: "inside" })
    .webp({ quality: 45 })
    .toBuffer();
  const blurDataURL = `data:image/webp;base64,${blurBuf.toString("base64")}`;

  let width = Math.min(targetWidth, srcWidth);
  let quality = 82;
  let webpBuf = await sharp(buffer).rotate().resize({ width, withoutEnlargement: true }).webp({ quality }).toBuffer();

  while (webpBuf.length > maxBytes && quality > 44) {
    quality -= 6;
    webpBuf = await sharp(buffer).rotate().resize({ width, withoutEnlargement: true }).webp({ quality }).toBuffer();
  }
  while (webpBuf.length > maxBytes && width > 480) {
    width = Math.max(480, Math.round(width * 0.85));
    webpBuf = await sharp(buffer).rotate().resize({ width, withoutEnlargement: true }).webp({ quality }).toBuffer();
  }

  const webpName = `${baseName}.webp`;
  const filePath = path.join(outDir, webpName);
  await writeFile(filePath, webpBuf);
  const widths = /-mobile$/.test(baseName) ? [390, 780] : [480, 960, 1440];
  for (const candidate of widths) {
    const variant = path.join(outDir, `${baseName}-${candidate}w`);
    await sharp(webpBuf).resize({ width: candidate }).webp({ quality: candidate <= 480 ? 70 : 78 }).toFile(`${variant}.webp`);
    await sharp(webpBuf).resize({ width: candidate }).avif({ quality: candidate <= 480 ? 43 : 51 }).toFile(`${variant}.avif`);
  }
  const outMeta = await sharp(filePath).metadata();
  const publicPath = `/projects/${slug}/${webpName}`;

  return {
    src: publicPath,
    width: outMeta.width || width,
    height: outMeta.height || srcHeight,
    blurDataURL,
    sizeBytes: webpBuf.length,
  };
}

async function captureLiveUrl(browser, { slug, label, url }) {
  const results = [];
  let cookieCssUsed = false;

  const specs = [
    { viewportName: "desktop", viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false, userAgent: USER_AGENT_DESKTOP, targetWidth: DESKTOP_TARGET_WIDTH },
    { viewportName: "mobile", viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: USER_AGENT_MOBILE, targetWidth: MOBILE_TARGET_WIDTH },
  ];

  for (const spec of specs) {
    let finalBuffer = null;
    let failureReason = null;

    for (let attempt = 0; attempt < 2; attempt++) {
      const context = await browser.newContext({
        viewport: spec.viewport,
        deviceScaleFactor: spec.deviceScaleFactor,
        isMobile: spec.isMobile,
        hasTouch: spec.hasTouch,
        userAgent: spec.userAgent,
        ignoreHTTPSErrors: false,
      });
      const page = await context.newPage();
      try {
        const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30_000 });
        if (!res || res.status() >= 400) {
          failureReason = `HTTP ${res?.status() ?? "unknown"}`;
          continue;
        }
        const ready = await waitUntilSettled(page);
        let shot = await page.screenshot({ fullPage: false });
        let check = await detectPageProblems(page, shot);
        if (!check.bad && check.inspection.blocker) {
          await page.addStyleTag({
            content: `[id*="cookie" i], [class*="cookie" i], [id*="consent" i], [class*="consent" i] { visibility: hidden !important; opacity: 0 !important; pointer-events: none !important; }`,
          });
          await page.waitForTimeout(250);
          shot = await page.screenshot({ fullPage: false });
          check = await detectPageProblems(page, shot);
          cookieCssUsed = true;
        }
        if (check.bad) {
          failureReason = check.reason;
          continue;
        }
        if (!ready) {
          failureReason = "page did not settle before the capture deadline";
          continue;
        }
        finalBuffer = shot;
        break;
      } catch (err) {
        failureReason = err instanceof Error ? err.message : String(err);
      } finally {
        await context.close();
      }
    }

    if (!finalBuffer) {
      return { ok: false, slug, label, url, viewport: spec.viewportName, reason: failureReason || "capture failed" };
    }

    const baseName = `${slugKey(label)}-${spec.viewportName}`;
    const encoded = await encodeSingleWebp({
      buffer: finalBuffer,
      slug,
      baseName,
      targetWidth: spec.targetWidth,
    });
    results.push({
      ok: true,
      slug,
      label,
      viewport: spec.viewportName,
      sourceUrl: url,
      capturedAt: new Date().toISOString(),
      cookieCssHidden: cookieCssUsed,
      ...encoded,
    });
  }

  return { ok: true, items: results };
}

async function fetchRepoReadmeAndAssets(project) {
  const repoUrl = project.repoUrl;
  if (!repoUrl || !repoUrl.startsWith(OWNED_GITHUB_PREFIX)) {
    return { skipped: true, reason: repoUrl ? "repository not owned by meetkapadia1710-tech" : "no liveUrl and no repoUrl" };
  }
  let repoPath = repoUrl.slice("https://github.com/".length).replace(/\/+$/, "");
  const branches = ["main", "master"];
  const assetUrls = [];

  try {
    const repoMetaRes = await fetch(`https://api.github.com/repos/${repoPath}`, {
      headers: { "User-Agent": "meet-portfolio-shots" },
      signal: AbortSignal.timeout(10_000),
    });
    if (repoMetaRes.ok) {
      const repoMeta = await repoMetaRes.json();
      if (repoMeta.full_name) repoPath = repoMeta.full_name;
      if (repoMeta.default_branch) {
        const idx = branches.indexOf(repoMeta.default_branch);
        if (idx > 0) branches.splice(idx, 1);
        if (!branches.includes(repoMeta.default_branch)) branches.unshift(repoMeta.default_branch);
      }
    }
  } catch {
    // Proceed with direct branch checks if GitHub REST API is rate-limited.
  }

  let readmeText = null;
  let readmeBranch = "main";
  try {
    const apiReadmeRes = await fetch(`https://api.github.com/repos/${repoPath}/contents/README.md`, {
      headers: { Accept: "application/vnd.github.raw+json", "User-Agent": "meet-portfolio-shots" },
      signal: AbortSignal.timeout(15_000),
    });
    if (apiReadmeRes.ok) {
      readmeText = await apiReadmeRes.text();
      readmeBranch = branches[0];
    }
  } catch {
    // Fall back to raw.githubusercontent.com below.
  }

  if (!readmeText) {
    for (const branch of branches) {
      const readmeUrl = `https://raw.githubusercontent.com/${repoPath}/${branch}/README.md`;
      for (let attempt = 0; attempt < 3 && !readmeText; attempt++) {
        const res = await fetch(readmeUrl, { headers: { "User-Agent": "meet-portfolio-shots" }, signal: AbortSignal.timeout(15_000) }).catch(() => null);
        if (res && res.ok) {
          readmeText = await res.text();
          readmeBranch = branch;
        } else {
          await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
        }
      }
      if (readmeText) break;
    }
  }

  if (!readmeText) {
    const pageRes = await fetch(repoUrl, { headers: { "User-Agent": USER_AGENT_DESKTOP }, signal: AbortSignal.timeout(15_000) }).catch(() => null);
    if (pageRes && pageRes.ok) {
      const html = await pageRes.text();
      for (const m of html.matchAll(/href=["']\/([^"']+\/blob\/([^/"']+)\/((?:docs|screenshots?|images?|media)\/[^"']+\.(?:png|jpe?g|webp|svg)))["']/gi)) {
        assetUrls.push({ url: `https://raw.githubusercontent.com/${repoPath}/${m[2]}/${m[3]}`, label: project.name });
      }
      if (!assetUrls.length && html.includes("docs/demo.svg")) {
        assetUrls.push({ url: `https://raw.githubusercontent.com/${repoPath}/main/docs/demo.svg`, label: project.name });
      }
    }
  }

  if (readmeText) {
    const text = readmeText;
    const branch = readmeBranch;
    const matches = [
      ...text.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g),
      ...text.matchAll(/<img[^>]+src=["']([^"']+)["']/gi),
    ];
    for (const m of matches) {
      const ref = m[1].trim();
      if (/img\.shields\.io|vercel\.com\/button|shields\.io/i.test(ref)) continue;
      if (/^https?:\/\//i.test(ref)) {
        if (ref.toLowerCase().startsWith(`https://raw.githubusercontent.com/${repoPath.toLowerCase()}/`)) assetUrls.push({ url: ref, label: project.name });
      } else {
        const cleanRef = ref.replace(/^\.?\//, "");
        assetUrls.push({ url: `https://raw.githubusercontent.com/${repoPath}/${branch}/${cleanRef}`, label: project.name });
      }
    }
  } else {
    // Fallback to repository tree when GitHub README endpoint is transiently 404.
    for (const branch of branches) {
      const treeRes = await fetch(`https://api.github.com/repos/${repoPath}/git/trees/${branch}?recursive=1`, {
        headers: { "User-Agent": "meet-portfolio-shots" },
        signal: AbortSignal.timeout(12_000),
      }).catch(() => null);
      if (!treeRes || !treeRes.ok) continue;
      const treeJson = await treeRes.json().catch(() => null);
      const imageEntry = (treeJson?.tree ?? []).find((f) => /^(docs|screenshots?|images?|media)\/.+\.(png|jpe?g|webp|svg)$/i.test(f.path));
      if (imageEntry) {
        assetUrls.push({ url: `https://raw.githubusercontent.com/${repoPath}/${branch}/${imageEntry.path}`, label: project.name });
        break;
      }
    }
  }

  for (const media of project.media ?? []) {
    const rawCandidate = [media.sourceUrl, media.src].find((u) =>
      u?.startsWith("https://raw.githubusercontent.com/meetkapadia1710-tech/"),
    );
    if (rawCandidate && !assetUrls.some((a) => a.url === rawCandidate)) {
      assetUrls.push({ url: rawCandidate, label: media.alt || project.name, existingAlt: media.alt });
    }
  }

  if (!assetUrls.length) {
    return { skipped: true, reason: "owned repository has no usable project imagery" };
  }

  const downloadedAssets = [];
  for (let i = 0; i < assetUrls.length; i++) {
    const asset = assetUrls[i];
    let res = await fetch(asset.url, { headers: { "User-Agent": "meet-portfolio-shots" }, signal: AbortSignal.timeout(20_000) });
    if (!res.ok) {
      await new Promise((r) => setTimeout(r, 400));
      res = await fetch(asset.url, { headers: { "User-Agent": "meet-portfolio-shots" }, signal: AbortSignal.timeout(20_000) });
    }
    if (!res.ok) {
      return { ok: false, reason: `HTTP ${res.status} fetching repo asset ${asset.url}` };
    }
    let buf = Buffer.from(await res.arrayBuffer());
    if (asset.url.toLowerCase().endsWith(".svg")) {
      buf = await sharp(buf, { density: 180 }).png().toBuffer();
    }
    downloadedAssets.push({ asset, buf });
  }

  if (FORCE && existsSync(path.join(OUTPUT_ROOT, project.slug))) {
    await rm(path.join(OUTPUT_ROOT, project.slug), { recursive: true, force: true });
  }

  const captured = [];
  for (let i = 0; i < downloadedAssets.length; i++) {
    const { asset, buf } = downloadedAssets[i];
    const baseName = downloadedAssets.length > 1 ? `repo-${i + 1}` : "repo";
    const encoded = await encodeSingleWebp({
      buffer: buf,
      slug: project.slug,
      baseName,
      targetWidth: DESKTOP_TARGET_WIDTH,
    });
    captured.push({
      ok: true,
      slug: project.slug,
      label: asset.label,
      viewport: "desktop",
      sourceUrl: asset.url,
      capturedAt: new Date().toISOString(),
      existingAlt: asset.existingAlt ?? null,
      ...encoded,
    });
  }
  return { ok: true, items: captured };
}

function existingEntryMatches(existingReport, slug, expectedSourceUrls) {
  if (!existingReport?.captured?.[slug]) return false;
  const existing = existingReport.captured[slug];
  if (existing.length < expectedSourceUrls.length) return false;
  const urlsMatch = expectedSourceUrls.every((u) => existing.some((entry) => entry.sourceUrl === u));
  if (!urlsMatch) return false;
  return existing.every((entry) => Boolean(entry.src && existsSync(path.join(ROOT_DIR, "public", entry.src.slice(1)))));
}

async function main() {
  const manifest = JSON.parse(await readFile(path.join(ROOT_DIR, "content", "project-capture-status.json"), "utf8"));
  if (process.argv.includes("--report")) {
    process.stdout.write(JSON.stringify(manifest, null, 2) + "\n");
    return;
  }
  await mkdir(OUTPUT_ROOT, { recursive: true });
  await mkdir(path.dirname(REPORT_PATH), { recursive: true });

  const projects = loadProjectsFromContent();
  const previous = ONLY_ARG || !FORCE ? await loadExistingReport() : null;

  const report = ONLY_ARG && previous
    ? {
        generatedAt: new Date().toISOString(),
        force: FORCE,
        liveChecks: [...(previous.liveChecks ?? [])],
        captured: { ...(previous.captured ?? {}) },
        skipped: [...(previous.skipped ?? [])],
        rejected: [...(previous.rejected ?? [])],
      }
    : {
        generatedAt: new Date().toISOString(),
        force: FORCE,
        liveChecks: [],
        captured: {},
        skipped: [],
        rejected: [],
      };

  const browser = await chromium.launch({ headless: true });
  try {
    for (const project of projects) {
      if (ONLY_ARG && project.slug !== ONLY_ARG) continue;
      if (ONLY_ARG) {
        report.liveChecks = report.liveChecks.filter((item) => item.slug !== project.slug);
        report.skipped = report.skipped.filter((item) => item.slug !== project.slug);
        report.rejected = report.rejected.filter((item) => item.slug !== project.slug);
        delete report.captured[project.slug];
      }
      const liveTargets = project.liveLinks?.length
        ? project.liveLinks.map((l) => ({ label: l.label, url: l.url }))
        : project.liveUrl
          ? [{ label: project.name, url: project.liveUrl }]
          : [];

      if (liveTargets.length) {
        const targetUrls = liveTargets.map((t) => t.url);
        const knownGates = manifest.liveChecks.filter((entry) =>
          entry.slug === project.slug && targetUrls.includes(entry.url) && entry.outcome !== "captured",
        );
        if (!FORCE && knownGates.length === targetUrls.length) {
          for (const entry of knownGates) {
            console.log(`[${entry.outcome}] ${entry.slug}: ${entry.reason}`);
            report.liveChecks.push(entry);
            report.skipped.push({ slug: entry.slug, url: entry.url, reason: entry.reason });
            const existing = (project.media ?? []).filter((media) => entry.screenshots.includes(media.src));
            if (existing.length) (report.captured[entry.slug] ??= []).push(...existing);
          }
          continue;
        }
        if (!FORCE && existingEntryMatches(previous, project.slug, targetUrls)) {
          console.log(`[skip-unchanged] ${project.slug} (${targetUrls.length} live URLs)`);
          report.captured[project.slug] = previous.captured[project.slug];
          const prevSkipped = (previous?.skipped ?? []).filter((s) => s.slug === project.slug);
          report.skipped.push(...prevSkipped);
          const prevLive = (previous?.liveChecks ?? []).filter((l) => l.slug === project.slug);
          if (prevLive.length) {
            report.liveChecks.push(...prevLive);
          } else {
            for (const target of liveTargets) {
              report.liveChecks.push({ slug: project.slug, label: target.label, url: target.url, outcome: "captured" });
            }
          }
          continue;
        }

        const existingMedia = project.media?.find(
          (m) => m.kind === "image" && m.src.startsWith("/") && existsSync(path.join(ROOT_DIR, "public", m.src.slice(1))),
        );
        const existingFallbackBuffer = existingMedia
          ? await readFile(path.join(ROOT_DIR, "public", existingMedia.src.slice(1)))
          : null;

        if (FORCE && existsSync(path.join(OUTPUT_ROOT, project.slug))) {
          await rm(path.join(OUTPUT_ROOT, project.slug), { recursive: true, force: true });
        }

        const slugItems = [];
        for (const target of liveTargets) {
          const http = await checkHttpStatus(target.url);
          if (!http.ok) {
            const msg = `HTTP ${http.status} (${http.error || "non-200"}) for ${target.url}`;
            console.error(`[rejected] ${project.slug}: ${msg}`);
            report.rejected.push({ slug: project.slug, url: target.url, reason: msg });
            report.liveChecks.push({ slug: project.slug, label: target.label, url: target.url, outcome: "rejected", reason: msg });
            continue;
          }
          console.log(`[capturing] ${project.slug} (${target.label}) -> ${target.url}`);
          const res = await captureLiveUrl(browser, { slug: project.slug, label: target.label, url: target.url });
          if (!res.ok) {
            if (existingMedia && existingFallbackBuffer && /lock gate|near-uniform/i.test(res.reason)) {
              console.log(`[fallback-existing] ${project.slug}: ${res.reason}; re-encoding existing ${existingMedia.src}`);
              const encoded = await encodeSingleWebp({
                buffer: existingFallbackBuffer,
                slug: project.slug,
                baseName: `${slugKey(project.name)}-desktop`,
                targetWidth: DESKTOP_TARGET_WIDTH,
              });
              slugItems.push({
                ok: true,
                slug: project.slug,
                label: project.name,
                viewport: "desktop",
                sourceUrl: target.url,
                fallbackAsset: existingMedia.src,
                capturedAt: new Date().toISOString(),
                cookieCssHidden: false,
                note: `Live URL skipped after gate check (${res.reason}); preserved existing repository desktop screenshot.`,
                ...encoded,
              });
              const reason = `${res.reason} — preserved existing ${existingMedia.src}`;
              report.skipped.push({ slug: project.slug, url: target.url, reason });
              report.liveChecks.push({ slug: project.slug, label: target.label, url: target.url, outcome: "fallback-existing", reason });
              continue;
            }
            if (/login\/lock gate|captcha gate/i.test(res.reason)) {
              console.warn(`[skipped-gate] ${project.slug}: ${res.reason}`);
              report.skipped.push({ slug: project.slug, url: target.url, reason: res.reason });
              report.liveChecks.push({ slug: project.slug, label: target.label, url: target.url, outcome: "skipped-gate", reason: res.reason });
              const accepted = manifest.liveChecks.some((entry) => entry.slug === project.slug && entry.url === target.url && entry.outcome !== "captured");
              if (!accepted) report.rejected.push({ slug: project.slug, url: target.url, reason: res.reason });
              continue;
            }
            console.error(`[rejected] ${project.slug}: ${res.reason}`);
            report.rejected.push({ slug: project.slug, url: target.url, viewport: res.viewport, reason: res.reason });
            report.liveChecks.push({ slug: project.slug, label: target.label, url: target.url, outcome: "rejected", reason: res.reason });
            continue;
          }
          slugItems.push(...res.items);
          report.liveChecks.push({ slug: project.slug, label: target.label, url: target.url, outcome: "captured" });
        }
        if (slugItems.length) {
          report.captured[project.slug] = slugItems;
        }
      } else {
        const existingSaved = !FORCE && previous?.captured?.[project.slug];
        if (existingSaved && existingEntryMatches(previous, project.slug, existingSaved.map((i) => i.sourceUrl))) {
          console.log(`[skip-unchanged] ${project.slug} (repo media)`);
          report.captured[project.slug] = existingSaved;
          continue;
        }
        const res = await fetchRepoReadmeAndAssets(project);
        if (res.skipped) {
          console.log(`[skipped] ${project.slug}: ${res.reason}`);
          report.skipped.push({ slug: project.slug, reason: res.reason });
          continue;
        }
        if (!res.ok) {
          console.error(`[rejected] ${project.slug}: ${res.reason}`);
          report.rejected.push({ slug: project.slug, reason: res.reason });
          continue;
        }
        console.log(`[captured-repo] ${project.slug} (${res.items.length} asset(s))`);
        report.captured[project.slug] = res.items;
      }
    }
  } finally {
    await browser.close();
  }

  await writeFile(REPORT_PATH, JSON.stringify(report, null, 2));
  console.log(`\nReport written to ${path.relative(ROOT_DIR, REPORT_PATH)}`);
  console.log(`Captured projects: ${Object.keys(report.captured).length}, Skipped: ${report.skipped.length}, Rejected: ${report.rejected.length}`);

  if (report.rejected.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
