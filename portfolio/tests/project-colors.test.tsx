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
import { colorRules, colorsIn, contrast as between, palettes } from "./palettes";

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

test("a project's page can be read in its colors, whatever palette the site has", () => {
  const stage = colorRules("components/projects/project-stage.module.css").filter(({ selector }) => selector.endsWith(".field"));
  const tiles = colorRules("components/projects/project-detail.module.css").filter(({ selector }) => selector.includes(".features"));
  const poster = colorRules("styles/carousel.css");
  const story = colorRules("components/projects/project-story.module.css");
  assert.ok(stage.length === 4 && tiles.length === 7 && poster.length === 4 && story.length > 10);
  for (const { slug, accentSeed } of getProjectPages()) for (const look of palettes) {
    const own = { ...look, colors: { ...look.colors, ...projectColors(accentSeed!, look.theme) } };
    const check = (what: string, pair: Record<string, string>, pairs: [string, string, number][]) => {
      for (const [one, other, least] of pairs) assert.ok(between(pair[one], pair[other]) >= least, `${slug}, ${what}, ${look.theme} ${look.palette}: ${one} ${pair[one]} and ${other} ${pair[other]} are ${between(pair[one], pair[other]).toFixed(2)}`);
    };
    check("stage", colorsIn(stage, own), [["--field", "--on-field", 4.5], ["--field", "--letters", 4.5], ["--form", "--on-form", 4.5], ["--main", "--on-main", 4.5], ["--field", "--form", 3], ["--field", "--main", 1.5]]);
    check("poster on Home", colorsIn(poster, own), [["--field", "--on-field", 4.5], ["--field", "--letters", 4.5], ["--form", "--on-form", 4.5], ["--main", "--on-main", 4.5], ["--field", "--form", 3], ["--field", "--main", 1.5]]);
    for (const kind of ["problem", "role", "status", "challenges", "lessons", "stack"]) {
      const pair = colorsIn(story.filter(({ selector }) => (!selector.includes("data-kind") || selector.includes(`"${kind}"`)) && !selector.includes("data-ahead")), own);
      check(kind, { ...pair, "--letters": pair["--letters"] ?? pair["--on-tile"] }, [["--tile", "--on-tile", 4.5], ["--tile", "--letters", 4.5], ...(["problem", "role", "status"].includes(kind) ? [["--form", "--on-form", 4.5], ["--tile", "--form", 1.5]] : []), ...(kind === "stack" ? [["--tile", "--word-2", 3], ["--tile", "--word-3", 3], ["--tile", "--word-4", 3]] : [])] as [string, string, number][]);
    }
    for (const place of [1, 2, 3, 4]) {
      const rules = tiles.filter(({ selector }) => !selector.includes("nth-child") || selector.includes(`nth-child(4n + ${place})`));
      check(`tile ${place}`, colorsIn(rules, own), [["--tile", "--on-tile", 4.5], ["--form", "--on-form", 4.5], ["--tile", "--form", 1.5]]);
    }
  }
});

test("a card, a page and the project it ends with each have the color of their own project", () => {
  const [first, second, third] = getProjectPages();
  const accents = (html: string) => Array.from(html.matchAll(/data-project-accent="([^"]*)"/g), (match) => match[1]);
  assert.deepEqual(accents(renderToStaticMarkup(<ProjectCarousel projects={[first, second]} filter="all" />)), [first.slug, second.slug]);
  assert.deepEqual(accents(renderToStaticMarkup(<ProjectDetail project={second} previous={first} next={third} />)), [second.slug, third.slug]);
});
