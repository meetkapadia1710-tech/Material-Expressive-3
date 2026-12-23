import assert from "node:assert/strict";
import test from "node:test";
import React, { Suspense } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { HeldPage, holdNoPage, holdPage } from "../components/motion/held-page";
import { historyScript } from "../lib/bootstrap-scripts";
import { projectBetween, projectPart } from "../lib/shared-project";

const later = () => new Promise((resolve) => setTimeout(resolve, 20));

test("a project opens from Home and from the list, and closes into them", () => {
  assert.equal(projectBetween("/projects", "/projects/hindsight"), "hindsight");
  assert.equal(projectBetween("/", "/projects/hindsight"), "hindsight");
  assert.equal(projectBetween("/projects/hindsight", "/projects"), "hindsight");
  assert.equal(projectBetween("/projects/hindsight", "/"), "hindsight");
  for (const [from, to] of [["/projects/hindsight", "/projects/repograde"], ["/projects", "/about"], ["/about", "/projects/hindsight"], ["/", "/projects"]]) {
    assert.equal(projectBetween(from, to), null, `${from} to ${to}`);
  }
  assert.deepEqual(projectPart("hindsight", "title"), { "data-project": "hindsight", "data-part": "title" });
});

/** Draws a page the way the router does, and says when it is done. */
function draw(path: string) {
  const page = { done: false };
  void prerenderToNodeStream(<Suspense><h1>New page</h1><HeldPage path={path} /></Suspense>).then(() => { page.done = true; });
  return page;
}

test("a new page is drawn first and waits until it is let in", async (t) => {
  const before = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", { value: { setTimeout: () => 0 }, configurable: true });
  t.after(() => { holdNoPage(); if (before) Object.defineProperty(globalThis, "window", before); else Reflect.deleteProperty(globalThis, "window"); });
  let told = 0;
  const letIn = holdPage("/about", () => { told += 1; });
  const page = draw("/about");
  await later();
  assert.deepEqual([told, page.done], [1, false], "it is drawn, and it waits");
  letIn();
  await later();
  assert.equal(page.done, true);
  holdPage("/about", () => { told += 1; });
  const elsewhere = draw("/skills");
  await later();
  assert.deepEqual([told, elsewhere.done], [1, true], "another page is not held back");
  holdNoPage();
  const free = draw("/about");
  await later();
  assert.equal(free.done, true, "nor is one that nobody holds any more");
});

test("the history script goes first on the way back and gives section links their page", () => {
  const listeners: Record<string, (event?: unknown) => void> = {};
  let stopsPage = false;
  let asked: unknown;
  const history = { state: { page: "projects" } as unknown, replaceState(state: unknown) { this.state = state; } };
  const location = { pathname: "/projects" };
  new Function("addEventListener", "dispatchEvent", "CustomEvent", "history", "location", historyScript)(
    (type: string, listener: () => void) => { listeners[type] = listener; },
    (event: { type: string; options: { detail: unknown } }) => { asked = [event.type, event.options.detail]; return !stopsPage; },
    class { type: string; options: unknown; constructor(type: string, options: unknown) { this.type = type; this.options = options; } },
    history, location,
  );
  let stopped = 0;
  const back = { hasUAVisualTransition: true, stopImmediatePropagation: () => { stopped += 1; } };
  listeners.popstate(back);
  assert.deepEqual([asked, stopped], [["portfolio:history", true], 0]);
  stopsPage = true;
  listeners.popstate(back);
  assert.equal(stopped, 1, "the motion runtime sends it again later");

  // A link within the page: the browser makes an entry without a state.
  listeners.click();
  history.state = null;
  listeners.hashchange();
  assert.deepEqual(history.state, { page: "projects" });
  // On another page that state would be the wrong page.
  listeners.click();
  history.state = null;
  location.pathname = "/about";
  listeners.hashchange();
  assert.equal(history.state, null);
});
