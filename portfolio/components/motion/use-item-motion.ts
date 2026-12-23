"use client";

import { useCallback, useLayoutEffect, useRef } from "react";
import { readMotionValue } from "./motion-tokens";

const ITEM = "[data-motion-item]";
const MOTION_ID = "item-motion";
const LEAVING_STYLES = ["position", "inset", "width", "height", "margin", "pointer-events"];

function play(element: HTMLElement, frames: PropertyIndexedKeyframes, token: string) {
  // The token is "<duration> <curve>", the same pair the stylesheets use.
  const [duration, ...curve] = readMotionValue(token, "300ms ease-out").split(" ");
  const animation = element.animate(frames, { duration: Number.parseFloat(duration), easing: curve.join(" "), fill: "backwards" });
  animation.id = MOTION_ID;
  return animation;
}

const running = (element: HTMLElement) => element.getAnimations().filter((animation) => animation.id === MOTION_ID);

function finishLeaving(element: HTMLElement) {
  if (!("leaving" in element.dataset)) return;
  delete element.dataset.leaving;
  LEAVING_STYLES.forEach((property) => element.style.removeProperty(property));
  element.hidden = true;
}

/** Keeps a removed item where it was, outside the layout, until it has faded. */
function leave(element: HTMLElement, was: DOMRect) {
  element.hidden = false;
  const parent = element.offsetParent?.getBoundingClientRect();
  if (!parent) { element.hidden = true; return; }
  element.dataset.leaving = "";
  const styles = { position: "absolute", inset: `${was.top - parent.top}px auto auto ${was.left - parent.left}px`, width: `${was.width}px`, height: `${was.height}px`, margin: "0", "pointer-events": "none" };
  for (const [property, value] of Object.entries(styles)) element.style.setProperty(property, value);
  play(element, { opacity: [1, 0] }, "--m3-effects-fast").onfinish = () => finishLeaving(element);
}

/**
 * Filtering without a jump. The items stay mounted and only switch `hidden`.
 * Put `root` on what holds them and call `remember` right before the change: the
 * items that stay then travel to their new place on the spatial spring, from
 * wherever they are now. Items may contain items.
 */
export function useItemMotion<T extends HTMLElement>() {
  const root = useRef<T>(null);
  const places = useRef<Map<HTMLElement, DOMRect> | null>(null);

  useLayoutEffect(() => {
    const before = places.current;
    places.current = null;
    if (!before) return;
    const items = [...before.keys()];
    items.forEach((element) => running(element).forEach((animation) => animation.cancel()));
    // Read every new place first, then write, so the page is laid out once.
    const after = new Map(items.map((element) => [element, element.getBoundingClientRect()]));
    const seen = ({ top, bottom }: DOMRect) => bottom > -innerHeight / 2 && top < innerHeight * 1.5;
    // Outer items come first. What is inside one already travels, appears or leaves with it.
    const travelled = new Map<Element, { x: number; y: number } | null>();
    for (const element of items) {
      const from = before.get(element)!;
      const to = after.get(element)!;
      const outer = element.parentElement?.closest(ITEM);
      const carried = outer && travelled.has(outer) ? travelled.get(outer)! : { x: 0, y: 0 };
      travelled.set(element, null);
      if (!carried || (!from.width && !to.width)) continue;
      if (!to.width) { if (seen(from)) leave(element, from); continue; }
      if (!from.width) {
        if (!seen(to)) continue;
        play(element, { opacity: [0, 1] }, "--m3-effects-default");
        play(element, { scale: [0.94, 1] }, "--m3-spatial-default");
      } else {
        // From far away it comes in from just outside the screen, not across it in a blur.
        const travel = seen(from) || seen(to)
          ? { x: from.left - to.left, y: Math.min(innerHeight, Math.max(-innerHeight, from.top - to.top)) }
          : { x: 0, y: 0 };
        travelled.set(element, travel);
        const own = { x: travel.x - carried.x, y: travel.y - carried.y };
        if (Math.abs(own.x) >= 1 || Math.abs(own.y) >= 1) play(element, { translate: [`${own.x}px ${own.y}px`, "0px 0px"] }, "--m3-spatial-default");
      }
    }
  });

  const remember = useCallback(() => {
    if (!root.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = [...root.current.querySelectorAll<HTMLElement>(ITEM)];
    items.forEach((element) => { if ("leaving" in element.dataset) { running(element).forEach((animation) => animation.cancel()); finishLeaving(element); } });
    places.current = new Map(items.map((element) => [element, element.getBoundingClientRect()]));
  }, []);

  return { root, remember };
}
