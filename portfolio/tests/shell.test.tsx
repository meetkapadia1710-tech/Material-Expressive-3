import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { Icon } from "../components/icon";
import { barDestinations, destinations, isCurrentDestination, moreDestinations } from "../components/shell/destinations";
import { SiteFooter } from "../components/site-footer";
import { navigation } from "../content/profile";
import { sampleEdge } from "../lib/shapes/navigation-indicator";

test("header, rail, bar and More sheet share one set of labels and icons", () => {
  assert.deepEqual(destinations.map(({ href, label }) => ({ href, label })), navigation.map(({ href, label }) => ({ href, label })));
  for (const { href, label, icon } of [...barDestinations, ...moreDestinations]) {
    const shared = destinations.find((destination) => destination.href === href);
    if (shared) assert.deepEqual({ label, icon }, { label: shared.label, icon: shared.icon });
    else assert.equal(href, "/resume");
  }
  const reachable = new Set([...barDestinations, ...moreDestinations].map(({ href }) => href));
  assert.ok(destinations.every(({ href }) => reachable.has(href)), "every destination is in the bar or behind More");
});

test("every navigation icon has a filled form for the selected state", () => {
  for (const icon of [...destinations.map((destination) => destination.icon), "more" as const]) {
    assert.match(renderToStaticMarkup(<Icon name={icon} filled />), /fill="currentColor"/, icon);
  }
});

test("a destination stays selected on its inner pages, and Home only on itself", () => {
  assert.equal(isCurrentDestination("/projects/repograde", "/projects"), true);
  assert.equal(isCurrentDestination("/projects", "/"), false);
  assert.equal(isCurrentDestination("/projects-old", "/projects"), false);
});

test("the indicator's edges land on target, barely overshoot, and keep their speed when redirected", () => {
  const edge = { from: 0, velocity: 0, to: 400, stiffness: 380 };
  assert.equal(sampleEdge(edge, 0).value, 0);
  assert.ok(Math.abs(sampleEdge(edge, 0.65).value - 400) < 1);
  const peak = Math.max(...Array.from({ length: 65 }, (_, index) => sampleEdge(edge, index / 100).value));
  assert.ok(peak > 400 && peak < 408, `peak ${peak}`);
  const mid = sampleEdge(edge, 0.12);
  const redirected = sampleEdge({ from: mid.value, velocity: mid.velocity, to: 0, stiffness: 200 }, 0);
  assert.ok(Math.abs(redirected.value - mid.value) < 1e-9 && Math.abs(redirected.velocity - mid.velocity) < 1e-6);
});

test("the footer keeps its links and names its group", () => {
  const html = renderToStaticMarkup(<SiteFooter />);
  assert.match(html, /<nav aria-labelledby="footer-links-title">/);
  for (const text of ["GitHub", "LinkedIn", "Email", "Find me elsewhere"]) assert.ok(html.includes(text), text);
  assert.equal((html.match(/<a /g) ?? []).length, 3);
  assert.equal((html.match(/<button/g) ?? []).length, 1);
});
