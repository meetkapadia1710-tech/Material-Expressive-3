import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { AvailabilityCard } from "../components/home/availability-card";
import { HomePage } from "../components/home/home-page";
import { homeCopy, profile } from "../content/profile";
import { getFeaturedProjects } from "../content/projects";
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

test("skills and contact each offer a single action", () => {
  assert.equal(actions(section("skills-section")), 1);
  assert.equal(actions(section("contact-section")), 1);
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
    assert.ok(resting.every((value, index) => Math.abs(value - drawn[index]) <= 0.006), name);
  }
});
