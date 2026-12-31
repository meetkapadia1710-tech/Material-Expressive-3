import "./css-modules";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { colorRules, colorsIn, contrast, palettes } from "./palettes";
import { ResumePage } from "../components/resume/resume-page";
import { certifications, experience } from "../content/achievements";
import { getFeaturedProjects } from "../content/projects";
import { buildResume, type Resume } from "../lib/resume";
import { canWrite, resumePdf } from "../lib/resume-pdf";
import { resumeText } from "../lib/resume-text";

const stats = {
  leetcode: { username: "someone", total: 768, easy: { count: 372 }, medium: { count: 340 }, hard: { count: 56 } },
  codechef: { rating: 1462, handle: "someone", checkedAt: "2026-11-11" },
  geeksforgeeks: { username: "someone", problemsSolved: 111, score: 327 },
};
const resume = buildResume(stats);
const said = ({ sections }: Resume) => sections.flatMap(({ title, entries = [], facts = [] }) => [
  title,
  ...entries.flatMap(({ title: name, detail, subtitle, highlight, text, points = [], tools = [] }) => [name, detail, subtitle, highlight, text, ...points, ...tools]),
  ...facts.flatMap(({ label, value }) => [label, value]),
]).filter((text): text is string => Boolean(text));

/** The text of a PDF of ours, in reading order, with the line breaks as spaces. */
function pdfText(bytes: Uint8Array) {
  const marks: Record<number, string> = { 0x96: "–", 0x97: "—", 0x95: "•", 0xb7: "·", 0x91: "‘", 0x92: "’", 0x93: "“", 0x94: "”", 0x85: "…" };
  const raw = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
  return [...raw.matchAll(/\(((?:\\.|[^\\)])*)\) Tj/g)]
    .map(([, text]) => text.replace(/\\(.)/g, "$1").replace(/[\x80-\xff]/g, (character) => marks[character.charCodeAt(0)] ?? "?"))
    .join(" ").replace(/\s+/g, " ");
}

test("the resume holds only what the content says", () => {
  const section = (id: string) => resume.sections.find((item) => item.id === id);
  assert.deepEqual(section("experience")?.entries?.map(({ title }) => title), experience.map(({ title }) => title));
  assert.deepEqual(section("projects")?.entries?.map(({ title }) => title), getFeaturedProjects().slice(0, 4).map(({ name }) => name));
  assert.deepEqual(section("certifications")?.entries?.map(({ title }) => title), certifications.map(({ title }) => title));
  assert.equal(section("coding")?.facts?.[0].value, "768 solved (372 Easy, 340 Medium, 56 Hard)");
  assert.equal(section("coding")?.facts?.[1].value, "1462 rating (someone, checked by hand on Nov 11, 2026)");
  // Some records hold a certificate's name where the ID belongs.
  assert.equal(JSON.stringify(section("certifications")).match(/Credential ID/g)?.length, 1);
});

test("below the color of the resume only the projects answer, and nothing appears on its own", () => {
  const html = renderToStaticMarkup(<ResumePage />);
  const below = html.slice(html.indexOf("</h1>"));
  assert.doesNotMatch(below, /data-(?:reveal|lean|light|seen|shape-scope|motion-item)|shape-morph|m3-group/);
  const buttons = html.match(/<button[^>]*>/g) ?? [];
  assert.equal(buttons.length, 3);
  for (const button of buttons) assert.match(button, /class="button [^"]*button--medium m3-state"/);
  // Each project opens its page. Only what is a link has a form that turns.
  const featured = getFeaturedProjects().slice(0, 4);
  assert.deepEqual([...below.matchAll(/href="\/projects\/([^"]+)"/g)].map(([, slug]) => slug), featured.map(({ slug }) => slug));
  assert.equal(below.match(/data-turns/g)?.length, featured.length);
  assert.equal(below.match(/data-change/g)?.length, featured.length);
  for (const [, form] of below.matchAll(/data-form="(\w+)"/g)) assert.equal(html.split(`<clipPath id="form-${form}"`).length, 2, form);
  assert.doesNotMatch(readFileSync("components/resume/resume-page.module.css", "utf8"), /transition|animation|:active/);
});

test("what the tiles show large is hidden from paper, and a screen reader hears it once", () => {
  const html = renderToStaticMarkup(<ResumePage codingStats={stats as never} />);
  const large = html.match(/<(?:span|strong)[^>]*data-screen[^>]*>/g) ?? [];
  // Two schools, three coding profiles, and every group of skills.
  assert.equal(large.length, 2 + 3 + resume.sections.find(({ id }) => id === "skills")!.facts!.length);
  for (const tag of large) assert.ok(tag.includes('aria-hidden="true"'), tag);
  for (const art of html.match(/<span class="art"[^>]*>/g) ?? []) assert.ok(art.includes('aria-hidden="true"'));
  const css = readFileSync("components/resume/resume-page.module.css", "utf8");
  assert.match(css, /@media print \{\s*\.art, \.page \[data-screen\] \{ display: none; \}/);
});

test("the page, the copied text and the PDF say the same", () => {
  const html = renderToStaticMarkup(<ResumePage />).replaceAll("&amp;", "&").replaceAll("&#x27;", "'");
  const plain = buildResume();
  const text = resumeText(resume).toLowerCase();
  const pdf = pdfText(resumePdf(resume)).toLowerCase();
  for (const part of said(plain)) assert.ok(html.includes(part), `page: ${part}`);
  for (const part of said(resume)) {
    // The text has its own, fuller lines for the coding profiles.
    if (!resume.sections.find(({ id }) => id === "coding")?.facts?.some(({ value }) => value === part)) assert.ok(text.includes(part.toLowerCase()), `text: ${part}`);
    assert.ok(pdf.includes(part.toLowerCase()), `pdf: ${part}`);
  }
  assert.ok(html.includes("Coding platform metrics temporarily unavailable"));
  assert.ok(text.includes("768 solved"));
});

test("the PDF is a complete file, and its fonts can write everything", () => {
  const bytes = resumePdf(resume);
  const raw = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
  assert.ok(raw.startsWith("%PDF-1.4\n") && raw.endsWith("%%EOF\n"));
  const start = Number(raw.match(/startxref\n(\d+)\n/)?.[1]);
  assert.ok(raw.startsWith("xref\n", start));
  const offsets = [...raw.slice(start).matchAll(/^(\d{10}) 00000 n $/gm)].map(([, offset]) => Number(offset));
  offsets.forEach((offset, index) => assert.ok(raw.startsWith(`${index + 1} 0 obj\n`, offset), `object ${index + 1}`));
  for (const [, length, stream] of raw.matchAll(/<< \/Length (\d+) >>\nstream\n([\s\S]*?)\nendstream/g)) assert.equal(stream.length, Number(length));
  for (const part of [resume.name, resume.headline, resume.location, ...said(resume)]) assert.ok(canWrite(part), part);
  for (const { href } of resume.contacts) assert.ok(raw.includes(`/URI (${href})`), href);
});

test("the words of the skills can be read in every palette", () => {
  const rules = colorRules("components/resume/resume-page.module.css").filter(({ selector }) => selector.endsWith('.facts[data-section="skills"]'));
  for (const look of palettes) {
    const own = colorsIn(rules, look);
    for (const word of ["--word", "--word-2", "--word-3", "--word-4"]) assert.ok(contrast(own["--ground"], own[word]) >= 4.5, `${word}: ${look.theme} ${look.palette}`);
  }
});
