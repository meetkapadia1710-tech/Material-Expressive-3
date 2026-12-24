import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { AvailabilityCard } from "../components/home/availability-card";
import { HomePage } from "../components/home/home-page";
import { homeCopy, profile } from "../content/profile";
import { getFeaturedProjects, getPublicProjects } from "../content/projects";
import { getHomeStats } from "../lib/home-stats";
import { buildLeetCodeStats } from "../lib/leetcode";
import { projectColumns } from "../lib/project-grid";
import { cssOutline, shapeOutlines } from "../lib/shapes/rounded-polygons";

const leetCodeStats = buildLeetCodeStats({ username: "sample", easy: 3, medium: 2, hard: 1, recent: [], fetchedAt: "2026-11-11T10:00:00.000Z", source: "live" });
const html = renderToStaticMarkup(<HomePage leetCodeStats={leetCodeStats} />);
const section = (name: string) => {
  const start = html.search(new RegExp(`<section[^>]*class="${name}`));
  assert.ok(start >= 0, name);
  return html.slice(start, html.indexOf("</section>", start));
};
const actions = (part: string) => part.match(/<(?:a|button)\b/g)?.length ?? 0;

test("the project grid starts wide and never leaves a card alone in a row", () => {
  assert.deepEqual(projectColumns(0), []);
  assert.deepEqual(projectColumns(1), [1]);
  assert.deepEqual(projectColumns(2), [1, 1]);
  assert.deepEqual(projectColumns(8), [1, 2, 2, 3, 3, 3, 2, 2]);
  for (let count = 1; count <= 20; count += 1) {
    const columns = projectColumns(count);
    assert.equal(columns.length, count);
    assert.equal(columns[0], 1);
    let filled = 0;
    for (const perRow of columns) {
      filled += 6 / perRow;
      assert.ok(filled <= 6, `${count} cards overflow a row`);
      filled %= 6;
    }
    assert.equal(filled, 0, `${count} cards leave a gap`);
  }
});

test("key numbers come from the data, and missing data leaves the tile out", () => {
  const projects = getFeaturedProjects();
  const { education } = profile;
  const all = getHomeStats({ projects, leetCodeStats, education });
  assert.deepEqual(all.map(({ id }) => id), ["leetcode", "projects", "cgpa"]);
  assert.equal(all[0].value, "6");
  assert.equal(all[0].detail, "3 Easy · 2 Med · 1 Hard");
  assert.equal(all[1].value, String(projects.length));
  assert.equal(all[2].value, String(education.cgpa));
  assert.deepEqual(getHomeStats({ projects: [], leetCodeStats: null, education: { ...education, cgpa: null } }), []);
  assert.ok(getHomeStats({ projects, leetCodeStats: null, education }).every(({ id }) => id !== "leetcode"));
  assert.equal(html.match(/class="stat-tile /g)?.length, 3);
});

test("the availability card has one status, one time and one line, all from content", () => {
  const card = renderToStaticMarkup(<AvailabilityCard />);
  assert.equal(card.match(/<p /g)?.length, 3);
  assert.equal(card.match(/<time/g)?.length, 1);
  for (const text of [profile.availability.statusLabel, profile.availability.responseCommitment, profile.availability.regionLabel]) {
    if (text) assert.ok(card.includes(renderToStaticMarkup(<>{text}</>)), text);
  }
  assert.equal(actions(card), 0);
});

test("the hero has one main action, two secondary ones, and labels that are not controls", () => {
  const hero = section("hero ");
  assert.equal(hero.match(/button--large/g)?.length, 1);
  assert.equal(hero.match(/button-secondary button--medium/g)?.length, 2);
  assert.equal(hero.match(/m3-icon-button--medium/g)?.length, 2);
  const labels = hero.slice(hero.indexOf('class="hero-labels"'), hero.indexOf("</ul>"));
  assert.equal(labels.match(/<li /g)?.length, profile.heroLabels.length);
  assert.equal(actions(labels), 0);
  assert.ok(hero.includes(`aria-label="${homeCopy.illustration.center} ${homeCopy.illustration.emphasis} Change the shape"`));
});

test("the hero words lie on the shape, not in it, so they stay when it turns and leans", () => {
  const box = html.slice(html.indexOf('<div class="hero-art" data-lean="true">'), html.indexOf('class="hero-actions"'));
  const [shape, words] = [box.slice(0, box.indexOf("</button>")), box.slice(box.indexOf("</button>"))];
  assert.match(shape, /class="shape-morph shape-morph-button shape-morph-scroll bloom"/);
  assert.ok(!shape.slice(shape.indexOf(">", shape.indexOf("<button")) + 1).trim(), "nothing in the shape");
  assert.match(words, /^<\/button><span class="art-message" aria-hidden="true" data-lean-still="true">/);
});

test("the first screen never rises in, and the numbers are plain text from the start", () => {
  assert.ok(!section("hero ").includes("data-reveal"));
  const tiles = section("stat-section");
  assert.equal(tiles.match(/data-reveal/g)?.length, 3);
  const values = [...tiles.matchAll(/<dd class="stat-value">(.*?)<\/dd>/g)].map(([, value]) => value.replace(/<span[^>]*aria-hidden="true"[^>]*><\/span>/, ""));
  assert.deepEqual(values, getHomeStats({ projects: getFeaturedProjects(), leetCodeStats, education: profile.education }).map(({ value }) => value));
});

test("every project card has one light for the mouse, and nothing in it", () => {
  assert.equal(html.match(/<span data-light="true"><\/span><\/div><\/article>/g)?.length, getFeaturedProjects().length);
  assert.equal(html.match(/data-light/g)?.length, getFeaturedProjects().length);
});

test("the carousel lists every selected project with one link, the first one in front", () => {
  const carousel = section("projects-section");
  const list = carousel.slice(carousel.indexOf("<ul"), carousel.indexOf("</ul>"));
  const names = getFeaturedProjects().map(({ name }) => renderToStaticMarkup(<>{name}</>));
  assert.deepEqual([...list.matchAll(/<h3><a [^>]*><span [^>]*>(.*?)<\/span><\/a><\/h3>/g)].map(([, name]) => name), names);
  assert.equal(actions(list), names.length);
  assert.deepEqual([...list.matchAll(/<li [^>]*>/g)].map(([item]) => item.includes("data-front")), names.map((_, index) => index === 0));
  assert.ok(list.includes(`aria-label="${homeCopy.projects.listLabel}"`));
  // At the start there is only one way to go.
  const buttons = [...carousel.slice(carousel.indexOf("</ul>")).matchAll(/<button [^>]*>/g)].map(([button]) => button);
  assert.deepEqual(buttons.map((button) => [button.includes('aria-disabled="true"'), button.includes("m3-icon-button--filled")]), [[true, false], [false, true]]);
  assert.ok(carousel.includes(`>${homeCopy.projects.allLabel(getPublicProjects().length)}</a>`));
});

test("skills and contact each offer a single action", () => {
  assert.equal(actions(section("skills-section")), 1);
  assert.equal(actions(section("contact-section")), 1);
});

test("every outline in CSS has 32 points and starts at the top, so one grows straight into the other", () => {
  const css = readFileSync("styles/shapes.css", "utf8");
  const outlines = [...css.matchAll(/--shape-polygon-([a-z-]+): polygon\(([^)]*)\)/g)];
  assert.equal(outlines.length, 7);
  for (const [, name, points] of outlines) {
    const [first, ...rest] = points.split(",");
    assert.equal(rest.length, 31, name);
    assert.match(first, /^50\.00% [01]\.\d\d%$/, name);
  }
});

test("the resting curves in CSS are the ones the script draws", () => {
  const css = readFileSync("styles/shapes.css", "utf8");
  const numbers = (text: string) => text.match(/-?[\d.]+(?=%)/g)!.map(Number);
  for (const name of ["cookie", "clover"] as const) {
    const curve = css.match(new RegExp(`--shape-curve-${name}: (shape\\([^;]*\\));`));
    assert.ok(curve, name);
    const drawn = numbers(cssOutline(shapeOutlines[name]));
    const resting = numbers(curve[1]);
    assert.equal(resting.length, drawn.length, name);
    assert.ok(resting.every((value, index) => Math.abs(value - drawn[index]) <= 0.011), `${name}: both are rounded to a hundredth`);
  }
});
