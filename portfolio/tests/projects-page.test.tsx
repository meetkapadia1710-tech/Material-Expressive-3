import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import "./css-modules";
import Page from "../app/projects/page";
import { projectCatalogCopy, projects } from "../content/projects";
import { projectIcon, projectShape, statusIcons } from "../lib/project-identity";

const html = renderToStaticMarkup(<Page />);
const group = (id: string) => html.split(`id="projects-${id}"`)[1].split(/id="projects-(?:featured|more|explorations)"/)[0];
const cards = (part: string) => part.match(/<article[\s\S]*?<\/article>/g) ?? [];

test("the first featured project is the one hero card", () => {
  const featured = cards(group("featured"));
  assert.equal(featured.length, 7);
  assert.match(featured[0], /href="\/projects\/repograde"/);
  assert.match(featured[0], /class="project-card [^"]*hero/);
  assert.match(featured[0], /fetchPriority="high"/i);
  assert.equal(featured.slice(1).filter((card) => /class="project-card [^"]*hero/.test(card)).length, 0);
  assert.equal((html.match(/button-primary/g) ?? []).length - (html.match(/filter-sheet-actions[\s\S]*?button-primary/g) ?? []).length, 1);
});

test("every card has the same parts in the same order, and one action", () => {
  const all = [...cards(group("featured")), ...cards(group("more"))];
  assert.equal(all.length, 8);
  for (const card of all) {
    const order = ["project-media", "<h3", "<p class", "<ul", "<button"].map((part) => card.indexOf(part));
    assert.ok(order.every((at, index) => at > (order[index - 1] ?? -1)), card.slice(0, 120));
    assert.equal((card.match(/<button/g) ?? []).length, 1);
    assert.equal((card.match(/<a /g) ?? []).length, 1);
    assert.ok((card.match(/<li/g) ?? []).length <= 4);
    assert.match(card, /<img|<svg/);
  }
});

test("prototypes and concepts are rows, and a row without a page opens its preview", () => {
  const explorations = group("explorations");
  assert.equal(cards(explorations).length, 0);
  const rows = explorations.match(/<li[\s\S]*?<\/li>/g) ?? [];
  assert.equal(rows.length, 13);
  for (const project of projects.filter(({ visibility }) => visibility === "review")) {
    const row = rows.find((item) => item.includes(project.name))!;
    assert.match(row, /<button/);
    assert.ok(row.includes(projectCatalogCopy.reviewLabel));
    assert.ok(!html.includes(`href="/projects/${project.slug}"`));
  }
  assert.ok(explorations.includes(projectCatalogCopy.conceptNote) && explorations.includes(projectCatalogCopy.prototypeNote));
});

test("filters use the kit, and only offer a status that a project has", () => {
  assert.doesNotMatch(html, /<select/);
  assert.match(html, /role="combobox"[^>]*aria-label="Category"/);
  assert.ok(html.includes(projectCatalogCopy.resultsLabel(projects.length, projects.length)));
  assert.equal(projects.some(({ status }) => status === "in-progress"), html.includes(`>${projectCatalogCopy.statusLabels["in-progress"]}<`));
});

test("a status is told by its own icon as well as its words", () => {
  assert.equal(new Set(Object.values(statusIcons)).size, Object.keys(projectCatalogCopy.statusLabels).length);
  assert.equal(projectShape(projects[0]), projectShape({ order: projects[0].order }));
  for (const project of projects) assert.ok(projectIcon(project));
});
