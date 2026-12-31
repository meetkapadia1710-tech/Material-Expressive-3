import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import NotFound from "../app/not-found";
import ProjectsPage from "../app/projects/page";
import { AboutPage } from "../components/about/about-page";
import { AchievementsPage } from "../components/achievements/achievements-page";
import { ContactPage } from "../components/contact/contact-page";
import { HomePage } from "../components/home/home-page";
import { PageEnd } from "../components/page-end";
import { ProjectDetail } from "../components/projects/project-detail";
import { ResumePage } from "../components/resume/resume-page";
import { pageEnds, SiteFooter } from "../components/site-footer";
import { SkillsPage } from "../components/skills/skills-page";
import { getProjectBySlug } from "../content/projects";
import { getAdjacentProjects } from "../lib/project-detail";
import { materialShapes, shapeChange, shapeOutline, shapePath, shapeFrom } from "../lib/shapes/material-shapes";
import { colorRules, colorsIn, contrast, palettes } from "./palettes";

const TURN = Math.PI * 2;

test("a form that is halfway to another one can go on to a third", () => {
  const read = (polygon: string) => [...polygon.matchAll(/(-?[\d.]+)% (-?[\d.]+)%/g)].map(([, x, y]) => [Number(x), Number(y)]);
  const [from, to] = shapeChange("cookie12", "clover4").map(read);
  const shown = `polygon(${from.map(([x, y], index) => `${((x + to[index][0]) / 2).toFixed(2)}% ${((y + to[index][1]) / 2).toFixed(2)}%`).join(", ")})`;
  for (const third of materialShapes) {
    const [a, b] = shapeFrom(shown, third)!.map(read);
    assert.ok(a.length === b.length && a.length >= from.length, third);
    // It starts as exactly what is on the screen.
    for (const [x, y] of read(shown)) assert.ok(a.some(([u, v]) => Math.hypot(u - x, v - y) < 0.4), `${third}: ${x} ${y}`);
  }
  assert.equal(shapeFrom("none", "gem"), null);
});

test("all 35 forms of Material's library are closed outlines without a crossing, and fill the same square", () => {
  assert.equal(materialShapes.length, 35);
  for (const name of materialShapes) {
    const { points, angles } = shapeOutline(name);
    // Every ray from the middle meets the outline once: around it, the angle only grows, for one turn.
    const steps = angles.map((angle, index) => (angle - angles[(index || angles.length) - 1] + TURN) % TURN).filter((step) => step < TURN - 1e-3);
    assert.ok(Math.abs(steps.reduce((sum, step) => sum + step, 0) - TURN) < 0.01, name);
    const [xs, ys] = [0, 1].map((axis) => points.map((point) => point[axis]));
    const sides = [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
    assert.ok(Math.abs(Math.max(...sides) - 100) < 0.1, `${name} is ${sides}`);
    assert.ok(Math.min(...xs, ...ys) > -0.1 && Math.max(...xs, ...ys) < 100.1, name);
    assert.match(shapePath(name, 400), /^M[\d ]+(?:[la][-\d ]+)+z$/, name);
  }
});

test("any form can turn into any other one: both have a point on the same rays", () => {
  const read = (polygon: string) => [...polygon.matchAll(/(-?[\d.]+)% (-?[\d.]+)%/g)].map(([, x, y]) => [Number(x), Number(y)]);
  materialShapes.forEach((from, index) => {
    const to = materialShapes[(index * 7 + 3) % materialShapes.length];
    const [a, b] = shapeChange(from, to).map(read);
    assert.ok(a.length === b.length && a.length >= 96, `${from} to ${to}`);
    const [p, q] = [shapeOutline(from).center, shapeOutline(to).center];
    a.forEach(([x, y], point) => {
      const [u, v] = [x - p[0], y - p[1]], [s, t] = [b[point][0] - q[0], b[point][1] - q[1]];
      assert.ok(Math.abs(u * t - v * s) / Math.hypot(u, v) / Math.hypot(s, t) < 0.01, `${from} to ${to}, point ${point}`);
    });
  });
});

const pages = { projects: <ProjectsPage />, about: <AboutPage />, skills: <SkillsPage />, achievements: <AchievementsPage />, contact: <ContactPage />, resume: <ResumePage />, lost: <NotFound /> };

test("every page opens with its title on a color of its own, and a form that is only decoration", () => {
  for (const [page, element] of Object.entries(pages)) {
    const html = renderToStaticMarkup(element);
    const stage = html.slice(html.indexOf('class="stage"'), html.indexOf("</h1>"));
    assert.ok(stage.includes(`data-stage="${page}"`) && stage.includes("<h1>"), page);
    assert.equal(html.match(/<h1\b/g)?.length, 1, page);
    const [, form] = stage.match(/<clipPath id="form-(\w+)" clipPathUnits="objectBoundingBox">/) ?? [];
    assert.ok(stage.includes(`data-form="${form}" style="clip-path:url(#form-${form})"`), page);
    assert.ok(stage.includes('<span class="stage-ground" data-decoration="true" aria-hidden="true">'), page);
  }
});

test("what waits until all of it is here ends with the mark that shows it", () => {
  const project = <ProjectDetail project={getProjectBySlug("repograde")!} {...getAdjacentProjects("repograde")} />;
  let waiting = 0;
  for (const [page, element] of Object.entries({ ...pages, project, home: <HomePage />, footer: <SiteFooter />, end: <PageEnd {...pageEnds["/"]} /> })) {
    const open = [{ waits: false, last: "" }];
    for (const [, closes, attributes, empty] of renderToStaticMarkup(element).matchAll(/<(\/?)[a-z][\w-]*((?:"[^"]*"|[^">])*?)(\/?)>/gi)) {
      if (closes) {
        const { waits, last } = open.pop()!;
        if (!waits) continue;
        waiting += 1;
        assert.ok(last.includes("data-whole-end"), `${page}: a part would never appear`);
      } else {
        open.at(-1)!.last = attributes;
        if (!empty) open.push({ waits: attributes.includes('data-whole="true"'), last: "" });
      }
    }
    assert.equal(open.length, 1, page);
  }
  assert.ok(waiting > 15, `${waiting}`);
});

test("the words on the color, on the form and on the buttons can be read in every palette", () => {
  const rules = colorRules("styles/stage.css");
  for (const look of palettes) for (const page of Object.keys(pages)) {
    const { theme, palette } = look;
    const pair = colorsIn(rules.filter(({ selector }) => selector.includes(`data-stage="${page}"`)), look);
    const [stage, onStage, form, onForm] = ["--stage", "--on-stage", "--form", "--on-form"].map((name) => pair[name]);
    assert.ok(contrast(stage, onStage) >= 4.5, `${page}: words on the color, ${theme} ${palette} ${stage}`);
    assert.ok(contrast(form, onForm) >= 4.5, `${page}: what is on the form, ${theme} ${palette} ${form}`);
    assert.ok(contrast(stage, form) >= 1.2, `${page}: the form on the color, ${theme} ${palette} ${stage} ${form}`);
  }
});

test("the words on every tile and on its form can be read in every palette, and the form stands out", () => {
  const rules = colorRules("styles/tiles.css");
  for (const look of palettes) for (const color of ["primary", "secondary", "tertiary", "primary-soft", "tertiary-soft"]) {
    const { theme, palette } = look;
    const pair = colorsIn(rules.filter(({ selector }) => selector.includes(`data-tile="${color}"`)), look);
    const [tile, onTile, form, onForm] = ["--tile", "--on-tile", "--tile-form", "--on-tile-form"].map((name) => pair[name]);
    assert.ok(contrast(tile, onTile) >= 4.5, `${color}: words, ${theme} ${palette} ${tile} ${onTile}`);
    assert.ok(contrast(form, onForm) >= 4.5, `${color}: what is on the form, ${theme} ${palette} ${form} ${onForm}`);
    assert.ok(contrast(tile, form) >= 3, `${color}: the form on the tile, ${theme} ${palette} ${tile} ${form}`);
  }
});

test("each form has one outline on a page, and every form that is shown has one", () => {
  for (const [page, element] of Object.entries(pages)) {
    const html = renderToStaticMarkup(element);
    const outlines = [...html.matchAll(/<clipPath id="form-(\w+)"/g)].map(([, name]) => name);
    assert.equal(new Set(outlines).size, outlines.length, `${page}: ${outlines}`);
    for (const [, name] of html.matchAll(/clip-path:url\(#form-(\w+)\)/g)) assert.ok(outlines.includes(name), `${page}: ${name}`);
  }
});
