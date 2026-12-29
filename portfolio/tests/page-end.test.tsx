import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";
import ProjectsPage from "../app/projects/page";
import { AboutPage } from "../components/about/about-page";
import { AchievementsPage } from "../components/achievements/achievements-page";
import { ContactPage } from "../components/contact/contact-page";
import { HomePage } from "../components/home/home-page";
import { ResumePage } from "../components/resume/resume-page";
import { pageEnds, SiteFooter } from "../components/site-footer";
import { SkillsPage } from "../components/skills/skills-page";
import { links } from "../content/links";
import { profile, siteCopy } from "../content/profile";
import { openedBetween } from "../lib/shared-project";

const footerOn = (path: string) => renderToStaticMarkup(<PathnameContext.Provider value={path}><SiteFooter /></PathnameContext.Provider>).replace(/<!--.*?-->/g, "");
const pages: Record<string, ReactNode> = { "/": <HomePage />, "/projects": <ProjectsPage />, "/about": <AboutPage />, "/skills": <SkillsPage />, "/achievements": <AchievementsPage />, "/resume": <ResumePage /> };

test("a page ends in color, with one large way to say hello", () => {
  assert.deepEqual(Object.keys(pageEnds), Object.keys(pages));
  for (const [path, { colors, form, change }] of Object.entries(pageEnds)) {
    const html = footerOn(path);
    assert.match(html, /^<footer class="site-footer" data-later="">/, path);
    assert.ok(html.includes(`data-stage="${colors}"`), path);
    assert.ok(html.includes(`<h2>${siteCopy.end.title}</h2>`), path);
    assert.match(html, new RegExp(`<a [^>]*href="/contact"[^>]*>.*data-form="${form}" data-change="${change}".*${siteCopy.end.action}`), path);
    for (const href of [links.github.href, links.linkedin.href]) assert.ok(html.includes(`href="${href}" target="_blank" rel="noopener noreferrer"`), path);
    assert.match(html, /<button type="button"[^>]*>.*Copy email<\/span><\/button>/, path);
    assert.ok(html.includes(profile.name) && html.includes(siteCopy.footerNote), path);
    // The form stands on an outline that its page has, and has once.
    assert.equal(renderToStaticMarkup(pages[path]).match(new RegExp(`<clipPath id="form-${form}"`, "g"))?.length, 1, path);
  }
  assert.ok(footerOn("/").includes(profile.internshipTarget));
});

test("a page that ends in another way, or that the end leads to, has a quiet footer", () => {
  for (const path of ["/contact", "/projects/repograde", "/nowhere"]) {
    const html = footerOn(path);
    assert.match(html, /^<footer class="site-footer" data-later="phone"><div class="footer-quiet">/, path);
    assert.ok(html.includes(`href="${links.email.href}"`) && !html.includes("data-stage"), path);
  }
});

test("Contact opens from the end of a page and closes into it", () => {
  assert.equal(openedBetween("/about", "/contact"), "contact");
  assert.equal(openedBetween("/contact", "/"), "contact");
  assert.equal(openedBetween("/projects", "/projects/hindsight"), "hindsight");
  assert.equal(openedBetween("/about", "/skills"), null);
  const parts = (html: string) => Array.from(html.matchAll(/data-project="contact" data-part="(\w+)"/g), ([, part]) => part);
  assert.deepEqual(parts(footerOn("/about")), ["panel", "shape"]);
  assert.deepEqual(parts(renderToStaticMarkup(<ContactPage />)), ["panel", "shape"]);
  assert.deepEqual(parts(footerOn("/contact")), []);
});
