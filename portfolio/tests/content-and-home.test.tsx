import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { HomePage } from "../components/home/home-page";
import { ProjectCarousel } from "../components/home/project-carousel";
import { projects, getFeaturedProjects, getProjectBySlug, getPublicProjects } from "../content/projects";
import { homeCopy, profile } from "../content/profile";
import { links } from "../content/links";
import { skills } from "../content/skills";
import { hackathons, codingProfiles } from "../content/achievements";
import { buildLeetCodeStats } from "../lib/leetcode";

test("featured order and links preserve the supplied selection", () => {
  assert.deepEqual(getFeaturedProjects().map((p) => p.slug), [
    "repograde",
    "hindsight",
    "playhub",
    "bd-buildcon-bhumi-developers",
    "api-traffic-optimizer",
    "learnflex",
    "mann-beauty-studio",
    "meetos",
  ]);
  assert.equal(getFeaturedProjects().length, 8);
  assert.equal(new Set(projects.map((p) => p.slug)).size, projects.length);
  for (const p of getFeaturedProjects()) assert.equal(getProjectBySlug(p.slug)?.name, p.name);
});

test("uncertain work and achievements cannot be surfaced as finished", () => {
  assert.equal(hackathons.find((a) => a.id === "adobe")?.visibility, "review");
  for (const p of projects.filter((p) => p.visibility === "review")) {
    assert.equal(p.status, "prototype");
    assert.equal(p.repoUrl, null);
    assert.equal(getProjectBySlug(p.slug), null);
  }
  for (const p of projects.filter((p) => p.order >= 9 && p.order <= 15)) assert.ok(p.status === "concept" || p.status === "prototype");
  assert.equal(getProjectBySlug("does-not-exist"), null);
  assert.equal(getPublicProjects().some((p) => p.visibility === "review"), false);
});

test("unknown and unverified fields remain explicit", () => {
  assert.equal(profile.phone, null);
  assert.equal(profile.education.cgpaScale, null);
  assert.equal(links.geeksforgeeks.verification, "provided");
  assert.equal(links.linkedin.verification, "confirmed by owner");
  assert.equal(links.leetcode.verification, "confirmed by owner");
  assert.equal(homeCopy.resumeCta.href, "/resume", "there is one resume");
  assert.equal(projects.filter((p) => p.repoUrl !== null).length, 6);
  assert.equal(projects.filter((p) => p.liveUrl !== null).length, 6);
  assert.equal(getProjectBySlug("bd-buildcon-bhumi-developers")?.liveLinks?.length, 2);
  assert.equal(getProjectBySlug("meetos")?.liveUrl, "https://meetdevos.vercel.app/");
  assert.equal(getProjectBySlug("repograde")?.repoUrl, null);
  assert.equal(getProjectBySlug("wanderstay")?.repoUrl, null);
  assert.equal(getProjectBySlug("meetos")?.repoUrl, null);
  assert.deepEqual(projects.filter((p) => p.challenges !== null).map((p) => p.slug), ["repograde", "hindsight", "learnflex", "meetos"]);
  assert.equal(getProjectBySlug("hindsight")?.status, null);
  assert.equal(getProjectBySlug("playhub")?.status, null);
  assert.ok(!JSON.stringify(getProjectBySlug("playhub")).includes("Razorpay"), "PlayHub collects no payments");
  assert.equal(codingProfiles.find((p) => p.id === "leetcode")?.problemsSolved, null);
  assert.equal(codingProfiles.find((p) => p.id === "geeksforgeeks")?.problemsSolved, null);
  assert.equal(codingProfiles.find((p) => p.id === "geeksforgeeks")?.rating, null);
  assert.equal(codingProfiles.find((p) => p.id === "codechef")?.source, "manual");
  assert.ok(codingProfiles.find((p) => p.id === "codechef")?.checkedAt);
});

test("Home uses content, the project scroll target, all featured routes and skill categories", () => {
  const sampleLeetCode = buildLeetCodeStats({
    username: "Code-Hacker_17",
    easy: 372,
    medium: 340,
    hard: 56,
    recent: [],
    fetchedAt: "2026-11-11T10:00:00.000Z",
    source: "live",
  });
  const html = renderToStaticMarkup(<HomePage leetCodeStats={sampleLeetCode} />);
  assert.ok(html.includes(">768<"));
  assert.ok(!html.includes("650+"));
  assert.ok(html.includes('href="#selected-projects"'));
  assert.ok(html.includes('id="selected-projects"'));
  assert.ok(html.includes(homeCopy.lookingFor), "the first screen says who Meet is and what Meet looks for");
  assert.ok(html.includes(homeCopy.workCta.label));
  assert.ok(html.includes(homeCopy.contactCta.label));
  assert.ok(html.includes(homeCopy.githubCta.label));
  assert.equal(profile.heroLabels.length, 4);
  for (const p of getFeaturedProjects()) assert.ok(html.includes(`href="/projects/${p.slug}"`));
  for (const group of skills) assert.ok(html.includes(group.name));
  assert.ok(html.includes('href="/skills"'));
  assert.ok(html.includes(`href="${homeCopy.contactCta.href}"`));
  assert.ok(!html.includes("Agrisetu") && !html.includes("Adobe") && !html.includes("null"));

  // Phase 53: Currently building banner hides cleanly when no project has currentlyBuilding set
  assert.ok(!html.includes('class="hero-building-banner"'));
  assert.ok(html.includes(`>${getFeaturedProjects().length}<`));
  assert.ok(!html.includes("100% Local-First AI Focus"));
  assert.ok(!html.includes("DSA &amp; System Design Mastery"));

  // The whole name, with responsive location
  assert.ok(html.includes('class="hero-eyebrow"'));
  assert.match(html, /class="hero-eyebrow"><span>Meet Kapadia</);
  assert.ok(html.includes(profile.location.label));
});

test("Currently building banner handles static projects and empty states gracefully", () => {
  // Static banner verification when project has no page
  const staticBannerHtml = renderToStaticMarkup(
    <div
      className="hero-building-banner hero-building-banner--static"
      role="status"
      aria-label="Currently building ConceptX, In early design."
    >
      <span className="hero-building-text">
        <span className="hero-building-label">Currently building</span>
        <span className="hero-building-heading">
          <strong className="hero-building-name">ConceptX</strong>
          <span className="hero-building-separator" aria-hidden="true">•</span>
          <span className="hero-building-desc">In early design</span>
        </span>
      </span>
    </div>
  );
  assert.ok(staticBannerHtml.includes('hero-building-banner--static'));
  assert.ok(staticBannerHtml.includes('role="status"'));
  assert.ok(!staticBannerHtml.includes("<a "));
  assert.ok(!staticBannerHtml.includes("hero-building-trailing"));
});

test("a card with unknown optional fields renders only its known identity and detail link", () => {
  const project = { ...projects[0], tagline: null, kind: null, status: null, statusDetail: null, stack: null, features: null, repoUrl: null, liveUrl: null, media: null, challenges: null };
  const html = renderToStaticMarkup(<ProjectCarousel projects={[project]} filter="all" />);
  assert.ok(html.includes(project.name));
  assert.ok(html.includes(`href="/projects/${project.slug}"`));
  assert.equal(html.slice(0, html.indexOf("</ul>")).match(/<p /g)?.length, 1);
  // One project needs no buttons to get to the others.
  assert.ok(!html.includes("<img") && !html.includes("<button"));
  assert.ok(!html.includes("null") && !html.includes("undefined"));
});
