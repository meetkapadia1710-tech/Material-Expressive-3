import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { HomePage } from "../components/home/home-page";
import { homeCopy, profile } from "../content/profile";
import { getFeaturedProjects } from "../content/projects";
import { skillCategories, skills } from "../content/skills";
import { getHomeStats } from "../lib/home-stats";
import { toolRows } from "../lib/tool-rows";
import { buildLeetCodeStats } from "../lib/leetcode";
import { projectColumns } from "../lib/project-grid";
import { POSTER_FORMS } from "../lib/home-forms";
import { shapeOutline, shapesInTurn } from "../lib/shapes/material-shapes";
import { cssOutline, shapeOutlines } from "../lib/shapes/rounded-polygons";
import { colorRules, colorsIn, contrast, palettes } from "./palettes";

const leetCodeStats = buildLeetCodeStats({ username: "sample", easy: 3, medium: 2, hard: 1, recent: [], fetchedAt: "2026-11-11T10:00:00.000Z", source: "live" });
const html = renderToStaticMarkup(<HomePage leetCodeStats={leetCodeStats} contributions={1234} />);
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

const widgets = (page: string) => [...page.slice(page.indexOf('<ul class="widgets')).split("</ul>")[0].matchAll(/<li class="widget.*?<\/li>/g)].map(([widget]) => widget);
const words = (part: string) => part.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
const plain = (text: string) => renderToStaticMarkup(<>{text}</>);

test("key numbers come from the data, and what has no data is left out", () => {
  const projects = getFeaturedProjects();
  const { education } = profile;
  const all = getHomeStats({ projects, leetCodeStats, contributions: 1234, education });
  assert.equal(all.cgpa?.value, String(education.cgpa));
  assert.equal(all.leetcode?.value, "6");
  assert.deepEqual(all.leetcode?.levels, [["Easy", 3], ["Medium", 2], ["Hard", 1]]);
  assert.equal(all.github?.value, "1,234");
  assert.equal(all.projects?.value, String(projects.length));
  const none = getHomeStats({ projects: [], leetCodeStats: null, contributions: null, education: { ...education, cgpa: null } });
  assert.deepEqual(none, { cgpa: null, leetcode: null, github: null, projects: null });
  assert.equal(widgets(html).length, 6);
  assert.equal(widgets(renderToStaticMarkup(<HomePage />)).length, 4, "without numbers from LeetCode and GitHub");
});

test("every widget but the clock is one link, and its name begins with what can be seen", () => {
  const [clock, ...others] = widgets(html);
  assert.equal(actions(clock), 0);
  assert.equal(clock.match(/<time/g)?.length, 1);
  assert.ok(words(clock).includes(profile.availability.regionLabel) && words(clock).includes(profile.availability.timeZoneOffset));
  assert.deepEqual(others.map((widget) => widget.match(/<a [^>]*href="([^"]*)"/)?.[1]), ["/about#about-education", homeCopy.contactCta.href, "/achievements#achievement-coding", "/achievements#achievement-github", "/projects"]);
  for (const widget of others) assert.equal(actions(widget), 1);
  const [grade, open, solved, commits, projects] = others.map(words);
  assert.ok(grade.startsWith(`${profile.education.cgpa} CGPA`) && grade.includes(profile.education.institution));
  assert.ok(open.startsWith(plain(profile.availability.statusLabel)) && open.includes(plain(profile.availability.responseCommitment!)));
  assert.equal(solved, "6 LeetCode problems 3 Easy 2 Medium 1 Hard");
  assert.equal(commits, "1,234 contributions in the last year, on GitHub");
  assert.ok(projects.startsWith(`${getFeaturedProjects().length} projects, `));
});

test("the wave has one piece for each level, as long as its share", () => {
  const lengths = [...html.matchAll(/--from:(-?[\d.]+);--length:([\d.]+)/g)].map(([, from, length]) => [Number(from), Number(length)]);
  assert.equal(lengths.length, 3);
  const [easy, medium, hard] = lengths;
  assert.ok(Math.abs(easy[1] / hard[1] - 3) < 1e-6 && Math.abs(medium[1] / hard[1] - 2) < 1e-6);
  assert.ok(Math.abs(hard[1] - hard[0] - 100) < 1e-6, "it ends with the wave");
});

test("the poster has one main action and two small ones, each with a name", () => {
  const hero = section("hero");
  assert.equal(hero.match(/<h1\b/g)?.length, 1);
  assert.equal(hero.match(/button-primary button--medium/g)?.length, 1);
  assert.equal(actions(hero), 4, "three links, and the button that stops the form");
  for (const { label } of [homeCopy.resumeCta, homeCopy.contactCta]) assert.match(hero, new RegExp(`<a [^>]*aria-label="${label}[^>]*data-tooltip="${label}"`));
  assert.ok(hero.includes(`aria-label="${homeCopy.illustration.stopLabel}"`));
  assert.ok(hero.endsWith('<span data-whole-end="true" hidden=""></span>'), "it shows as soon as all of it is here, not before");
  const labels = html.slice(html.indexOf('class="hero-labels"')).split("</ul>")[0];
  assert.equal(labels.match(/<li/g)?.length, profile.heroLabels.length);
  assert.equal(actions(labels), 0);
});

test("the name is read once, though it lies on the poster and in the form, and the words lie on the form", () => {
  const hero = section("hero");
  const name = `${profile.displayName}.`;
  assert.equal(words(hero).split(name).length - 1, 1);
  const frame = hero.slice(hero.indexOf('class="hero-art-frame"'));
  const [form, message] = [frame.slice(0, frame.indexOf("<p ")), frame.slice(frame.indexOf("<p "))];
  assert.match(form, new RegExp(`<span class="poster-form" data-lean-part="true" aria-hidden="true" data-form="${POSTER_FORMS[0]}" [^>]*><span class="poster-still"><span class="poster-copy" data-lean-hold="true" data-name="${name}"></span></span></span>$`));
  assert.ok(message.startsWith(`<p class="art-message">${homeCopy.illustration.center}<br/><em>${homeCopy.illustration.emphasis}</em></p>`));
});

test("the forms of the poster turn around one point, stay in their square, and keep clear of the words", () => {
  const { center, points } = shapeOutline(POSTER_FORMS[0]);
  const away = ([x, y]: readonly number[]) => Math.hypot(x - center[0], y - center[1]);
  const reach = Math.max(...points.map(away));
  const all = shapesInTurn(POSTER_FORMS).map((polygon) => [...polygon.matchAll(/(-?[\d.]+)% (-?[\d.]+)%/g)].map(([, x, y]) => [Number(x), Number(y)]));
  assert.equal(all.length, POSTER_FORMS.length);
  for (const [index, form] of all.entries()) {
    assert.equal(form.length, all[0].length, "the browser can turn any of them into the next one");
    // A hundredth more or less is how the numbers are written.
    assert.ok(form.flat().every((value) => value > -0.02 && value < 100.02), `${POSTER_FORMS[index]} would be cut off`);
    assert.ok(form.every((point) => away(point) < reach + 0.02), `${POSTER_FORMS[index]} reaches too far`);
  }
});

test("the first screen never rises in, the widgets do, and their numbers are plain text from the start", () => {
  assert.ok(!section("hero").includes("data-reveal"));
  assert.ok(!html.slice(html.indexOf('class="home-intro'), html.indexOf('<ul class="widgets')).includes("data-reveal"));
  for (const widget of widgets(html)) assert.ok(widget.slice(0, widget.indexOf(">")).includes("data-reveal"));
  const values = [...html.matchAll(/<strong class="widget-number">(.*?)<\/strong>/g)].map(([, value]) => value);
  assert.deepEqual(values, [String(profile.education.cgpa), "6", "1,234"]);
});

test("all words and shapes on the poster and the widgets can be seen in every palette", () => {
  // Words need 4.5, large letters and shapes 3.
  const pairs = {
    "styles/poster.css": [["--on-poster", "--poster", 4.5], ["--poster-name", "--poster", 3], ["--poster", "--poster-form", 3], ["--on-poster-form", "--poster-form", 4.5], ["--on-poster-name", "--poster-name", 4.5]],
    "styles/widgets.css": [["--on-clock", "--clock", 4.5], ["--clock-hand", "--clock", 3], ["--on-clock-pill", "--clock-pill", 4.5], ["--on-open", "--open", 4.5], ["--mail", "--open", 3], ["--on-mail", "--mail", 3], ["--on-grade", "--grade", 4.5],
      ["--on-solved", "--solved", 4.5], ["--easy", "--solved", 3], ["--medium", "--solved", 3], ["--hard", "--solved", 3], ["--on-commits", "--commits", 4.5]],
  } as const;
  for (const [file, list] of Object.entries(pairs)) for (const look of palettes) {
    const colors = colorsIn(colorRules(file), look);
    for (const [front, back, least] of list) assert.ok(contrast(colors[front], colors[back]) >= least - 0.05, `${front} on ${back}, ${look.theme} ${look.palette}: ${colors[front]} ${colors[back]}`);
  }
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
  assert.ok(carousel.includes(`>${homeCopy.projects.allLabel}</a>`));
});

test("the tools offer one way on and a way to stop them, and are there in words", () => {
  const tools = section("skills-section");
  assert.equal(actions(tools), 2);
  assert.ok(tools.includes(`aria-label="${homeCopy.skills.stopLabel}"`) && tools.includes('href="/skills"'));
  const names = toolRows(skillCategories).flat().map(({ name }) => name);
  assert.deepEqual([...names].sort(), skillCategories.flatMap(({ items }) => items).filter(({ practice }) => practice === "hands-on").map(({ name }) => name.replace(" integration", "")).sort());
  // Each row twice, and nobody hears it twice.
  assert.equal(tools.match(/class="tool"/g)?.length, names.length * 2);
  assert.match(tools, /<div class="tools-rows" aria-hidden="true">/);
  for (const group of skills) assert.ok(tools.includes(`<dt>${group.name}</dt>`), group.name);
});

test("every name in the rows can be read in every palette, and no outline is on the page twice", () => {
  const rules = [...colorRules("styles/tiles.css").filter(({ selector }) => selector.includes('data-tile="primary"')), ...colorRules("styles/home.css")];
  for (const look of palettes) {
    const colors = colorsIn(rules, look);
    // Letters as large as these need 3.
    for (const name of ["--tool-1", "--tool-2", "--tool-3", "--tool-4"]) assert.ok(contrast(colors[name], colors["--tile"]) >= 3, `${name}, ${look.theme} ${look.palette}: ${colors[name]} ${colors["--tile"]}`);
  }
  const ids = [...html.matchAll(/<clipPath id="([\w-]+)"/g)].map(([, id]) => id);
  assert.equal(new Set(ids).size, ids.length);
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
