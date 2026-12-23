import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { addToast } from "../components/interface-controls";
import { DialogSource, openFromSource, startFrom } from "../lib/grow-from-source";
import { mountScrollReveals } from "../lib/scroll-reveal";
import { SheetDrag, leavesOnRelease, releaseSpeed } from "../lib/sheet-drag";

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

test("letting go keeps the finger's speed, and a finger at rest has none", () => {
  const samples = [0, 16, 32, 48].map((time) => ({ time, y: time * 2 }));
  assert.equal(releaseSpeed(samples, 50), 2000);
  assert.equal(releaseSpeed(samples, 200), 0);
  assert.equal(releaseSpeed([{ y: 4, time: 10 }], 12), 0);
  assert.equal(releaseSpeed([{ y: 200, time: 0 }, { y: 180, time: 50 }, { y: 160, time: 100 }], 150), -400, "a busy phone reports the finger rarely");
});

test("a sheet leaves when it is pulled far or thrown down, never when it is thrown up", () => {
  assert.equal(leavesOnRelease(100, 0), true);
  assert.equal(leavesOnRelease(20, 1200), true);
  assert.equal(leavesOnRelease(20, 0), false);
  assert.equal(leavesOnRelease(300, -900), false);
  assert.equal(leavesOnRelease(0, 1200), false, "a flick on a sheet that did not move");
});

/** Plays the browser's part: `run` lets the animation that was handed over go on. */
function sheetFixture() {
  let playing: { frames: number[]; duration: number; currentTime: number; onfinish: (() => void) | null; cancel: () => void } | null = null;
  const style = { translate: "", removeProperty: () => { style.translate = ""; } };
  const sheet = {
    open: true, offsetHeight: 400, dataset: {} as Record<string, string>, style,
    close: () => { sheet.open = false; },
    animate: ({ translate }: { translate: string[] }, { duration }: { duration: number }) => {
      const animation = { frames: translate.map((value) => Number.parseFloat(value.split(" ")[1])), duration, currentTime: 0, onfinish: null, cancel: () => { playing = null; } };
      playing = animation;
      return animation;
    },
  };
  let left = 0;
  const before = Object.getOwnPropertyDescriptor(globalThis, "matchMedia");
  Object.defineProperty(globalThis, "matchMedia", { value: () => ({ matches: false }), configurable: true });
  return {
    sheet, left: () => left,
    drag: new SheetDrag(sheet as unknown as HTMLDialogElement, () => { left += 1; }),
    offset: () => playing ? playing.frames[Math.round(playing.currentTime / 16)] : Number.parseFloat(style.translate.split(" ")[1] ?? "0"),
    run: (ms: number) => { if (!playing) return; playing.currentTime = Math.min(playing.duration, playing.currentTime + ms); if (playing.currentTime === playing.duration) playing.onfinish?.(); },
    restore: () => { if (before) Object.defineProperty(globalThis, "matchMedia", before); else delete (globalThis as Record<string, unknown>).matchMedia; },
  };
}

test("a sheet let go early settles back and leaves nothing behind", () => {
  const { drag, sheet, offset, run, left, restore } = sheetFixture();
  try {
    drag.hold(100, 0);
    drag.move(150, 16);
    assert.equal(offset(), 50);
    drag.release(400);
    assert.equal(sheet.style.translate, "0 0px", "under the animation it already rests, or it would slide twice");
    run(48);
    assert.ok(offset() < 50 && offset() > 0);
    run(2000);
    assert.deepEqual([sheet.open, left(), sheet.style.translate, sheet.dataset], [true, 0, "", {}]);
  } finally { restore(); }
});

test("a thrown sheet goes on at the finger's speed and can be caught where it is", () => {
  const { drag, sheet, offset, run, left, restore } = sheetFixture();
  try {
    drag.hold(100, 0);
    for (const time of [16, 32, 48]) drag.move(100 + time * 1.5, time);
    drag.release(50);
    assert.equal(left(), 1);
    assert.ok("leaving" in sheet.dataset);
    const start = offset();
    run(16);
    // The finger moved 24px a frame. The spring adds to that, and never starts from a standstill.
    assert.ok(offset() - start >= 24 && offset() - start < 48, `first frame: ${offset() - start}`);
    run(48);
    const caught = offset();
    drag.hold(500, 200);
    assert.ok(!("leaving" in sheet.dataset));
    drag.move(500, 216);
    assert.ok(Math.abs(offset() - caught) < 0.11, "no jump under the finger");
    drag.move(500 - caught + 20, 232);
    assert.ok(Math.abs(offset() - 20) < 0.11);
    drag.release(400);
    run(2000);
    assert.equal(sheet.open, true, "brought back, it stays");
    drag.hold(100, 1000);
    for (const time of [16, 32, 48]) drag.move(100 + time * 3, 1000 + time);
    drag.release(1050);
    run(2000);
    assert.deepEqual([sheet.open, sheet.style.translate, sheet.dataset], [false, "", {}]);
  } finally { restore(); }
});

test("a cancelled touch never closes a sheet", () => {
  const { drag, sheet, run, left, restore } = sheetFixture();
  try {
    drag.hold(100, 0);
    drag.move(400, 16);
    drag.release(20, true);
    run(2000);
    assert.deepEqual([sheet.open, left()], [true, 0]);
  } finally { restore(); }
});

test("two toasts fit, a third sends the oldest away, and a message is never there twice", () => {
  const open = (toasts: ReturnType<typeof addToast>) => toasts.filter((toast) => toast.open).map((toast) => toast.message);
  const two = addToast(addToast([], 1, "Copied"), 2, "Saved");
  assert.deepEqual(open(two), ["Copied", "Saved"]);
  assert.deepEqual(open(addToast(two, 3, "Sent")), ["Saved", "Sent"]);
  assert.deepEqual(open(addToast(two, 3, "Copied")), ["Saved", "Copied"]);
  assert.equal(addToast(two, 3, "Sent").length, 3, "the oldest is still there while it leaves");
});
