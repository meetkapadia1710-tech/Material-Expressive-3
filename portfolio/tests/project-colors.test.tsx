import "./css-modules";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProjectCarousel } from "../components/home/project-carousel";
import { ProjectDetail } from "../components/projects/project-detail";
import { getProjectPages, projects } from "../content/projects";
import { projectColors, projectColorsCss } from "../lib/project-colors";

type Rgb = number[];
const rgb = (hex: string): Rgb => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
const over = (layer: Rgb, base: Rgb, share: number): Rgb => layer.map((value, at) => value * share + base[at] * (1 - share));

function luminance(color: Rgb) {
  const [red, green, blue] = color.map((value) => value / 255).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first: Rgb, second: Rgb) {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

test("the stylesheet is what `npm run colors` makes of the projects", () => {
  const css = readFileSync(new URL("../styles/project-colors.css", import.meta.url), "utf8").replaceAll("\r\n", "\n");
  assert.equal(css, projectColorsCss(projects));
});

test("every project with a page has a color of its own", () => {
  const pages = getProjectPages();
  assert.deepEqual(pages.filter((project) => !project.accentSeed).map((project) => project.slug), []);
  const containers = pages.map((project) => projectColors(project.accentSeed!, "light")["primary-container"]);
  assert.equal(new Set(containers).size, pages.length);
});

test("everything on a project's tile is easy to read, also under the pointer and while pressed", () => {
  for (const { slug, accentSeed } of projects) for (const theme of ["light", "dark"] as const) {
    if (!accentSeed) continue;
    const role = Object.fromEntries(Object.entries(projectColors(accentSeed, theme)).map(([name, color]) => [name, rgb(color)]));
    const tile = role["primary-container"];
    const small = over(role["on-primary-container"], tile, 0.8);
    // The soft light that follows the pointer (styles/pointer.css), and a state layer.
    const lit = over(role.primary, tile, 0.12);
    const readable: [string, Rgb, Rgb, number?][] = [
      ["the title", role["on-primary-container"], tile],
      ["small text", small, lit],
      ["small text with a pointer on the card", small, over(role["on-primary-container"], tile, 0.08)],
      ["a pressed text button", role.primary, over(role.primary, lit, 0.1)],
      ["a filled button", role["on-primary"], role.primary],
      ["the prototype tag", role["on-tertiary-container"], role["tertiary-container"]],
      ["an outline", role.outline, tile, 3],
    ];
    for (const [name, text, ground, least = 4.5] of readable) assert.ok(contrast(text, ground) >= least, `${slug} ${theme}: ${name} is ${contrast(text, ground).toFixed(2)}`);
  }
});

test("a card, a page and the two cards at its end each have the color of their own project", () => {
  const [first, second, third] = getProjectPages();
  const accents = (html: string) => Array.from(html.matchAll(/data-project-accent="([^"]*)"/g), (match) => match[1]);
  assert.deepEqual(accents(renderToStaticMarkup(<ProjectCarousel projects={[first, second]} total={2} filter="all" />)), [first.slug, second.slug]);
  assert.deepEqual(accents(renderToStaticMarkup(<ProjectDetail project={second} previous={first} next={third} />)), [second.slug, first.slug, third.slug]);
});
