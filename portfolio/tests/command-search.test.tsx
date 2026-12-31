import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import { navigation } from "../content/profile";
import { getFeaturedProjects, getPublicProjects } from "../content/projects";
import { skillCategories } from "../content/skills";
import { commandLook } from "../lib/command-looks";
import { colorRules, colorsIn, contrast, palettes } from "./palettes";
import { getCommandItems, searchCommands } from "../lib/command-search";

const items = getCommandItems([{ id: "stat:leetcode", label: "LeetCode · 700 solved", detail: "300 Easy", href: "/achievements", searchText: "problems" }]);
const search = (query: string, recent: readonly string[] = []) => searchCommands(items, query, recent);
const labels = (query: string) => { const { best, groups } = search(query); return [best?.label, ...groups.flatMap((group) => group.items.map(({ label }) => label))]; };

test("with nothing typed the search shows the pages, the featured projects and what can be done", () => {
  const { best, groups } = search("  ");
  assert.equal(best, null);
  assert.deepEqual(groups.map(({ group }) => group), ["Pages", "Projects", "Actions"]);
  assert.deepEqual(groups[0].items.map(({ label }) => label), navigation.map(({ label }) => label));
  assert.deepEqual(groups[1].items.map(({ label }) => label), getFeaturedProjects().map(({ name }) => name));
  const recent = search("", ["page:/skills", "no-longer-there"]).groups.find(({ group }) => group === "Recent");
  assert.deepEqual(recent?.items.map(({ label }) => label), ["Skills"]);
});

test("the best match comes first, whatever kind it is, and is not listed again", () => {
  for (const [query, label] of [["contact", "Contact"], ["react", "React"], ["hinds", "Hindsight"], ["PLAYHUB", "PlayHub (PickleRage)"], ["leetcode", "LeetCode · 700 solved"], ["copy email", "Copy email address"]]) {
    const found = labels(query);
    assert.equal(found[0], label, query);
    assert.equal(found.filter((other) => other === label).length, 1, query);
  }
  assert.deepEqual(search("zzzz"), { best: null, groups: [] });
});

test("a skill is listed under Skills, not under Pages", () => {
  const { best, groups } = search("react");
  assert.equal(best?.group, "Skills");
  const under = (name: string) => groups.find(({ group }) => group === name)?.items.map(({ label }) => label) ?? [];
  assert.ok(under("Skills").includes("React Three Fiber"));
  for (const label of under("Pages")) assert.ok(navigation.some((page) => page.label === label), label);
});

test("every project, page and skill can be found by its name", () => {
  const names = [...navigation.map(({ label }) => label), ...getPublicProjects().map(({ name }) => name), ...skillCategories.flatMap((category) => category.items.map(({ name }) => name))];
  for (const name of names) assert.ok(labels(name).includes(name), name);
  assert.equal(new Set(items.map(({ id }) => id)).size, items.length, "every item has an ID of its own");
});

test("the pages look different from each other, and everything has a form and an icon", () => {
  const pages = search("").groups[0].items.map(commandLook);
  assert.equal(new Set(pages.map(({ form }) => form)).size, pages.length);
  assert.equal(new Set(pages.map(({ icon }) => icon)).size, pages.length);
  for (const item of items) assert.ok(commandLook(item).form && commandLook(item).change !== commandLook(item).form && commandLook(item).icon, item.id);
});

test("the search window can be read in every palette", () => {
  const rules = colorRules("components/command-palette.module.css");
  for (const look of palettes) {
    const own = colorsIn(rules.filter(({ selector }) => selector.endsWith(".dialog")), look);
    const where = `${look.theme} ${look.palette}`;
    assert.ok(contrast(own["--ground"], own["--on-ground"]) >= 4.5, `words: ${where}`);
    assert.ok(contrast(own["--ground"], own["--title"]) >= 3, `the title: ${where}`);
    for (const color of ["secondary", "tertiary", "tertiary-soft", "inverse"]) {
      const mark = colorsIn(rules.filter(({ selector }) => selector === `.mark[data-color="${color}"]`), look);
      assert.ok(contrast(mark["--form"], mark["--on-form"]) >= 4.5, `${color}: ${where}`);
    }
  }
});
