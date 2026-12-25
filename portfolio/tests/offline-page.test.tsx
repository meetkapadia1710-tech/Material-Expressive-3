import "./css-modules";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NotFound from "../app/not-found";
import { siteCopy } from "../content/profile";
import { createDynamicColorRecord } from "../lib/dynamic-colors";
import { shapeChange } from "../lib/shapes/material-shapes";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8").replaceAll("\r\n", "\n");
const page = read("public/offline.html");
const copy = siteCopy.notFound;

test("the offline page carries the site's own colors, forms and sizes", () => {
  const themes = read("styles/themes.css");
  const [light, dark] = [":root {", ':root[data-theme="dark"] {'].map((start) => themes.split(start)[1].split("}")[0]);
  const colors = [...page.matchAll(/--color-([\w-]+): light-dark\((#\w{6}), (#\w{6})\);/g)];
  assert.equal(colors.length, 5);
  for (const [, role, day, night] of colors) {
    assert.ok(light.includes(`--color-${role}: ${day};`), `light ${role}`);
    assert.ok(dark.includes(`--color-${role}: ${night};`), `dark ${role}`);
  }
  // The pair of the 404 page, in the light and in the dark.
  const stage = read("styles/stage.css");
  const pairs = [...stage.matchAll(/data-stage="lost"\] +\{ (--stage.*?) \}/g)].map(([, pair]) => [...pair.matchAll(/(--[\w-]+): var\((--color-[\w-]+)\);/g)]);
  assert.equal(pairs.length, 2);
  pairs[0].forEach(([, name, day], index) => assert.ok(page.includes(`${name}: light-dark(var(${day}), var(${pairs[1][index][2]}));`), name));
  const notFound = read("app/not-found.tsx").match(/form="(\w+)" change="(\w+)"/)!;
  const [rest, turned] = shapeChange(notFound[1] as "flower", notFound[2] as "flower");
  assert.ok(page.includes(`--rest: ${rest};`) && page.includes(`--turned: ${turned};`));
  const type = read("styles/typography.css");
  for (const size of ["clamp(50px, 8.05vw, 116px)", "clamp(2.125rem, 11.3vw, 2.875rem)"]) assert.ok(page.includes(size) && type.includes(size), size);
  // This page is nothing but its panel, so `1cqi` is a hundredth of the panel's room here.
  const places = stage.replace(/calc\((-?[\d.]+) \* var\(--stage-unit\)\)/g, "$1cqi").replace(/(-?[\d.]+) \* var\(--stage-unit\)/g, "$1cqi");
  for (const place of ["top: -6cqi; right: -9cqi; width: 46cqi", "top: max(-18cqi, -72px); right: max(-20cqi, -80px); width: min(87cqi, 340px)"]) assert.ok(page.includes(place) && places.includes(place), place);
});

test("the offline page loads nothing and offers the same ways out as the 404 page", () => {
  assert.doesNotMatch(page, /<link|<img|src=|https?:/);
  for (const [, url] of page.matchAll(/url\(([^)]*)\)/g)) assert.match(url, /^data:font\/woff2;base64,/);
  const actions = [...page.matchAll(/<a href="([^"]*)">([^<]*)<\/a>/g)].map(([, href, label]) => [label, href]);
  assert.deepEqual(actions, [[copy.retry, ""], [copy.home, "/"], [copy.projects, "/projects"]]);
  const notFound = renderToStaticMarkup(<NotFound />);
  for (const [label, href] of actions) assert.match(notFound, new RegExp(`href="${href}"[^>]*>${label}<`), label);
  assert.equal(notFound.match(/<h1/g)?.length, 1);
});

test("the form of both pages leans toward the mouse, and a finger turns it into another one", () => {
  const notFound = renderToStaticMarkup(<NotFound />);
  assert.match(notFound, /<span class="stage-art" data-lean="24"><span class="stage-form"[^>]*><\/span><span class="stage-mark" data-lean-still="true">404<\/span><\/span>/);
  assert.match(page, /\.shape:hover \{ clip-path: var\(--turned\); \}/);

  const on: Record<string, (event: object) => void> = {};
  const pressed = new Set<string>();
  const shape = {
    style: { translate: "" },
    parentNode: { getBoundingClientRect: () => ({ left: 100, top: 100, width: 200, height: 200 }) },
    toggleAttribute: (name: string, force: boolean) => { if (force) pressed.add(name); else pressed.delete(name); },
    removeAttribute: (name: string) => pressed.delete(name),
  };
  const say = (type: string, x: number, more = {}) => { on[type]({ target: shape, clientX: x, clientY: 200, pointerType: "mouse", button: 0, ...more }); return [shape.style.translate, pressed.has("data-pressed")]; };
  const script = page.match(/<script>([\s\S]*)<\/script>/)?.[1] ?? "";
  new Function("document", "localStorage", "matchMedia", "addEventListener", script)({ documentElement: { style: { setProperty() {}, removeProperty() {} } }, querySelector: () => shape }, { getItem: () => null }, () => ({ matches: true }), (type: string, act: (event: object) => void) => { on[type] = act; });
  assert.deepEqual(say("pointermove", 300), ["12px 0px", false]);
  assert.deepEqual(say("pointerdown", 100), ["-12px 0px", true]);
  assert.deepEqual(say("pointerout", 90), ["", true]);
  assert.deepEqual(say("pointerup", 90, { target: null }), ["", false]);
  assert.deepEqual(say("pointerdown", 300, { button: 2 }), ["12px 0px", false]);
  assert.deepEqual(say("pointerdown", 300, { pointerType: "touch" }), ["", true]);
  assert.deepEqual(say("pointercancel", 300, { pointerType: "touch" }), ["", false]);
});

test("the offline page takes over the saved theme and colors, and ignores broken ones", () => {
  const script = page.match(/<script>([\s\S]*)<\/script>/)?.[1] ?? "";
  const run = (saved: Record<string, string>) => {
    const style: Record<string, string> = {};
    const documentElement = { style: { setProperty: (name: string, value: string) => { style[name] = value; }, removeProperty: (name: string) => { delete style[name]; }, set colorScheme(value: string) { style.colorScheme = value; } } };
    // A browser that cannot load fonts this way still shows the text.
    new Function("document", "localStorage", script)({ documentElement, fonts: { load: () => { throw new Error("no"); } } }, { getItem: (key: string) => saved[key] ?? null });
    return style;
  };
  const record = createDynamicColorRecord("#006A60")!;
  const teal = run({ "portfolio-theme": "dark", "portfolio-color-palette": JSON.stringify({ ...record, mode: "seed" }) });
  assert.equal(teal.colorScheme, "dark");
  assert.equal(teal["--color-primary"], `light-dark(${record.light.primary},${record.dark.primary})`);
  assert.deepEqual(run({}), {});
  assert.deepEqual(run({ "portfolio-theme": "system", "portfolio-color-palette": '{"mode":"default"}' }), {});
  assert.deepEqual(run({ "portfolio-color-palette": "not json" }), {});
  assert.deepEqual(run({ "portfolio-color-palette": '{"mode":"seed","light":{"primary":"url(x)"},"dark":{"primary":"#000000"}}' }), {});
});
