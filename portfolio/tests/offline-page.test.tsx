import "./css-modules";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NotFound from "../app/not-found";
import { siteCopy } from "../content/profile";
import { createDynamicColorRecord } from "../lib/dynamic-colors";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8").replaceAll("\r\n", "\n");
const page = read("public/offline.html");
const copy = siteCopy.notFound;

test("the offline page carries the site's own colors, shapes and sizes", () => {
  const themes = read("styles/themes.css");
  const shapes = read("styles/shapes.css");
  const [light, dark] = [":root {", ':root[data-theme="dark"] {'].map((start) => themes.split(start)[1].split("}")[0]);
  const colors = [...page.matchAll(/--color-([\w-]+): light-dark\((#\w{6}), (#\w{6})\);/g)];
  assert.equal(colors.length, 9);
  for (const [, role, day, night] of colors) {
    assert.ok(light.includes(`--color-${role}: ${day};`), `light ${role}`);
    assert.ok(dark.includes(`--color-${role}: ${night};`), `dark ${role}`);
  }
  for (const name of ["polygon-cookie", "curve-cookie", "curve-clover"]) {
    const [value] = [...shapes.matchAll(new RegExp(`--shape-${name}: ((?:polygon|shape)\\(.*\\));`, "g"))].map((match) => match[1]);
    assert.ok(value && page.includes(value), name);
  }
  const type = read("styles/typography.css");
  for (const size of ["clamp(42px, 5.8vw, 78px)", "clamp(2.25rem, 8vw, 2.875rem)"]) assert.ok(page.includes(size) && type.includes(size), size);
  assert.ok(page.includes("clamp(200px, 32vw, 288px)") && read("styles/kit.css").includes("clamp(200px, 32vw, 288px)"));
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
