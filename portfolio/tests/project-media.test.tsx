import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { HomePage } from "../components/home/home-page";
import { AchievementsPage } from "../components/achievements/achievements-page";
import { CertificateModal } from "../components/achievements/certificate-modal";
import { ProjectDetail } from "../components/projects/project-detail";
import { academicHonorsAndLeadership, certifications, hackathons } from "../content/achievements";
import { contactCopy } from "../content/contact";
import { links } from "../content/links";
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

test("all project media entries have single crisp WebP files, no cross-project duplicates, and stay within byte budgets", () => {
  const seenSources = new Map<string, string>();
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
  const reportPath = path.join(process.cwd(), "artifacts", "project-shots-report.json");
  assert.ok(existsSync(reportPath), "Missing artifacts/project-shots-report.json");
  const report = JSON.parse(readFileSync(reportPath, "utf8")) as {
    liveChecks: Array<{ slug: string; url: string; outcome: string }>;
  };

  const expectedLiveUrls = getPublicProjects().flatMap((project) =>
    getProjectLiveLinks(project).map((link) => `${project.slug}:${link.url}`),
  );
  const checkedLiveUrls = report.liveChecks.map((entry) => `${entry.slug}:${entry.url}`);
  assert.deepEqual(new Set(checkedLiveUrls), new Set(expectedLiveUrls));
});

test("ProjectDetail renders responsive frames, multi-link buttons, deduplicated client labels, and accessible lightbox", () => {
  const bd = getProjectBySlug("bd-buildcon-bhumi-developers")!;
  const html = renderToStaticMarkup(<ProjectDetail project={bd} previous={null} next={null} />);
  assert.ok(html.includes('href="https://www.bdbuildcon.com/"'));
  assert.ok(html.includes('href="https://www.bhumidevelopers.co.in/"'));
  assert.ok(html.includes("Client project"));
  assert.ok(html.includes("detail-device-browser"));
  assert.ok(html.includes("detail-device-phone"));
  assert.ok(html.includes("detail-media-group-header"));
  assert.ok(html.includes('class="detail-lightbox"'));
});

test("achievement cards and certificate modals do not render duplicate verification URLs", () => {
  const achievementsHtml = renderToStaticMarkup(<AchievementsPage codingStats={null} />);
  const githubOccurrences = achievementsHtml.match(/https:\/\/github\.com\/meetkapadia1710-tech\/Hindsight/gi) ?? [];
  assert.equal(githubOccurrences.length, 1, "Supermemory card should render GitHub link once without duplicate View details link");

  const nvidia = certifications.find((item) => item.id === "nvidia-deep-learning")!;
  const modalHtml = renderToStaticMarkup(<CertificateModal certificate={nvidia} onClose={() => {}} />);
  const nvidiaVerifyLinks = modalHtml.match(/https:\/\/learn\.nvidia\.com\/certificates\?id=iCYD7o4TQD2sk23TRgpwJA/gi) ?? [];
  assert.equal(nvidiaVerifyLinks.length, 1, "NVIDIA certificate modal should not duplicate its verification URL");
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
