import assert from "node:assert/strict";
import test from "node:test";
import { getFeaturedProjects, projectCategories, projects } from "../content/projects";
import { ALL_PROJECTS, WITHOUT_VALUE, filterProjects, getProjectCategories, getProjectGroup, groupProjects, readProjectCategory } from "../lib/project-catalog";

test("every supplied project appears exactly once in the three groups", () => {
  const groups = groupProjects(projects);
  assert.deepEqual(groups.featured, getFeaturedProjects(), "Projects and Home show the same featured work");
  assert.equal(groups.featured.length, 8);
  assert.equal(groups.more.length, 1);
  assert.equal(groups.explorations.length, 12);
  const grouped = Object.values(groups).flat();
  assert.equal(grouped.length, projects.length);
  assert.equal(new Set(grouped.map((p) => p.slug)).size, projects.length);
  assert.equal(groups.featured[0].slug, "repograde");
  assert.ok(groups.explorations.every((p) => p.status === "concept" || p.status === "prototype"));
  assert.equal(groups.explorations.filter((p) => p.visibility === "review").length, 5);
});

test("category and status filters intersect rather than overwrite each other", () => {
  assert.deepEqual(filterProjects(projects, { category: "Websites", status: "shipped" }).map((p) => p.slug), ["bd-buildcon-bhumi-developers", "meetos"]);
  assert.deepEqual(filterProjects(projects, { category: "AI", status: "shipped" }), []);
  assert.deepEqual(filterProjects(projects, { category: "AI", status: ALL_PROJECTS }).map((p) => p.slug), ["hindsight", "robustvision-privacy-lens", "academic-ai-optimizer"]);
});

test("a missing status can be filtered for", () => {
  assert.equal(filterProjects(projects, { category: ALL_PROJECTS, status: WITHOUT_VALUE }).length, 5);
  assert.ok(filterProjects(projects, { category: ALL_PROJECTS, status: WITHOUT_VALUE }).every((p) => p.status === null));
});

test("every project is in one of the five categories, and its finer name still finds it", () => {
  assert.equal(projectCategories.length, 5);
  assert.deepEqual(getProjectCategories(projects), projectCategories);
  assert.deepEqual(getProjectCategories([projects[0]]), ["Developer tools"]);
  assert.deepEqual(filterProjects(projects, { category: ALL_PROJECTS, status: ALL_PROJECTS, query: "DBMS" }).map((p) => p.slug), ["learnflex"]);
  assert.equal(readProjectCategory("Websites", projects), "Websites");
  assert.equal(readProjectCategory("Sports booking", projects), "Web & mobile apps", "an address from before the five categories");
  for (const value of [null, "", "nonsense", WITHOUT_VALUE]) assert.equal(readProjectCategory(value, projects), ALL_PROJECTS);
});

test("only a public prototype can be featured; a concept or unreviewed work cannot", () => {
  assert.equal(getProjectGroup({ ...projects[0], status: "concept", featured: true }), "explorations");
  assert.equal(getProjectGroup({ ...projects[0], status: "prototype", featured: true }), "featured");
  assert.equal(getProjectGroup({ ...projects[0], status: "prototype", featured: false }), "explorations");
  assert.equal(getProjectGroup({ ...projects[0], visibility: "review", featured: true }), "explorations");
});

test("filters and grouping preserve content order without mutating the input", () => {
  const reversed = [...projects].reverse();
  const before = reversed.map((p) => p.slug);
  const result = filterProjects(reversed, { category: ALL_PROJECTS, status: ALL_PROJECTS });
  assert.deepEqual(result.map((p) => p.slug), projects.map((p) => p.slug));
  assert.deepEqual(groupProjects(reversed).more.map((p) => p.slug), ["wanderstay"]);
  assert.deepEqual(reversed.map((p) => p.slug), before);
});
