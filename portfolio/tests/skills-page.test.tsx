import "./css-modules";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SkillsPage } from "../components/skills/skills-page";
import { learningRoadmapTopics, skillCategories, skills, skillsPageCopy } from "../content/skills";
import type { SkillCategory } from "../content/types";
import { getSkillDetail } from "../lib/skill-projects";
import { groupColumns, groupSkillItems } from "../lib/skill-groups";

const sectionOf = (html: string, id: string) => html.match(new RegExp(`<section id="skills-section-${id}".*?</section>`, "s"))![0];

test("every content item appears once under its category, without losing the legacy string view", () => {
  const html = renderToStaticMarkup(<SkillsPage />);
  assert.equal((html.match(/<section id="skills-section-/g) ?? []).length, skillCategories.length);
  assert.equal(new Set(skillCategories.map((category) => category.id)).size, skillCategories.length);
  for (const category of skillCategories) {
    const rows = [...sectionOf(html, category.id).matchAll(/<li[^>]*>(?:<button[^>]*>|<span[^>]*>)<svg.*?<\/svg>([^<]+)/gs)].map((match) => match[1]);
    assert.deepEqual(rows, category.items.map((item) => item.name));
    assert.deepEqual(skills.find((group) => group.id === category.id)?.items, category.items.map((item) => item.name));
  }
});

test("only a skill with a project is a button, and it says how many", () => {
  const html = renderToStaticMarkup(<SkillsPage />);
  for (const category of skillCategories) for (const item of category.items) {
    const projects = getSkillDetail(item.name)?.projects.length ?? 0;
    const button = html.match(new RegExp(`<button[^>]*aria-label="${item.name.replace(/[.+*/]/g, "\\$&")}(?:, ${item.level})?, (\\d+) projects?"`));
    assert.equal(Number(button?.[1] ?? 0), projects, item.name);
  }
});

test("a group is as wide as what it holds, two to a row", () => {
  assert.deepEqual(groupColumns([7, 5, 7, 6, 4, 7, 8, 5]), [7, 5, 6, 6, 4, 8, 7, 5]);
  assert.deepEqual(groupColumns([7]), [12]);
  assert.deepEqual(groupColumns([1, 20, 3]), [4, 8, 12]);
  assert.deepEqual(groupColumns([]), []);
});

test("the roadmap takes its levels from the skills data and marks everything else as exploring", () => {
  const html = renderToStaticMarkup(<SkillsPage />);
  const items = skillCategories.flatMap((category) => category.items);
  for (const topic of learningRoadmapTopics) {
    const skill = items.find((item) => item.name === topic.skill);
    assert.equal(Boolean(skill), topic.stage !== "exploring", topic.id);
    if (topic.stage === "learning") assert.equal(skill?.practice, "learning");
  }
  assert.ok(html.includes("Practicing · Basic to intermediate"));
});

test("the path of the roadmap is filled up to the current stage and no further, also without scripts", () => {
  const html = renderToStaticMarkup(<SkillsPage />);
  const current = learningRoadmapTopics.findLastIndex(({ stage }) => stage === "learning");
  const drawn = [...html.matchAll(/<li data-stage="(\w+)"([^>]*)>/g)].map(([, stage, rest]) => [stage, rest.includes("data-seen")]);
  assert.deepEqual(drawn, learningRoadmapTopics.map(({ stage }, index) => [stage, index < current]));
  const css = readFileSync("components/skills/learning-roadmap.module.css", "utf8");
  const empty = css.split("\n").filter((line) => line.includes('data-seen="false"'));
  assert.equal(empty.length, 1);
  assert.match(empty[0], /^@media screen and \(scripting: enabled\) and \(prefers-reduced-motion: no-preference\)/);
});

test("a group has its background as a layer of its own, and every skill can travel on it", () => {
  const html = renderToStaticMarkup(<SkillsPage />);
  for (const category of skillCategories) {
    const section = sectionOf(html, category.id);
    assert.match(section, /^<section[^>]* data-motion-item="true"[^>]*><span class="[^"]*ground[^"]*" data-motion-item="ground" aria-hidden="true"><\/span>/);
    assert.equal(section.match(/<li [^>]*data-motion-item/g)?.length, category.items.length);
  }
});

test("code samples are labeled as illustrative and load one at a time, shortened", () => {
  const html = renderToStaticMarkup(<SkillsPage />);
  assert.ok(html.includes("Illustrative sample") && !/production-grade|written by Meet/i.test(html));
  assert.equal(html.match(/role="tab"/g)?.length, 3);
  assert.equal(html.match(/class="line"/g)?.length, 20);
});

test("fundamentals and current learning are not presented as hands-on, and removed AI study topics stay excluded", () => {
  const ai = groupSkillItems(skillCategories.find((group) => group.id === "ai-ml")!);
  assert.deepEqual(ai.handsOn.map((item) => item.name), ["Gemini integration", "Groq integration", "Ollama integration", "RAG"]);
  assert.equal(ai.learningStudy.length, 0);
  const goItem = skillCategories.find((group) => group.id === "languages")!.items.find((item) => item.name === "Go");
  assert.equal(goItem?.level, "Basic to intermediate");
  const current = groupSkillItems(skillCategories.find((group) => group.id === "learning")!);
  assert.equal(current.handsOn.length, 0);
  assert.ok(current.learningStudy.every((item) => item.practice === "learning"));
  assert.equal(groupSkillItems(skillCategories.find((group) => group.id === "fundamentals")!).handsOn.length, 0);
});

test("new categories and items render through data alone", () => {
  // Fixtures demonstrate extensibility, not new claims about Meet's skills.
  const category: SkillCategory = { id: "fixture", name: "Fixture category", items: [{ name: "Fixture practical tool", practice: "hands-on" }, { name: "Fixture learning topic", practice: "learning" }, { name: "Fixture study topic", practice: "study" }], overview: "Fixture summary", note: null };
  const html = renderToStaticMarkup(<SkillsPage categories={[category]} />);
  assert.ok(html.includes(category.name));
  for (const label of Object.values(skillsPageCopy.practiceLabels)) assert.ok(html.includes(label));
  for (const item of category.items) assert.ok(html.includes(`</svg>${item.name}</span></li>`));
});

test("empty categories, empty items and absent subgroup headings are omitted", () => {
  const empty: SkillCategory = { id: "empty", name: "Empty category", items: [{ name: "  ", practice: "study" }], overview: "", note: null };
  const html = renderToStaticMarkup(<SkillsPage categories={[empty]} />);
  assert.ok(!html.includes("<section") && !html.includes("<h3") && !html.includes("null"));
  const single: SkillCategory = { ...empty, id: "single", name: "Single category", items: [{ name: "A study topic", practice: "study" }] };
  const singleHtml = renderToStaticMarkup(<SkillsPage categories={[single]} />);
  assert.ok(!singleHtml.includes('data-practice="hands-on"'));
  assert.ok(singleHtml.includes('data-practice="study"'));
});

test("skills are text lists with no ratings, percentages, progress widgets or badges", () => {
  const html = renderToStaticMarkup(<SkillsPage />);
  assert.ok(html.includes("<ul>") && html.includes("<li "));
  assert.ok(!/<(?:progress|meter)\b|role="progressbar"|\d+\s*%|\bbadge\b/i.test(html));
});
