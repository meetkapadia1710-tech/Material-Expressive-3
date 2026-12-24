"use client";

import { useCallback, useLayoutEffect, useRef } from "react";
import { playMotion } from "./motion-tokens";

const ITEM = "[data-motion-item]";
const LEAVING_STYLES = ["position", "inset", "width", "height", "margin"];
/** How small an item starts when it arrives, and ends when it leaves. */
const SMALL = 0.9;
/** Nearest first: an item sets off this much later per pixel between the top of the list and its old or new place. */
const LAG_MS_PER_PX = 0.12;
const MAX_LAG_MS = 120;

interface Point { x: number; y: number }
interface Look { left: number; top: number; width: number; height: number; scale: Point; opacity: number }
/** How an item starts: moved by this much, scaled around its middle, and drawn this much higher or lower than it was. What is inside it starts from there. */
interface Start { move: Point; scale: Point; middle: Point; delay: number; shift: number }
const NONE: Point = { x: 0, y: 0 };
const WHOLE: Point = { x: 1, y: 1 };
const STILL: Start = { move: NONE, scale: WHOLE, middle: NONE, delay: 0, shift: 0 };

/** What plays on an item. Asking the browser (`getAnimations`) would work out the styles again for each one. */
const playing = new WeakMap<HTMLElement, Animation[]>();

function play(item: HTMLElement, frames: PropertyIndexedKeyframes, token: string, delay = 0) {
  const animation = playMotion(item, frames, token, { delay, id: "item-motion" });
  playing.set(item, [...playing.get(item) ?? [], animation]);
  return animation;
}

const css = ({ x, y }: Point, by = 1) => `${x * by} ${y * by}`;
/** The top left corner of a box that is scaled around its middle. */
const corner = (box: Omit<Look, "scale" | "opacity">, scale: Point): Point => ({ x: box.left + box.width * (1 - scale.x) / 2, y: box.top + box.height * (1 - scale.y) / 2 });
/** The place in an outer item that is drawn at this point of the screen when it starts. */
const placeIn = ({ move, scale, middle }: Start, point: Point): Point => ({ x: (point.x - move.x - middle.x) / scale.x + middle.x, y: (point.y - move.y - middle.y) / scale.y + middle.y });

const isGround = (item: HTMLElement) => item.dataset.motionItem === "ground";

/** An item that keeps its form starts at its old size. One that is laid out in another way, or holds items, does not. A ground always does. */
function startScale(item: HTMLElement, from: Look, to: DOMRect, outer: Point, inside: boolean): Point {
  const x = from.width * from.scale.x / to.width / outer.x;
  const y = from.height * from.scale.y / to.height / outer.y;
  if (isGround(item)) return { x, y };
  return inside || y / x > 2 || y / x < 0.5 || item.querySelector(ITEM) ? from.scale : { x, y: x };
}

/** The items of the list, and before them what stands below it on the page, down to the footer: that keeps its distance. */
function movers(list: HTMLElement) {
  const below: Element[] = [];
  for (let box: Element | null = list; box && box !== document.body; box = box.parentElement) {
    for (let next = box.nextElementSibling; next; next = next.nextElementSibling) below.push(next);
  }
  return [...below, ...list.querySelectorAll(ITEM)] as HTMLElement[];
}

/** How an item is drawn right now, also halfway through a motion: its place and size without the scale. */
function lookAt(item: HTMLElement): Look {
  const { left, top, width, height } = item.getBoundingClientRect();
  if (!playing.get(item)?.some(({ playState }) => playState !== "finished")) return { left, top, width, height, scale: WHOLE, opacity: 1 };
  const style = getComputedStyle(item);
  const [x = 1, y = x] = style.scale.split(" ").map((part) => Number.parseFloat(part) || 1);
  return { left: left - width * (1 / x - 1) / 2, top: top - height * (1 / y - 1) / 2, width: width / x, height: height / y, scale: { x, y }, opacity: Number(style.opacity) };
}

/** Ends what still runs. An item that was leaving is hidden from here on. */
function settle(item: HTMLElement) {
  playing.get(item)?.forEach((animation) => animation.cancel());
  playing.delete(item);
  if (!("leaving" in item.dataset)) return;
  delete item.dataset.leaving;
  item.inert = false;
  LEAVING_STYLES.forEach((property) => item.style.removeProperty(property));
  for (let box = item.parentElement; box; box = box.parentElement) {
    if ("leavingInside" in box.dataset && !box.querySelector("[data-leaving]")) delete box.dataset.leavingInside;
  }
}

/** Inside an item that leaves now. What was on its way there stops where it is. */
const goesWithOuter = (item: HTMLElement) => !("leaving" in item.dataset) && Boolean(item.parentElement?.closest(`${ITEM}[hidden]`));

/** Hidden already, but drawn where it was, outside the layout, until it has shrunk and faded. */
function leave(item: HTMLElement, from: Look, outer: Start, origin: { left: number; top: number }, list: HTMLElement) {
  item.dataset.leaving = "";
  item.inert = true;
  const place = placeIn(outer, { x: from.left, y: from.top });
  const styles = ["absolute", `${place.y - origin.top}px auto auto ${place.x - origin.left}px`, `${from.width / outer.scale.x}px`, `${from.height / outer.scale.y}px`, "0"];
  LEAVING_STYLES.forEach((property, index) => item.style.setProperty(property, styles[index]));
  // Its group may be hidden too.
  for (let box = item.parentElement; box && box !== list; box = box.parentElement) box.dataset.leavingInside = "";
  play(item, { scale: [css(from.scale), css(from.scale, SMALL)] }, "--m3-spatial-fast");
  play(item, { opacity: [from.opacity, 0] }, "--m3-effects-fast").onfinish = () => settle(item);
}

/**
 * Filtering without a jump. The items stay mounted and only switch `hidden`.
 * Put `root` on what holds them and call `remember` right before the change. The items
 * that stay then travel to their new place as one group: up with the nearest to the top
 * first, down all at once. The others grow in or shrink away. A change halfway starts from
 * what is on the screen, so nothing waits in line. What stands below the list moves along.
 *
 * Items may contain items. If such an outer item has a background and changes its size, give
 * the background to a first child of its own, `data-motion-item="ground"`: it stretches while
 * the items travel. `root` is positioned and holds its margins in (a grid or `flow-root`); an
 * outer item is positioned.
 */
export function useItemMotion<T extends HTMLElement>() {
  const root = useRef<T>(null);
  const looks = useRef<Map<HTMLElement, Look> | null>(null);

  useLayoutEffect(() => {
    const list = root.current;
    const before = looks.current;
    looks.current = null;
    if (!list || !before) return;
    // Outer items come first. What is inside one already travels, appears or leaves with it.
    const items = movers(list);
    for (const item of items) {
      if (goesWithOuter(item)) playing.get(item)?.forEach((animation) => animation.pause());
      else settle(item);
    }
    // Read every new place first, then write, so the page is laid out once.
    const top = list.getBoundingClientRect();
    const after = new Map(items.map((item) => [item, item.getBoundingClientRect()]));
    const corners = new Map(items.filter(isGround).map((item) => [item, Number.parseFloat(getComputedStyle(item).borderTopLeftRadius)]));
    const near = (box: { top: number; height: number }, screens: number) => box.top + box.height > -innerHeight * screens && box.top < innerHeight * (1 + screens);
    const seen = (box: { top: number; height: number }) => near(box, 0.5);
    const lag = (...places: { left: number; top: number }[]) => Math.min(MAX_LAG_MS, ...places.map((place) => Math.hypot(place.left - top.left, place.top - Math.max(0, top.top)) * LAG_MS_PER_PX));
    const starts = new Map<Element, Start | null>();
    for (const item of items) {
      const from = before.get(item);
      const to = after.get(item)!;
      const outer = item.parentElement?.closest<HTMLElement>(ITEM);
      const radius = corners.get(item);
      const carried = outer && starts.has(outer) ? starts.get(outer)! : STILL;
      starts.set(item, null);
      if (!carried) continue;
      if (!to.width) {
        if (from?.width && seen(from)) leave(item, from, carried, outer ? after.get(outer)! : top, list);
        continue;
      }
      // What is inside an item sets off with it. What moves down sets off at once, or the one above would run into it.
      const delay = outer ? carried.delay : !from?.width ? lag(to) : to.top > from.top ? 0 : lag(from, to);
      if (!from?.width) {
        if (!seen(to)) continue;
        play(item, { scale: [css(WHOLE, SMALL), css(WHOLE)] }, "--m3-spatial-default", delay);
        play(item, { opacity: [0, 1] }, "--m3-effects-default", delay);
        continue;
      }
      const scale = startScale(item, from, to, carried.scale, Boolean(outer));
      const move = { ...NONE };
      let { shift } = carried;
      let stop = 0;
      if (seen(from) || seen(to)) {
        const start = corner(from, from.scale);
        const end = corner(to, scale);
        const place = placeIn(carried, { x: start.x, y: start.y + shift });
        move.x = place.x - end.x;
        move.y = place.y - end.y;
        // One screen at most, not a blur: from far away it comes in from just outside, and to far away it goes out to there.
        const rest = move.y - Math.min(innerHeight, Math.max(-innerHeight, move.y));
        if (near(from, 0)) stop = rest;
        else {
          move.y -= rest;
          shift -= rest;
        }
      }
      starts.set(item, { move, scale, middle: { x: to.left + to.width / 2, y: to.top + to.height / 2 }, delay, shift });
      const frames: PropertyIndexedKeyframes = { translate: [`${move.x}px ${move.y}px`, `0px ${stop}px`] };
      if (Math.abs(scale.x - 1) > 0.001 || Math.abs(scale.y - 1) > 0.001) frames.scale = [css(scale), css(WHOLE)];
      if (Math.abs(move.x) >= 1 || Math.abs(move.y) >= 1 || frames.scale) play(item, frames, "--m3-spatial-default", delay);
      // The corners of a ground stay round while it stretches. On its own, so the rest runs without the page.
      if (radius && frames.scale) play(item, { borderRadius: [`${radius / scale.x}px / ${radius / scale.y}px`, `${radius}px / ${radius}px`] }, "--m3-spatial-default", delay);
      if (from.opacity < 1) play(item, { opacity: [from.opacity, 1] }, "--m3-effects-default", delay);
    }
  });

  const remember = useCallback(() => {
    if (!root.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    looks.current = new Map(movers(root.current).map((item) => [item, lookAt(item)]));
  }, []);

  return { root, remember };
}
