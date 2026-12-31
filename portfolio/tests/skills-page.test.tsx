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
import { materialShapes } from "../lib/shapes/material-shapes";
import { skillLooks } from "../lib/skill-looks";

const sectionOf = (html: string, id: string) => html.match(new RegExp(`<section id="skills-section-${id}".*?</section>`, "s"))![0];

test("every content item appears once under its category, without losing the legacy string view", () => {
  const html = renderToStaticMarkup(<SkillsPage />);
  assert.equal((html.match(/<section id="skills-section-/g) ?? []).length, skillCategories.length);
  assert.equal(new Set(skillCategories.map((category) => category.id)).size, skillCategories.length);
  for (const category of skillCategories) {
    const section = sectionOf(html, category.id);
    const rows = [...section.matchAll(/<li[^>]*>.*?<span class="[^"]*name[^"]*"[^>]*>([^<]+)<\/span>/gs)].map((match) => match[1]);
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

test("every form of Material's library is on the wall, its outline is on the page once, and a name is large enough to read", () => {
  const { skills: looks, groups } = skillLooks(skillCategories);
  assert.deepEqual(materialShapes.filter((name) => !Object.values(looks).some(({ form }) => form === name)), []);
  for (const [name, { size, form, change }] of Object.entries(looks)) {
    // A tile is 110px wide on a phone, and nothing is smaller than 12px.
    assert.ok(size >= 11.5 && size <= 16, `${name}: ${size}`);
    assert.notEqual(form, change, name);
  }
  const html = renderToStaticMarkup(<SkillsPage />);
  const drawn = [...html.matchAll(/<clipPath id="form-(\w+)"/g)].map((match) => match[1]);
  assert.equal(new Set(drawn).size, drawn.length);
  const used = new Set([...html.matchAll(/url\(#form-(\w+)\)/g)].map((match) => match[1]));
  assert.deepEqual([...used].filter((name) => !drawn.includes(name)), []);
  assert.equal(Object.keys(groups).length, skillCategories.length);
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
  const drawn = [...html.matchAll(/<path data-stage="(\w+)"([^>]*)>/g)].map(([, stage, rest]) => [stage, rest.includes("data-walked")]);
  assert.deepEqual(drawn, learningRoadmapTopics.map(({ stage }, index) => [stage, index <= current]));
  const css = readFileSync("components/skills/learning-roadmap.module.css", "utf8");
  const waiting = css.slice(css.indexOf("@media screen and (scripting: enabled) and (prefers-reduced-motion: no-preference) {"), css.indexOf("@keyframes walk"));
  assert.equal(css.split('data-seen="false"').length, 2);
  assert.ok(waiting.includes('data-seen="false"'));
});

test("every topic of the roadmap is a tile with its form, and opens what it covers", () => {
  const html = renderToStaticMarkup(<SkillsPage />);
  const roadmap = html.slice(html.indexOf('aria-labelledby="roadmap-heading"'));
  for (const topic of learningRoadmapTopics) {
    const name = renderToStaticMarkup(<>{topic.title}</>);
    const tile = roadmap.match(/<li .*?<\/details><\/li>/gs)!.find((item) => item.includes(`<h3>${name}</h3>`))!;
    assert.match(tile, new RegExp(`data-form-place="${topic.stage === "exploring" ? "inside" : "corner"}"`), topic.id);
    assert.ok(tile.includes(`<summary>What it covers<span class="sr-only">: ${name}</span>`), topic.id);
    for (const detail of topic.details) assert.ok(tile.includes(`<li>${renderToStaticMarkup(<>{detail}</>)}</li>`), detail);
    assert.ok(html.includes(`<clipPath id="form-${tile.match(/data-form="(\w+)"/)![1]}"`), topic.id);
  }
});

test("a group is one large form with its number and name, and that and every skill can travel on its own", () => {
  const html = renderToStaticMarkup(<SkillsPage />);
  for (const category of skillCategories) {
    const section = sectionOf(html, category.id);
    assert.match(section, new RegExp(`<header [^>]*data-motion-item="true"><span [^>]*data-form="\\w+"[^>]*></span><span [^>]*aria-hidden="true">${category.items.length}</span><h2 id="skills-${category.id}-heading">`));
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
  const group = (id: string) => skillCategories.find((category) => category.id === id)!.items;
  assert.deepEqual(group("ai-ml").map((item) => [item.name, item.practice]), ["Gemini integration", "Groq integration", "Ollama integration", "RAG"].map((name) => [name, "hands-on"]));
  const goItem = skillCategories.find((group) => group.id === "languages")!.items.find((item) => item.name === "Go");
  assert.equal(goItem?.level, "Basic to intermediate");
  assert.ok(group("learning").every((item) => item.practice === "learning"));
  assert.ok(group("fundamentals").every((item) => item.practice === "study"));
  const html = renderToStaticMarkup(<SkillsPage />);
  assert.match(sectionOf(html, "fundamentals"), /<\/h2><p>Study topics<\/p>/);
  assert.match(sectionOf(html, "ai-ml"), /<\/h2><p>Hands-on<\/p>/);
  // Its name says it already.
  assert.match(sectionOf(html, "learning"), />Currently learning<\/h2><\/header>/);
});

test("new categories and items render through data alone", () => {
  // Fixtures demonstrate extensibility, not new claims about Meet's skills.
  const category: SkillCategory = { id: "fixture", name: "Fixture category", items: [{ name: "Fixture practical tool", practice: "hands-on" }, { name: "Fixture learning topic", practice: "learning" }, { name: "Fixture study topic", practice: "study" }], overview: "Fixture summary", note: null };
  const html = renderToStaticMarkup(<SkillsPage categories={[category]} />);
  assert.ok(html.includes(category.name));
  for (const label of Object.values(skillsPageCopy.practiceLabels)) assert.ok(html.includes(label));
  for (const item of category.items) assert.ok(html.includes(`${item.name}</span></span></li>`));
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
