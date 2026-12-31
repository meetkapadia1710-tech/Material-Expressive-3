import assert from "node:assert/strict";
import test from "node:test";
import { tileColumns } from "../lib/idea-looks";
import { renderToStaticMarkup } from "react-dom/server";
import "./css-modules";
import Page from "../app/projects/page";
import { getFeaturedProjects, hasProjectDetails, projectCatalogCopy, projects } from "../content/projects";
import { projectIcon, projectShape, statusIcons } from "../lib/project-identity";

const html = renderToStaticMarkup(<Page />);
const group = (id: string) => html.split(`id="projects-${id}"`)[1].split(/id="projects-(?:featured|more|explorations)"/)[0];
const cards = (part: string) => part.match(/<article[\s\S]*?<\/article>/g) ?? [];

test("the first featured project is the one hero card", () => {
  const featured = cards(group("featured"));
  assert.equal(featured.length, 8);
  getFeaturedProjects().forEach(({ slug }, index) => assert.ok(featured[index].includes(`href="/projects/${slug}"`), slug));
  assert.match(featured[0], /href="\/projects\/repograde"/);
  assert.match(featured[0], /class="project-card [^"]*hero/);
  assert.match(featured[0], /fetchPriority="high"/i);
  assert.equal(featured.slice(1).filter((card) => /class="project-card [^"]*hero/.test(card)).length, 0);
  assert.equal((html.match(/button-primary/g) ?? []).length - (html.match(/filter-sheet-actions[\s\S]*?button-primary/g) ?? []).length, 1);
});

test("every card has the same parts in the same order, and one action", () => {
  const all = [...cards(group("featured")), ...cards(group("more"))];
  assert.equal(all.length, 9);
  for (const card of all) {
    const order = ["project-media", "<h3", "<p class", "<ul", "<button"].map((part) => card.indexOf(part));
    assert.ok(order.every((at, index) => at > (order[index - 1] ?? -1)), card.slice(0, 120));
    assert.equal((card.match(/<button/g) ?? []).length, 1);
    assert.equal((card.match(/<a /g) ?? []).length, 1);
    assert.ok((card.match(/<li/g) ?? []).length <= 4);
    assert.match(card, /<img|<svg/);
    assert.equal((card.match(/data-light/g) ?? []).length, 1);
  }
});

test("eight featured cards leave no gap: a hero, two pairs and a row of three", () => {
  const large = cards(group("featured")).slice(1);
  assert.deepEqual(large.map((card) => /class="[^"]*third/.test(card)), [false, false, true, true, true, false, false]);
  assert.deepEqual(large.map((card) => /class="[^"]*single/.test(card)), [false, false, false, false, false, false, true]);
});

test("a featured prototype is labelled as one", () => {
  const card = cards(group("featured")).find((item) => item.includes("/projects/api-traffic-optimizer"))!;
  assert.match(card, /m3-tag--tertiary[^>]*><svg[\s\S]*?<\/svg>Prototype</);
});

test("prototypes are tiles and concepts are forms: a page, a preview, or only a name", () => {
  const explorations = group("explorations");
  assert.equal(cards(explorations).length, 0);
  const rows: string[] = explorations.match(/<li[\s\S]*?<\/li>/g) ?? [];
  assert.equal(rows.length, 12);
  const kinds = { link: 0, button: 0, name: 0 };
  for (const project of projects.filter(({ status, featured }) => !featured && (status === "concept" || status === "prototype"))) {
    const row = rows.find((item) => item.includes(project.name))!;
    const kind = row.includes(`href="/projects/${project.slug}"`) ? "link" : row.includes("<button") ? "button" : "name";
    assert.equal(kind, !hasProjectDetails(project) ? "name" : project.visibility === "public" ? "link" : "button", project.slug);
    // The icon only answers to a hand where a press opens something.
    assert.equal(row.includes("data-shape-scope"), kind !== "name", project.slug);
    kinds[kind] += 1;
  }
  assert.deepEqual(kinds, { link: 2, button: 4, name: 6 });
  assert.equal(rows.filter((item) => item.includes('data-form-place="corner"')).length, 5);
  for (const [, form] of explorations.matchAll(/data-form="(\w+)"/g)) assert.equal(html.split(`<clipPath id="form-${form}"`).length, 2, form);
  for (const { name, shortName } of projects) if (shortName) assert.ok(shortName.split(" ").every((word) => name.includes(word)), name);
  assert.ok(explorations.includes(projectCatalogCopy.conceptNote) && explorations.includes(projectCatalogCopy.prototypeNote));
});

test("the tiles fill every row, whatever a filter leaves", () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(tileColumns), [[6], [3, 3], [2, 2, 2], [3, 3, 3, 3], [3, 3, 2, 2, 2]]);
});

test("filters use the kit, and only offer a status that a project has", () => {
  assert.doesNotMatch(html, /<select/);
  assert.match(html, /role="combobox"[^>]*aria-label="Category"/);
  const count = html.slice(html.indexOf('<p role="status"'));
  assert.equal(count.slice(0, count.indexOf("</p>")).replace(/<[^>]*>/g, ""), projectCatalogCopy.resultsLabel(projects.length, projects.length));
  assert.match(count, new RegExp(`class="m3-roll"><span>${projects.length}<`));
  assert.equal(projects.some(({ status }) => status === "in-progress"), html.includes(`>${projectCatalogCopy.statusLabels["in-progress"]}<`));
});

test("a status is told by its own icon as well as its words", () => {
  assert.equal(new Set(Object.values(statusIcons)).size, Object.keys(projectCatalogCopy.statusLabels).length);
  assert.equal(projectShape(projects[0]), projectShape({ order: projects[0].order }));
  for (const project of projects) assert.ok(projectIcon(project));
});
