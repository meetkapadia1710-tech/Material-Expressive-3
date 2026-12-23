import "./css-modules";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import React from "react";
import sharp from "sharp";
import { renderToStaticMarkup } from "react-dom/server";
import { HomePage } from "../components/home/home-page";
import { AchievementsPage } from "../components/achievements/achievements-page";
import { ProjectDetail } from "../components/projects/project-detail";
import { academicHonorsAndLeadership, certifications, hackathons } from "../content/achievements";
import { contactCopy } from "../content/contact";
import { links } from "../content/links";
import captureStatus from "../content/project-capture-status.json";
import { profile } from "../content/profile";
import { getCurrentlyBuildingProject, getFeaturedProjects, getProjectBySlug, getPublicProjects } from "../content/projects";
import { skillCategories, learningRoadmapCopy } from "../content/skills";
import { getPrimaryDesktopMedia, getProjectLiveLinks } from "../lib/project-media";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const CARD_MAX_BYTES = 60 * 1024;
const HOME_MEDIA_BUDGET = 300 * 1024;
const CATALOG_MEDIA_BUDGET = 400 * 1024;

function resolvePublicFile(assetPath: string): string {
  return path.join(PUBLIC_DIR, assetPath.replace(/^\/+/, ""));
}

test("project media have responsive AVIF and WebP assets within the byte budgets", async () => {
  const seenSources = new Map<string, string>();
  const seenHashes = new Map<string, string>();
  const publicProjects = getPublicProjects();

  for (const project of publicProjects) {
    for (const item of project.media ?? []) {
      assert.ok(item.alt.trim().length > 10, `${project.slug} missing descriptive alt`);
      assert.ok((item.width ?? 0) > 0 && (item.height ?? 0) > 0, `${project.slug} missing explicit dimensions`);
      assert.ok(item.sourceUrl, `${project.slug} media missing sourceUrl`);

      const ownerSlug = seenSources.get(item.src);
      assert.ok(!ownerSlug || ownerSlug === project.slug, `Duplicate media asset ${item.src} across ${ownerSlug} and ${project.slug}`);
      seenSources.set(item.src, project.slug);

      if (item.src.startsWith("/projects/")) {
        const fullPath = resolvePublicFile(item.src);
        assert.ok(existsSync(fullPath), `Missing file on disk: ${fullPath}`);
        assert.ok(statSync(fullPath).size <= CARD_MAX_BYTES, `${item.src} exceeds 60 KB ceiling`);
        const hash = createHash("sha256").update(readFileSync(fullPath)).digest("hex");
        const originalOwner = seenHashes.get(hash);
        assert.ok(!originalOwner || originalOwner === project.slug, `${item.src} duplicates ${originalOwner}`);
        seenHashes.set(hash, project.slug);
        const widths = item.viewport === "mobile" ? [390, 780] : [480, 960, 1440];
        for (const width of widths) {
          for (const format of ["avif", "webp"]) {
            const variant = `${fullPath.slice(0, -5)}-${width}w.${format}`;
            const metadata = await sharp(variant).metadata();
            assert.equal(metadata.width, width, variant);
            assert.equal(Boolean(metadata.exif || metadata.icc || metadata.iptc || metadata.xmp), false, variant);
            assert.ok(statSync(variant).size <= (width <= 480 ? 60_000 : 220_000), variant);
          }
        }
      }
    }
  }

  assert.equal(existsSync(resolvePublicFile("/meetos-desktop.webp")), false, "Duplicate root /meetos-desktop.webp should be removed");

  const homeCardsBytes = getFeaturedProjects()
    .slice(0, 5)
    .reduce((sum, project) => {
      const media = getPrimaryDesktopMedia(project);
      if (!media) return sum;
      return media.src.startsWith("/") ? sum + statSync(resolvePublicFile(media.src)).size : sum;
    }, 0);

  const catalogCardsBytes = publicProjects.reduce((sum, project) => {
    const media = getPrimaryDesktopMedia(project);
    if (!media) return sum;
    return media.src.startsWith("/") ? sum + statSync(resolvePublicFile(media.src)).size : sum;
  }, 0);

  assert.ok(homeCardsBytes > 0 && homeCardsBytes <= HOME_MEDIA_BUDGET, `Home card images total ${homeCardsBytes} B > ${HOME_MEDIA_BUDGET} B`);
  assert.ok(catalogCardsBytes > 0 && catalogCardsBytes <= CATALOG_MEDIA_BUDGET, `Catalog card images total ${catalogCardsBytes} B > ${CATALOG_MEDIA_BUDGET} B`);
});

test("capture report liveChecks stay aligned with project live URLs", () => {
  const expectedLiveUrls = getPublicProjects().flatMap((project) =>
    getProjectLiveLinks(project).map((link) => `${project.slug}:${link.url}`),
  );
  const checkedLiveUrls = captureStatus.liveChecks.map((entry) => `${entry.slug}:${entry.url}`);
  assert.deepEqual(checkedLiveUrls.toSorted(), expectedLiveUrls.toSorted());
  for (const entry of captureStatus.liveChecks) {
    const project = getProjectBySlug(entry.slug);
    const associated = (project?.media ?? []).filter((media) =>
      media.sourceUrl?.replace(/\/$/, "") === entry.url.replace(/\/$/, ""),
    );
    assert.deepEqual(entry.screenshots.toSorted(), associated.map((media) => media.src).toSorted());
    assert.equal(entry.screenshots.length > 0, entry.outcome !== "skipped-gate");
    if (entry.outcome !== "captured") assert.ok("reason" in entry && entry.reason);
    for (const src of entry.screenshots) assert.ok(existsSync(resolvePublicFile(src)), src);
  }
});

test("ProjectDetail renders responsive frames, multi-link buttons, deduplicated client labels, and accessible lightbox", () => {
  const bd = getProjectBySlug("bd-buildcon-bhumi-developers")!;
  const html = renderToStaticMarkup(<ProjectDetail project={bd} previous={null} next={null} />);
  assert.ok(html.includes('href="https://www.bdbuildcon.com/"'));
  assert.ok(html.includes('href="https://www.bhumidevelopers.co.in/"'));
  assert.ok(html.includes("Client project"));
  assert.ok(html.includes('data-view="desktop"') && html.includes('data-view="mobile"'));
  assert.ok(html.includes("<h3>BD Buildcon LLP</h3>") && html.includes("<h3>Bhumi Developers</h3>"));
  assert.ok(html.includes('aria-haspopup="dialog" aria-label="Bhumi Developers, mobile, open full-size screenshot"'));
});

test("achievement cards do not repeat a verification link", () => {
  const achievementsHtml = renderToStaticMarkup(<AchievementsPage codingStats={null} />);
  const githubOccurrences = achievementsHtml.match(/https:\/\/github\.com\/meetkapadia1710-tech\/Hindsight/gi) ?? [];
  assert.equal(githubOccurrences.length, 1, "Supermemory card should render GitHub link once without duplicate View details link");

  const nvidiaVerifyLinks = achievementsHtml.match(/https:\/\/learn\.nvidia\.com\/certificates\?id=iCYD7o4TQD2sk23TRgpwJA/gi) ?? [];
  assert.equal(nvidiaVerifyLinks.length, 1, "The NVIDIA certificate should link to its verification page once");
});

test("Part A content decisions and consistency constraints hold across rendered pages", () => {
  const supermemory = hackathons.find((item) => item.id === "supermemory");
  assert.ok(supermemory);
  assert.equal(/finalist/i.test(JSON.stringify(supermemory)), false);

  const community = academicHonorsAndLeadership.find((item) => item.id === "community-leadership");
  assert.ok(community);
  assert.equal(community.badge, "Member");
  assert.equal(/coordinator|lead/i.test(community.badge ?? ""), false);

  const oracle = certifications.find((item) => item.id === "oracle-genai");
  assert.ok(oracle);
  assert.equal(oracle.credentialId, null);
  assert.equal(oracle.url, null);
  assert.equal(oracle.documents, null);

  assert.equal(getCurrentlyBuildingProject(), null);
  const homeHtml = renderToStaticMarkup(<HomePage />);
  assert.equal(homeHtml.includes("Currently building"), false);
  assert.equal(homeHtml.includes("8+"), false);

  const goSkill = skillCategories.flatMap((c) => c.items).find((s) => s.name === "Go");
  assert.equal(goSkill?.level, "Basic to intermediate");
  const roadmapText = JSON.stringify(learningRoadmapCopy);
  assert.equal(/Core Language Mastery|Production Ready|Benchmarked against standard library/i.test(roadmapText), false);

  const achievementsHtml = renderToStaticMarkup(<AchievementsPage codingStats={null} />);
  const oracleIdx = achievementsHtml.indexOf("Oracle Cloud Infrastructure 2025 Generative AI Professional");
  const deltaIdx = achievementsHtml.indexOf("Full Stack Web Development (Delta, MERN)");
  assert.ok(oracleIdx > 0 && deltaIdx > oracleIdx);
  const oracleSection = achievementsHtml.slice(oracleIdx, deltaIdx);
  assert.equal(/Verify Credential/i.test(oracleSection), false);

  const contactCopyJson = JSON.stringify(contactCopy);
  assert.equal(contactCopyJson.includes("Verified Resume"), false);
  assert.ok(contactCopyJson.includes("Resume"));
  const contactSource = readFileSync(path.join(process.cwd(), "components", "contact", "contact-page.tsx"), "utf8");
  assert.equal(contactSource.includes("Verified Resume"), false);

  assert.equal(profile.education.cgpaScale, null);
  assert.equal(profile.location.label, "Gujarat, India");
  const resumeSource = readFileSync(path.join(process.cwd(), "components", "resume", "resume-page.tsx"), "utf8");
  assert.equal(resumeSource.includes('"/ 10.0"'), false);

  assert.equal(links.linkedin.href, "https://www.linkedin.com/in/meet-kapadia17/");
  assert.equal(links.leetcode.href, "https://leetcode.com/u/Code-Hacker_17/");
});
