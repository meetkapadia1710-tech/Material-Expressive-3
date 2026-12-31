import assert from "node:assert/strict";
import test from "node:test";
import { tileColumns } from "../lib/idea-looks";
import { renderToStaticMarkup } from "react-dom/server";
import "./css-modules";
import Page from "../app/projects/page";
import { getFeaturedProjects, hasProjectDetails, projectCatalogCopy, projects } from "../content/projects";
import { posterRows } from "../lib/project-grid";
import { projectForm, projectIcon, projectShape, statusIcons } from "../lib/project-identity";

const html = renderToStaticMarkup(<Page />);
const group = (id: string) => html.split(`id="projects-${id}"`)[1].split(/id="projects-(?:featured|more|explorations)"/)[0];
const cards = (part: string) => part.match(/<article[\s\S]*?<\/article>/g) ?? [];

test("the featured projects are posters in their order, and the first one has its picture at once", () => {
  const featured = cards(group("featured"));
  assert.equal(featured.length, 8);
  getFeaturedProjects().forEach(({ slug, status }, index) => {
    const poster = featured[index];
    assert.ok(poster.includes(`href="/projects/${slug}"`) && poster.includes(`data-project-accent="${slug}"`), slug);
    assert.ok(poster.includes(`aria-hidden="true">${index + 1} / 8<`), slug);
    for (const [key, label] of Object.entries(projectCatalogCopy.statusLabels)) assert.equal(poster.includes(`</svg>${label}<`), key === status, `${slug}: ${label}`);
  });
  assert.match(featured[0], /href="\/projects\/repograde"/);
  assert.match(featured[0], /fetchPriority="high"/i);
  for (const poster of featured.slice(1)) assert.doesNotMatch(poster, /fetchPriority="high"/i);
});

test("a poster has one link and its preview, and shows the project's form with its picture or its icon", () => {
  const featured = cards(group("featured"));
  featured.forEach((poster, index) => {
    const project = getFeaturedProjects()[index];
    const { form } = projectForm(project);
    assert.equal((poster.match(/<a /g) ?? []).length, 1);
    assert.equal((poster.match(/<button/g) ?? []).length, 1);
    assert.ok(poster.includes(projectCatalogCopy.previewOf(project.name).replace("&", "&amp;")));
    assert.ok(poster.indexOf("<h3") < poster.indexOf(project.tagline!), "the name comes first");
    assert.equal((poster.match(new RegExp(`data-form="${form}"`, "g")) ?? []).length, /<img/.test(poster) ? 2 : 1, project.slug);
    assert.equal(html.split(`<clipPath id="form-${form}"`).length, 2, form);
    // The page that it opens has the same four parts.
    for (const part of ["panel", "title", "shape", ...(/<img/.test(poster) ? ["picture"] : [])]) assert.ok(poster.includes(`data-part="${part}"`), part);
  });
});

test("the first poster is wide, and none is ever alone in a row of two", () => {
  assert.deepEqual(posterRows(0), []);
  assert.deepEqual(posterRows(8), ["wide", "pair", "pair", "wide", "pair", "pair", "pair", "pair"]);
  assert.deepEqual(cards(group("featured")).map((poster) => poster.includes("data-wide")), posterRows(8).map((row) => row === "wide"));
  for (let count = 1; count <= 20; count += 1) {
    const rows = posterRows(count);
    assert.equal(rows.length, count);
    assert.equal(rows[0], "wide");
    let half = false;
    for (const row of rows) {
      assert.ok(row === "pair" || !half, `${count} posters leave a gap`);
      if (row === "pair") half = !half;
    }
    assert.equal(half, false, `${count} posters leave a gap`);
  }
});

test("finished work that is not featured has the same parts in the same order, and one action", () => {
  const more = cards(group("more"));
  assert.equal(more.length, 1);
  for (const card of more) {
    const order = ["project-media", "<h3", "<p class", "<ul", "<button"].map((part) => card.indexOf(part));
    assert.ok(order.every((at, index) => at > (order[index - 1] ?? -1)), card.slice(0, 120));
    assert.equal((card.match(/<button/g) ?? []).length, 1);
    assert.equal((card.match(/<a /g) ?? []).length, 1);
    assert.ok((card.match(/<li/g) ?? []).length <= 4);
    assert.match(card, /<img|<svg/);
    assert.equal((card.match(/data-light/g) ?? []).length, 1);
  }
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
