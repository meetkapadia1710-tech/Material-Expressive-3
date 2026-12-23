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
interface Look { left: number; top: number; width: number; height: number; scale: number; opacity: number }
/** How an item starts: moved by this much, scaled around its middle. What is inside it starts from there. */
interface Start { move: Point; scale: number; middle: Point; delay: number }
const STILL: Start = { move: { x: 0, y: 0 }, scale: 1, middle: { x: 0, y: 0 }, delay: 0 };

/** What plays on an item. Asking the browser (`getAnimations`) would work out the styles again for each one. */
const playing = new WeakMap<HTMLElement, Animation[]>();

function play(item: HTMLElement, frames: PropertyIndexedKeyframes, token: string, delay = 0) {
  const animation = playMotion(item, frames, token, { delay, id: "item-motion" });
  playing.set(item, [...playing.get(item) ?? [], animation]);
  return animation;
}

/** The top left corner of a box that is scaled around its middle. */
const corner = (box: Omit<Look, "scale" | "opacity">, scale: number): Point => ({ x: box.left + box.width * (1 - scale) / 2, y: box.top + box.height * (1 - scale) / 2 });
/** The place in an outer item that is drawn at this point of the screen when it starts. */
const placeIn = ({ move, scale, middle }: Start, point: Point): Point => ({ x: (point.x - move.x - middle.x) / scale + middle.x, y: (point.y - move.y - middle.y) / scale + middle.y });

/** An item that keeps its form starts at its old size. One that is laid out in another way, or holds items, does not. */
function startScale(item: HTMLElement, from: Look, to: DOMRect, inside: boolean) {
  const form = from.height / from.width / (to.height / to.width);
  return inside || form > 2 || form < 0.5 || item.querySelector(ITEM) ? from.scale : from.width * from.scale / to.width;
}

/** How an item is drawn right now, also halfway through a motion: its place and size without the scale. */
function lookAt(item: HTMLElement): Look {
  const { left, top, width, height } = item.getBoundingClientRect();
  if (!playing.get(item)?.some(({ playState }) => playState !== "finished")) return { left, top, width, height, scale: 1, opacity: 1 };
  const style = getComputedStyle(item);
  const scale = Number.parseFloat(style.scale) || 1;
  const edge = (1 / scale - 1) / 2;
  return { left: left - width * edge, top: top - height * edge, width: width / scale, height: height / scale, scale, opacity: Number(style.opacity) };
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

/** Hidden already, but drawn where it was, outside the layout, until it has shrunk and faded. */
function leave(item: HTMLElement, from: Look, outer: Start, origin: { left: number; top: number }, list: HTMLElement) {
  item.dataset.leaving = "";
  item.inert = true;
  const place = placeIn(outer, { x: from.left, y: from.top });
  const styles = ["absolute", `${place.y - origin.top}px auto auto ${place.x - origin.left}px`, `${from.width / outer.scale}px`, `${from.height / outer.scale}px`, "0"];
  LEAVING_STYLES.forEach((property, index) => item.style.setProperty(property, styles[index]));
  // Its group may be hidden too.
  for (let box = item.parentElement; box && box !== list; box = box.parentElement) box.dataset.leavingInside = "";
  play(item, { scale: [from.scale, from.scale * SMALL] }, "--m3-spatial-fast");
  play(item, { opacity: [from.opacity, 0] }, "--m3-effects-fast").onfinish = () => settle(item);
}

/**
 * Filtering without a jump. The items stay mounted and only switch `hidden`.
 * Put `root` on what holds them and call `remember` right before the change. The items
 * that stay then travel to their new place as one group, nearest to the top first; the
 * others grow in or shrink away. A change halfway starts from what is on the screen, so
 * nothing waits in line. Items may contain items. `root` is positioned and holds
 * its margins in (a grid or `flow-root`); an outer item is positioned.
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
    const items = [...list.querySelectorAll<HTMLElement>(ITEM)];
    items.forEach(settle);
    // Read every new place first, then write, so the page is laid out once.
    const top = list.getBoundingClientRect();
    const after = new Map(items.map((item) => [item, item.getBoundingClientRect()]));
    const seen = (box: { top: number; height: number }) => box.top + box.height > -innerHeight / 2 && box.top < innerHeight * 1.5;
    const lag = (...places: { left: number; top: number }[]) => Math.min(MAX_LAG_MS, ...places.map((place) => Math.hypot(place.left - top.left, place.top - Math.max(0, top.top)) * LAG_MS_PER_PX));
    const starts = new Map<Element, Start | null>();
    for (const item of items) {
      const from = before.get(item);
      const to = after.get(item)!;
      const outer = item.parentElement?.closest<HTMLElement>(ITEM);
      const carried = outer && starts.has(outer) ? starts.get(outer)! : STILL;
      starts.set(item, null);
      if (!carried) continue;
      if (!to.width) {
        if (from?.width && seen(from)) leave(item, from, carried, outer ? after.get(outer)! : top, list);
        continue;
      }
      // What is inside an item sets off with it.
      const delay = outer ? carried.delay : from?.width ? lag(from, to) : lag(to);
      if (!from?.width) {
        if (!seen(to)) continue;
        play(item, { scale: [SMALL, 1] }, "--m3-spatial-default", delay);
        play(item, { opacity: [0, 1] }, "--m3-effects-default", delay);
        continue;
      }
      const scale = startScale(item, from, to, Boolean(outer));
      const move = { x: 0, y: 0 };
      if (seen(from) || seen(to)) {
        const start = corner(from, from.scale);
        const end = corner(to, scale);
        // From far away it comes in from just outside the screen, not across it in a blur.
        start.y = end.y + Math.min(innerHeight, Math.max(-innerHeight, start.y - end.y));
        const place = placeIn(carried, start);
        move.x = place.x - end.x;
        move.y = place.y - end.y;
      }
      starts.set(item, { move, scale, middle: { x: to.left + to.width / 2, y: to.top + to.height / 2 }, delay });
      const frames: PropertyIndexedKeyframes = { translate: [`${move.x}px ${move.y}px`, "0px 0px"] };
      if (Math.abs(scale - 1) > 0.001) frames.scale = [scale, 1];
      if (Math.abs(move.x) >= 1 || Math.abs(move.y) >= 1 || frames.scale) play(item, frames, "--m3-spatial-default", delay);
      if (from.opacity < 1) play(item, { opacity: [from.opacity, 1] }, "--m3-effects-default", delay);
    }
  });

  const remember = useCallback(() => {
    if (!root.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    looks.current = new Map([...root.current.querySelectorAll<HTMLElement>(ITEM)].map((item) => [item, lookAt(item)]));
  }, []);

  return { root, remember };
}
