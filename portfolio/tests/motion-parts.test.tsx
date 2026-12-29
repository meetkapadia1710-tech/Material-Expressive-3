import test, { type TestContext } from "node:test";
import assert from "node:assert/strict";
import type { MouseEvent } from "react";
import { readFileSync } from "node:fs";
import { addToast } from "../components/interface-controls";
import { playMotion } from "../components/motion/motion-tokens";
import { DialogSource, canBeSeen, openFromSource, startFrom } from "../lib/grow-from-source";
import { mountScrollReveals } from "../lib/scroll-reveal";
import { SheetDrag, leavesOnRelease, releaseSpeed } from "../lib/sheet-drag";
import { comeBack, restBehind } from "../lib/page-arrival";
import { ignoreEcho, showDialog } from "../lib/show-dialog";
import { mountSeenMarks } from "../lib/when-seen";

const css = (file: string) => readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\r\n/g, "\n");
const screen = { width: 1000, height: 800 };
const dialog = { left: 220, top: 100, width: 560, height: 600 };

/** Stands in for parts of the browser until the test is over. */
function stub(t: TestContext, globals: Record<string, unknown>) {
  for (const [name, value] of Object.entries(globals)) {
    const before = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
    t.after(() => before ? Object.defineProperty(globalThis, name, before) : Reflect.deleteProperty(globalThis, name));
  }
}

test("a motion takes as long as its token says, also after the build has shortened it", (t) => {
  const tokens: Record<string, string> = { "--written": "350ms cubic-bezier(.42, 1.67, .21, .9)", "--built": ".35s cubic-bezier(.42,1.67,.21,.9)" };
  stub(t, { document: {}, getComputedStyle: () => ({ getPropertyValue: (token: string) => tokens[token] }) });
  const played: KeyframeAnimationOptions[] = [];
  const element = { animate: (_: PropertyIndexedKeyframes, options: KeyframeAnimationOptions) => played.push(options) } as unknown as Element;
  Object.keys(tokens).forEach((token) => playMotion(element, { opacity: [0, 1] }, token));
  assert.deepEqual(played.map(({ duration }) => duration), [350, 350]);
  assert.ok(played.every(({ easing }) => easing?.startsWith("cubic-bezier(") && easing.endsWith(")")));
});

test("a dialog starts exactly in the form of what was pressed", () => {
  for (const source of [{ left: 20, top: 40, width: 280, height: 200 }, { left: 700, top: 500, width: 140, height: 48 }, { left: 10, top: 300, width: 900, height: 90 }]) {
    const { x, y, scaleX, scaleY } = startFrom(source, dialog);
    const [width, height] = [dialog.width * scaleX, dialog.height * scaleY];
    const drawn = { left: dialog.left + dialog.width / 2 + x - width / 2, top: dialog.top + dialog.height / 2 + y - height / 2, width, height };
    for (const side of ["left", "top", "width", "height"] as const) assert.ok(Math.abs(drawn[side] - source[side]) < 0.001, `${side} of ${JSON.stringify(source)}`);
  }
});

test("a dialog that shows the pressed picture itself starts exactly on it", () => {
  // The frame is wider than the picture, so the picture fills its height: 640 × 400 in 700 × 400, 20px above the middle.
  const frame = { left: 150, top: 180, width: 700, height: 400 };
  const place = { left: 100, top: 100, width: 800, height: 600 };
  const start = startFrom({ left: 40, top: 500, width: 160, height: 100 }, place, frame);
  assert.deepEqual(start, { x: -380, y: 155, scaleX: 0.25, scaleY: 0.25 });
  // Scaled around the middle of the dialog, the middle of the frame comes to lie on the middle of the picture.
  assert.equal(500 + start.x + start.scaleX * 0, 40 + 160 / 2);
  assert.equal(400 + start.y + start.scaleY * -20, 500 + 100 / 2);
});

test("a dialog grows from nothing that is hidden or off the screen", () => {
  for (const source of [
    { left: 0, top: 0, width: 0, height: 0 },
    { left: 20, top: -240, width: 280, height: 200 },
    { left: 20, top: 800, width: 280, height: 200 },
    { left: 1000, top: 40, width: 280, height: 200 },
    { left: -300, top: 40, width: 280, height: 200 },
  ]) assert.equal(canBeSeen(source, screen), false);
  assert.ok(canBeSeen({ left: 990, top: 790, width: 280, height: 200 }, screen));
});

test("where a dialog starts counts for one opening only", (t) => {
  stub(t, { matchMedia: () => ({ matches: false }), document: { querySelector: () => null, querySelectorAll: () => [] } });
  const dataset: Record<string, string> = {};
  const starts: unknown[] = [];
  let opened = 0;
  const growing = { transitionProperty: "transform", effect: { setKeyframes: ({ transform }: { transform: string[] }) => starts.push(transform) } };
  const place = { offsetLeft: dialog.left, offsetTop: dialog.top, offsetWidth: dialog.width, offsetHeight: dialog.height };
  const element = { ...place, dataset, getAnimations: () => [{ transitionProperty: "opacity" }, growing], addEventListener: () => undefined, showModal: () => { opened += 1; } } as unknown as HTMLDialogElement;
  const source = new DialogSource();
  source.box = { left: 20, top: 40, width: 280, height: 200 };
  openFromSource(element, source);
  assert.ok("grow" in dataset);
  assert.deepEqual(starts, [["translate(-340.0px, -260.0px) scale(0.5000, 0.3333)", "none"]]);
  delete dataset.grow;
  openFromSource(element, source);
  assert.ok(!("grow" in dataset), "opened another way, it opens the usual way");
  assert.deepEqual([opened, starts.length], [2, 1]);
});

/** Plays the browser's part: items get a distance from the top of an 800px high screen. */
function revealFixture(reduced = false) {
  const view = new EventTarget();
  class Item {
    dataset: Record<string, string> = {};
    order = "";
    style = { setProperty: (_: string, value: string) => { this.order = value; }, removeProperty: () => { this.order = ""; } };
  }
  type Report = (entries: { target: Item; isIntersecting: boolean; boundingClientRect: { top: number; height: number } }[]) => void;
  class Observer {
    static all: Observer[] = [];
    items = new Set<Item>();
    reach: number;
    constructor(public report: Report, options?: { rootMargin: string }) { this.reach = options ? 1600 : 800; Observer.all.push(this); }
    observe(item: Item) { this.items.add(item); }
    unobserve(item: Item) { this.items.delete(item); }
    disconnect() { this.items.clear(); }
  }
  const items = Array.from({ length: 4 }, () => new Item());
  const root = Object.assign(new EventTarget(), {
    querySelector: () => items[0],
    querySelectorAll: (selector: string) => selector.includes("ready") ? items.filter((item) => "revealReady" in item.dataset) : items,
  });
  const globals = {
    innerHeight: 800, IntersectionObserver: Observer, matchMedia: () => ({ matches: reduced }),
    addEventListener: view.addEventListener.bind(view), removeEventListener: view.removeEventListener.bind(view),
  };
  const before = Object.keys(globals).map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)] as const);
  for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  const stop = mountScrollReveals(root as unknown as HTMLElement);
  return {
    items, states: () => items.map((item) => item.dataset.revealReady), watched: () => Observer.all.flatMap(({ items }) => [...items]),
    scroll: () => view.dispatchEvent(new Event("scroll")),
    /** `null`: the item is in a section that the browser still skips. */
    show: (...tops: (number | null)[]) => Observer.all.forEach((observer) => observer.report([...observer.items].map((target) => {
      const top = tops[items.indexOf(target)];
      return { target, isIntersecting: top !== null && top < observer.reach && top > -200, boundingClientRect: { top: top ?? 0, height: top === null ? 0 : 200 } };
    }))),
    end: (item: Item) => { const event = Object.assign(new Event("animationend"), { animationName: "m3-reveal" }); Object.defineProperty(event, "target", { value: item }); root.dispatchEvent(event); },
    restore: () => { stop(); for (const [key, old] of before) { if (old) Object.defineProperty(globalThis, key, old); else delete (globalThis as Record<string, unknown>)[key]; } },
  };
}

test("reveals wait for the first scroll and leave the first screen alone", () => {
  const f = revealFixture();
  assert.equal(f.watched().length, 0);
  f.scroll();
  f.show(300, 1200, 4000, null);
  assert.deepEqual(f.states(), [undefined, "", undefined, undefined], "only what is out of sight, but near, moves down");
  assert.deepEqual(new Set(f.watched()), new Set(f.items.slice(1)), "the first screen is never looked at again, a skipped section is");
  f.restore();
  assert.deepEqual(f.states(), [undefined, undefined, undefined, undefined], "nothing stays behind after a page change");
});

test("an item that leaves the screen while it rises is in place at once", () => {
  const f = revealFixture();
  f.scroll();
  f.show(300, 900, 950, 1000);
  f.show(100, 700, 750, 790);
  assert.deepEqual(f.states(), [undefined, "in", "in", "in"]);
  f.show(-900, -300, 60, 850);
  assert.deepEqual(f.states(), [undefined, undefined, "in", undefined], "above the screen and below it");
  assert.deepEqual(f.watched(), [f.items[2]]);
  f.end(f.items[2]);
  f.show(100, 700, 750, 790);
  assert.deepEqual(f.states(), [undefined, undefined, undefined, undefined], "never a second time");
  f.restore();
});

test("items that come in together rise one after the other, once", () => {
  const f = revealFixture();
  f.scroll();
  f.show(300, 1200, 1200, 1500);
  f.show(-100, 780, 780, 1100);
  assert.deepEqual(f.states(), [undefined, "in", "in", ""]);
  assert.deepEqual(f.items.map((item) => item.order), ["", "0", "1", ""]);
  f.end(f.items[1]);
  assert.ok(!("revealReady" in f.items[1].dataset) && !f.items[1].order);
  f.show(300, 1200, 1200, -900);
  assert.deepEqual(f.states(), [undefined, undefined, undefined, undefined], "scrolling back does not repeat it, and what was jumped over just stands there");
  f.restore();
});

test("with reduced motion nothing is prepared to rise", () => {
  const f = revealFixture(true);
  f.scroll();
  assert.equal(f.watched().length, 0);
  f.restore();
});

test("what moves once when it is seen waits until the page is at rest", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const view = new EventTarget();
  const reports: ((entries: { isIntersecting: boolean }[]) => void)[] = [];
  const watching = new Set<object>();
  class Observer {
    constructor(report: (typeof reports)[number]) { reports.push(report); }
    observe() { watching.add(this); }
    disconnect() { watching.delete(this); }
  }
  stub(t, {
    IntersectionObserver: Observer, window: view, addEventListener: view.addEventListener.bind(view), removeEventListener: view.removeEventListener.bind(view),
    document: { documentElement: { dataset: { introPending: "true" } } },
  });
  const items = [{ dataset: { seen: "false" } }, { dataset: { seen: "false" } }];
  const seen = () => items.map(({ dataset }) => dataset.seen);
  const stop = mountSeenMarks({ querySelectorAll: () => items } as unknown as HTMLElement);
  assert.equal(watching.size, 0, "nobody sees it under the loader");
  view.dispatchEvent(new Event("portfolio-intro-finish"));
  assert.equal(watching.size, 2);
  reports[0]([{ isIntersecting: true }]);
  t.mock.timers.tick(100);
  view.dispatchEvent(new Event("scroll"));
  t.mock.timers.tick(100);
  assert.deepEqual(seen(), ["false", "false"], "the page still scrolls");
  t.mock.timers.tick(20);
  assert.deepEqual(seen(), ["true", "false"]);
  assert.equal(watching.size, 1, "once seen, it is never looked at again");
  reports[1]([{ isIntersecting: true }]);
  reports[1]([{ isIntersecting: false }]);
  t.mock.timers.tick(500);
  assert.deepEqual(seen(), ["true", "false"], "only passed by");
  reports[1]([{ isIntersecting: true }]);
  stop();
  t.mock.timers.tick(500);
  assert.deepEqual([...seen(), watching.size], ["true", "false", 0], "nothing runs on after a page change");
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
  for (const part of ['[data-pointer-effect="lean"], [data-lean-hold]', '[data-pointer-effect="card"] > [data-light]']) assert.ok(mouse.includes(part), part);
  assert.match(mouse, /> \[data-light\] \{[^}]*z-index: -1/);
  assert.match(pointer, /^\s*\[data-light\] \{ display: none; \}/);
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

test("behind a dialog only what a phone does not show rests, and it comes back", (t) => {
  let large = false;
  const part = (top: number, height = 400) => ({ dataset: { here: "" }, getBoundingClientRect: () => ({ top, bottom: top + height }) });
  const parts = [part(-2000), part(-450), part(0), part(860), part(900)];
  const root = { dataset: {} as Record<string, string> };
  const like = (selector: string) => parts.filter(({ dataset }) => selector.includes(`data-here="${dataset.here}"`));
  stub(t, {
    window: globalThis, innerHeight: 800, matchMedia: () => ({ matches: large }), requestIdleCallback: () => 0,
    addEventListener: () => undefined, removeEventListener: () => undefined, setTimeout: () => 0,
    document: { documentElement: root, querySelector: (selector: string) => like(selector)[0] ?? null, querySelectorAll: like },
  });
  restBehind();
  assert.deepEqual(parts.map(({ dataset }) => dataset.here), ["resting", "", "", "", "resting"], "what reaches over its edge may still be seen");
  comeBack();
  assert.deepEqual(parts.map(({ dataset }) => dataset.here), ["back", "", "", "", "back"]);
  for (const { dataset } of parts) dataset.here = "";
  large = true;
  restBehind();
  assert.ok(parts.every(({ dataset }) => dataset.here === ""), "on a large screen nothing rests");
});

test("the second click of a double click presses nothing in the dialog it opened", (t) => {
  stub(t, { matchMedia: () => ({ matches: true }) });
  let now = 1000;
  t.mock.method(performance, "now", () => now);
  let press: (event: { pointerType: string }) => void = () => {};
  const dialog = { showModal: () => undefined, addEventListener: (type: string, listener: typeof press) => { if (type === "pointerdown") press = listener; } } as unknown as HTMLDialogElement;
  const passes = (detail: number, pointerType: string, timeStamp = now) => {
    let stopped = 0;
    if (detail) press({ pointerType });
    // The click itself is always one of a mouse, as in Safari.
    ignoreEcho({ detail, timeStamp, currentTarget: dialog, nativeEvent: { pointerType: "mouse" }, preventDefault: () => { stopped += 1; }, stopPropagation: () => { stopped += 1; } } as unknown as MouseEvent<HTMLDialogElement>);
    assert.ok(stopped === 0 || stopped === 2);
    return stopped === 0;
  };
  showDialog(dialog);
  now += 200;
  assert.equal(passes(2, "mouse"), false);
  assert.equal(passes(1, "touch"), false, "a finger counts every tap as the first");
  assert.equal(passes(1, "mouse"), true, "a quick click somewhere else is meant");
  assert.equal(passes(0, ""), true, "a key is meant");
  now += 150;
  assert.deepEqual([passes(2, "mouse"), passes(1, "touch")], [false, true]);
  now += 150;
  assert.equal(passes(2, "mouse"), true);
  assert.equal(passes(2, "mouse", 1200), false, "a busy device answers late, but it was the second half all the same");
});
