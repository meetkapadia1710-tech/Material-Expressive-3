import "./css-modules";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import postcss, { type Rule } from "postcss";
import { renderToStaticMarkup } from "react-dom/server";
import NotFound from "../app/not-found";
import ProjectsPage from "../app/projects/page";
import { AboutPage } from "../components/about/about-page";
import { AchievementsPage } from "../components/achievements/achievements-page";
import { ContactPage } from "../components/contact/contact-page";
import { ResumePage } from "../components/resume/resume-page";
import { SkillsPage } from "../components/skills/skills-page";
import { createDynamicColorRecord } from "../lib/dynamic-colors";
import { materialShapes, shapeChange, shapeOutline, shapePath } from "../lib/shapes/material-shapes";

const TURN = Math.PI * 2;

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

function contrast(...colors: string[]) {
  const [light, dark] = colors.map((hex) => hex.slice(1).match(/.{2}/g)!.map((value) => parseInt(value, 16) / 255).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
    .map(([red, green, blue]) => 0.2126 * red + 0.7152 * green + 0.0722 * blue).sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

test("the words on the color, on the form and on the buttons can be read in every palette", () => {
  const read = (file: string) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");
  const themes = read("styles/themes.css");
  const roles = (start: string) => Object.fromEntries([...themes.split(start)[1].split("}")[0].matchAll(/--color-([\w-]+): (#\w{6});/g)].map(([, role, hex]) => [role, hex]));
  const palettes: { theme: string; palette: string; colors: Record<string, string> }[] = [
    { theme: "light", palette: "default", colors: roles("\n:root {") },
    { theme: "dark", palette: "default", colors: { ...roles("\n:root {"), ...roles('\n:root[data-theme="dark"] {') } },
    ...["#006A60", "#B3261E", "#6750A4", "#FFD600", "#111111", "#00C853"].flatMap((seed) => {
      const record = createDynamicColorRecord(seed)!;
      return (["light", "dark"] as const).map((theme) => ({ theme, palette: "seed", colors: record[theme] as Record<string, string> }));
    }),
  ];
  const rules: { root: string; page: string; pair: Record<string, string> }[] = [];
  postcss.parse(read("styles/stage.css")).walkRules((rule) => {
    const pair = Object.fromEntries((rule.nodes ?? []).flatMap((node) => node.type === "decl" && /^--(?:on-)?(?:stage|form)$/.test(node.prop) ? [[node.prop, node.value.match(/^var\(--color-([\w-]+)\)$/)![1]]] : []));
    if (!Object.keys(pair).length) return;
    const selector = `${(rule.parent as Rule).selector ?? ""} ${rule.selector}`;
    rules.push({ root: selector, page: selector.match(/data-stage="(\w+)"/)![1], pair });
  });
  const applies = (root: string, theme: string, palette: string) =>
    (!/(?<!:not\(\[)data-theme="dark"/.test(root) || theme === "dark") && (!root.includes(':not([data-theme="dark"])') || theme !== "dark") && (!root.includes('data-color-palette="seed"') || palette === "seed");
  for (const { theme, palette, colors } of palettes) for (const page of Object.keys(pages)) {
    const pair = Object.assign({}, ...rules.filter((rule) => rule.page === page && applies(rule.root, theme, palette)).map((rule) => rule.pair));
    const [stage, onStage, form, onForm] = ["--stage", "--on-stage", "--form", "--on-form"].map((name) => colors[pair[name]]);
    assert.ok(contrast(stage, onStage) >= 4.5, `${page}: words on the color, ${theme} ${palette} ${stage}`);
    assert.ok(contrast(form, onForm) >= 4.5, `${page}: what is on the form, ${theme} ${palette} ${form}`);
    assert.ok(contrast(stage, form) >= 1.2, `${page}: the form on the color, ${theme} ${palette} ${stage} ${form}`);
  }
});
