import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DialogSource, openFromSource, startFrom } from "../lib/grow-from-source";
import { mountScrollReveals } from "../lib/scroll-reveal";

const css = (file: string) => readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\r\n/g, "\n");
const screen = { width: 1000, height: 800 };
const dialog = { left: 220, top: 100, width: 560, height: 600 };

test("a dialog starts in the middle of what was pressed, as wide as that", () => {
  assert.deepEqual(startFrom({ left: 20, top: 40, width: 280, height: 200 }, dialog, screen), { x: -340, y: -260, width: 280 });
  assert.deepEqual(startFrom({ left: 480, top: 380, width: 40, height: 40 }, dialog, screen), { x: 0, y: 0, width: 40 });
});

test("a dialog grows from nothing that is hidden or off the screen", () => {
  for (const source of [
    { left: 0, top: 0, width: 0, height: 0 },
    { left: 20, top: -240, width: 280, height: 200 },
    { left: 20, top: 800, width: 280, height: 200 },
    { left: 1000, top: 40, width: 280, height: 200 },
    { left: -300, top: 40, width: 280, height: 200 },
  ]) assert.equal(startFrom(source, dialog, screen), null);
});

test("where a dialog starts counts for one opening only", () => {
  const before = Object.getOwnPropertyDescriptor(globalThis, "matchMedia");
  Object.defineProperty(globalThis, "matchMedia", { value: () => ({ matches: false }), configurable: true });
  const values = new Map<string, string>();
  const dataset: Record<string, string> = {};
  let opened = 0;
  const dialog = { dataset, style: { setProperty: (name: string, value: string) => values.set(name, value) }, showModal: () => { opened += 1; } } as unknown as HTMLDialogElement;
  const source = new DialogSource();
  source.start = { x: -340, y: -260, width: 280 };
  openFromSource(dialog, source);
  assert.ok("grow" in dataset);
  assert.deepEqual([...values], [["--from-x", "-340.0px"], ["--from-y", "-260.0px"], ["--from-width", "280.0px"]]);
  delete dataset.grow;
  openFromSource(dialog, source);
  assert.ok(!("grow" in dataset), "opened another way, it opens the usual way");
  assert.equal(opened, 2);
  if (before) Object.defineProperty(globalThis, "matchMedia", before); else delete (globalThis as Record<string, unknown>).matchMedia;
});

function revealFixture(supported = true) {
  const view = new EventTarget();
  const observed = new Set<Item>();
  let report: (entries: { target: Item; isIntersecting: boolean; boundingClientRect: { top: number } }[]) => void = () => {};
  class Item { dataset: Record<string, string> = {}; }
  const items = [new Item(), new Item(), new Item()];
  const root = Object.assign(new EventTarget(), {
    querySelector: () => items[0],
    querySelectorAll: (selector: string) => selector.includes("ready") ? items.filter((item) => "revealReady" in item.dataset) : items,
  });
  const globals = {
    CSS: { supports: () => supported }, innerHeight: 800,
    addEventListener: view.addEventListener.bind(view), removeEventListener: view.removeEventListener.bind(view),
    IntersectionObserver: class { constructor(callback: typeof report) { report = callback; } observe(item: Item) { observed.add(item); } unobserve(item: Item) { observed.delete(item); } disconnect() { observed.clear(); } },
  };
  const before = Object.keys(globals).map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)] as const);
  for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  const stop = mountScrollReveals(root as unknown as HTMLElement);
  const restore = () => { stop(); for (const [key, old] of before) { if (old) Object.defineProperty(globalThis, key, old); else delete (globalThis as Record<string, unknown>)[key]; } };
  return { items, observed, scroll: () => view.dispatchEvent(new Event("scroll")), report: (tops: number[]) => report(items.map((target, i) => ({ target, isIntersecting: tops[i] < 1600, boundingClientRect: { top: tops[i] } }))), end: (item: Item) => { const event = Object.assign(new Event("animationend"), { animationName: "m3-reveal" }); Object.defineProperty(event, "target", { value: item }); root.dispatchEvent(event); }, restore };
}

test("reveals wait for the first scroll and leave the first screen alone", () => {
  const f = revealFixture();
  assert.equal(f.observed.size, 0);
  f.scroll();
  assert.equal(f.observed.size, 3);
  f.report([300, 1200, 4000]);
  assert.deepEqual(f.items.map((item) => "revealReady" in item.dataset), [false, true, false]);
  assert.deepEqual([...f.observed], [f.items[2]], "the first screen is not looked at again, what is far away still is");
  f.restore();
  assert.ok(f.items.every((item) => !("revealReady" in item.dataset)), "nothing stays behind after a page change");
});

test("a reveal runs once, and never without scroll timelines", () => {
  const f = revealFixture();
  f.scroll(); f.report([300, 1200, 4000]); f.end(f.items[1]);
  assert.ok(!("revealReady" in f.items[1].dataset) && !f.observed.has(f.items[1]));
  f.restore();
  const old = revealFixture(false);
  old.scroll();
  assert.equal(old.observed.size, 0);
  old.restore();
});

test("the moving parts are off with reduced motion and never fade text", () => {
  const motion = css("styles/motion.css");
  assert.match(motion, /@media screen and \(prefers-reduced-motion: no-preference\) \{\s*\[data-reveal-ready\]/);
  assert.match(motion, /@keyframes m3-reveal \{ from \{ translate: 0 32px; \} \}/);
  const kit = css("styles/kit.css");
  const group = kit.slice(kit.indexOf(".m3-group {"), kit.indexOf(".m3-list {"));
  assert.match(group, /^\.m3-group \{[^}]*\}\n@media \(prefers-reduced-motion: no-preference\) \{[\s\S]*\n\}\n\s*$/);
});

test("only a mouse can lean a shape or light a card, and the light stays under the text", () => {
  const pointer = css("styles/pointer.css");
  const mouse = pointer.slice(pointer.indexOf("@media (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)"), pointer.indexOf("\n}\n"));
  for (const part of ['[data-pointer-effect="lean"] > *', "[data-lean-still]", '[data-pointer-effect="card"]::after']) assert.ok(mouse.includes(part), part);
  assert.match(mouse, /\[data-pointer-effect="card"\]::after \{[^}]*z-index: -1/);
});
